import { randomBytes, randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { POST as createAdminSession } from "@/app/api/admin/session/route";
import { POST as logoutAdmin } from "@/app/api/admin/logout/route";
import { disableAdminAccount } from "@/lib/auth/disable-admin";
import { authorizeAdminRecord, verifyActiveAdminSession } from "@/lib/auth/admin-session";
import { getCsrfCookieName, getSessionCookieName } from "@/lib/auth/cookie-names";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { hashSessionCookie, isActiveAdminSessionRecord } from "@/lib/auth/session-record";
import { consumeAdminSessionRateLimit } from "@/lib/security/admin-session-rate-limit";

const suffix = randomUUID();
const password = "Emulator-Only-Password-2026!";
const createdUserIds: string[] = [];

async function createUser(label: string, emailVerified = true) {
  const email = `${label}-${suffix}@example.test`;
  const user = await getAdminAuth().createUser({ email, password, emailVerified, disabled: false });
  createdUserIds.push(user.uid);
  const host = process.env.FIREBASE_AUTH_EMULATOR_HOST;
  if (!host) throw new Error("Auth emulator host is not configured.");

  const response = await fetch(`http://${host}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-key`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  });
  if (!response.ok) throw new Error("Auth emulator sign-in failed.");
  const result = await response.json() as { idToken: string };
  return { uid: user.uid, email, idToken: result.idToken };
}

async function createSession(idToken: string, csrf = randomBytes(32).toString("base64url")) {
  const response = await createAdminSession(new Request("http://localhost:3000/api/admin/session", {
    method: "POST",
    headers: {
      origin: "http://localhost:3000",
      "content-type": "application/json",
      cookie: `${getCsrfCookieName()}=${csrf}`,
      "x-csrf-token": csrf,
    },
    body: JSON.stringify({ idToken }),
  }));
  return { response, csrf };
}

afterAll(async () => {
  const db = getAdminDb();
  for (const uid of createdUserIds) {
    const sessions = await db.collection("admins").doc(uid).collection("sessions").get();
    await Promise.all([
      ...sessions.docs.map((session) => session.ref.delete()),
      db.collection("admins").doc(uid).delete().catch(() => undefined),
      getAdminAuth().deleteUser(uid).catch(() => undefined),
    ]);
    const events = await db.collection("auditEvents").where("entityId", "==", uid).get();
    await Promise.all(events.docs.map((event) => event.ref.delete()));
  }
});

describe("administrator authentication against Firebase emulators", () => {
  it("creates a session only for an active admin with a verified matching email", async () => {
    const user = await createUser("active-admin");
    await getAdminDb().collection("admins").doc(user.uid).set({
      uid: user.uid, email: user.email, role: "admin", active: true,
    });

    const { response } = await createSession(user.idToken);
    expect(response.status).toBe(200);
    const cookie = response.headers.get("set-cookie") ?? "";
    expect(cookie).toContain(`${getSessionCookieName()}=`);
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toMatch(/SameSite=strict/i);
    expect(cookie).toContain("Path=/");
    expect(response.headers.get("cache-control")).toBe("no-store");

    const sessionValue = cookie.match(new RegExp(`${getSessionCookieName()}=([^;]+)`))?.[1];
    expect(sessionValue).toBeTruthy();
    const decoded = await getAdminAuth().verifySessionCookie(sessionValue!, true);
    expect(decoded.uid).toBe(user.uid);
    await expect(verifyActiveAdminSession(sessionValue!)).resolves.toMatchObject({ uid: user.uid, email: user.email });
    const sessionRecord = await getAdminDb().collection("admins").doc(user.uid)
      .collection("sessions").doc(hashSessionCookie(sessionValue!)).get();
    expect(isActiveAdminSessionRecord(sessionRecord.data(), 0)).toBe(true);
    const requestId = response.headers.get("X-Request-ID");
    expect(requestId).toBeTruthy();
    const audit = await getAdminDb().collection("auditEvents").where("requestId", "==", requestId).get();
    expect(audit.size).toBe(1);
    expect(audit.docs[0]?.get("actorUid")).toBe(user.uid);
  });

  it("rejects an authenticated identity absent from the admin allowlist", async () => {
    const user = await createUser("ordinary-user");
    const { response } = await createSession(user.idToken);
    expect(response.status).toBe(401);
    expect(response.headers.get("set-cookie")).toBeNull();

    const csrf = randomBytes(32).toString("base64url");
    const invalid = await createAdminSession(new Request("http://localhost:3000/api/admin/session", {
      method: "POST",
      headers: {
        origin: "http://localhost:3000",
        "content-type": "application/json",
        cookie: `${getCsrfCookieName()}=${csrf}`,
        "x-csrf-token": csrf,
      },
      body: JSON.stringify({ idToken: "invalid-token" }),
    }));
    expect(invalid.status).toBe(response.status);
    expect((await invalid.json()).error).toBe((await response.json()).error);

    const spoofed = await createAdminSession(new Request("http://localhost:3000/api/admin/session", {
      method: "POST",
      headers: {
        origin: "http://localhost:3000",
        "content-type": "application/json",
        cookie: `${getCsrfCookieName()}=${csrf}`,
        "x-csrf-token": csrf,
      },
      body: JSON.stringify({ idToken: user.idToken, actorUid: "attacker", uid: "attacker", role: "admin" }),
    }));
    expect(spoofed.status).toBe(422);
    expect(spoofed.headers.get("set-cookie")).toBeNull();
  });

  it("rejects inactive, unverified and mismatched allowlist identities", async () => {
    const inactive = await createUser("inactive-admin");
    await getAdminDb().collection("admins").doc(inactive.uid).set({
      email: inactive.email, role: "admin", active: false,
    });
    expect((await createSession(inactive.idToken)).response.status).toBe(401);

    const unverified = await createUser("unverified-admin", false);
    await getAdminDb().collection("admins").doc(unverified.uid).set({
      email: unverified.email, role: "admin", active: true,
    });
    expect((await createSession(unverified.idToken)).response.status).toBe(401);
    expect(authorizeAdminRecord({ email: unverified.email, role: "admin", active: true }, unverified.email, false)).toBe(false);

    const mismatch = await createUser("mismatch-admin");
    await getAdminDb().collection("admins").doc(mismatch.uid).set({
      email: "different@example.test", role: "admin", active: true,
    });
    expect((await createSession(mismatch.idToken)).response.status).toBe(401);
  });

  it("rejects untrusted origins, missing CSRF and oversized or invalid JSON bodies", async () => {
    const csrf = randomBytes(32).toString("base64url");
    const originResponse = await createAdminSession(new Request("http://localhost:3000/api/admin/session", {
      method: "POST",
      headers: { origin: "https://untrusted.example", "content-type": "application/json", cookie: `${getCsrfCookieName()}=${csrf}`, "x-csrf-token": csrf },
      body: JSON.stringify({ idToken: "invalid" }),
    }));
    expect(originResponse.status).toBe(403);

    const csrfResponse = await createAdminSession(new Request("http://localhost:3000/api/admin/session", {
      method: "POST",
      headers: { origin: "http://localhost:3000", "content-type": "application/json", cookie: `${getCsrfCookieName()}=${csrf}`, "x-csrf-token": "wrong" },
      body: JSON.stringify({ idToken: "invalid" }),
    }));
    expect(csrfResponse.status).toBe(403);

    const oversized = await createAdminSession(new Request("http://localhost:3000/api/admin/session", {
      method: "POST",
      headers: { origin: "http://localhost:3000", "content-type": "application/json", cookie: `${getCsrfCookieName()}=${csrf}`, "x-csrf-token": csrf },
      body: JSON.stringify({ idToken: "x".repeat(17_000) }),
    }));
    expect(oversized.status).toBe(413);
  });

  it("clears session cookies on CSRF-protected logout", async () => {
    const user = await createUser("logout-admin");
    await getAdminDb().collection("admins").doc(user.uid).set({
      email: user.email, role: "admin", active: true,
    });
    const created = await createSession(user.idToken);
    const cookie = created.response.headers.get("set-cookie")?.match(new RegExp(`${getSessionCookieName()}=([^;]+)`))?.[1];
    expect(cookie).toBeTruthy();

    const csrf = randomBytes(32).toString("base64url");
    const response = await logoutAdmin(new Request("http://localhost:3000/api/admin/logout", {
      method: "POST",
      headers: {
        origin: "http://localhost:3000",
        cookie: `${getSessionCookieName()}=${cookie}; ${getCsrfCookieName()}=${csrf}`,
        "x-csrf-token": csrf,
      },
    }));
    expect(response.status).toBe(200);
    const cleared = response.headers.get("set-cookie") ?? "";
    expect(cleared).toContain("Max-Age=0");
    expect(cleared).toContain(getSessionCookieName());
    const sessionRecord = await getAdminDb().collection("admins").doc(user.uid)
      .collection("sessions").doc(hashSessionCookie(cookie!)).get();
    expect(sessionRecord.get("active")).toBe(false);
    await expect(verifyActiveAdminSession(cookie!)).rejects.toThrow();
    const auditEvents = await getAdminDb().collection("auditEvents").where("entityId", "==", user.uid).get();
    expect(auditEvents.docs.some((event) => event.get("action") === "admin.session.ended")).toBe(true);
  });


  it("clears an invalid or expired session cookie without blocking logout", async () => {
    const csrf = randomBytes(32).toString("base64url");
    const response = await logoutAdmin(new Request("http://localhost:3000/api/admin/logout", {
      method: "POST",
      headers: {
        origin: "http://localhost:3000",
        cookie: `${getSessionCookieName()}=not-a-valid-session; ${getCsrfCookieName()}=${csrf}`,
        "x-csrf-token": csrf,
      },
    }));
    expect(response.status).toBe(200);
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
  });

  it("disables an administrator allowlist first, then disables the identity and revokes sessions", async () => {
    const actor = await createUser("owner-actor");
    const target = await createUser("target-admin");
    await getAdminDb().collection("admins").doc(actor.uid).set({ email: actor.email, role: "admin", active: true });
    await getAdminDb().collection("admins").doc(target.uid).set({ email: target.email, role: "admin", active: true });

    const session = await createSession(target.idToken);
    const cookie = session.response.headers.get("set-cookie")?.match(new RegExp(`${getSessionCookieName()}=([^;]+)`))?.[1];
    expect(cookie).toBeTruthy();

    await disableAdminAccount(target.uid, { uid: actor.uid }, "Test disablement", randomUUID());
    const record = await getAdminDb().collection("admins").doc(target.uid).get();
    expect(record.get("active")).toBe(false);
    expect(record.get("sessionVersion")).toBe(1);
    expect((await getAdminAuth().getUser(target.uid)).disabled).toBe(true);
    await expect(getAdminAuth().verifySessionCookie(cookie!, true)).rejects.toThrow();
    await expect(verifyActiveAdminSession(cookie!)).rejects.toThrow();
    const auditEvents = await getAdminDb().collection("auditEvents").where("entityId", "==", target.uid).get();
    expect(auditEvents.docs.some((event) => event.get("action") === "admin.disabled")).toBe(true);

    await getAdminAuth().updateUser(target.uid, { disabled: false });
    await getAdminDb().collection("admins").doc(target.uid).update({ active: true });
    const reactivated = await getAdminDb().collection("admins").doc(target.uid).get();
    expect(reactivated.get("sessionVersion")).toBe(1);
    await expect(verifyActiveAdminSession(cookie!)).rejects.toThrow();
  });

  it("enforces the per-admin session limit across successive exchanges", async () => {
    const uid = `rate-test-${suffix}`;
    createdUserIds.push(uid);
    await getAdminDb().collection("admins").doc(uid).set({ uid, active: true, role: "admin" });
    const decisions = [];
    for (let attempt = 0; attempt < 12; attempt += 1) {
      decisions.push(await consumeAdminSessionRateLimit(uid));
    }
    expect(decisions.filter((decision) => decision.allowed)).toHaveLength(10);
    expect(decisions.filter((decision) => !decision.allowed)).toHaveLength(2);
    const adminRef = getAdminDb().collection("admins").doc(uid);
    const rateLimitRecord = await adminRef.get();
    expect(rateLimitRecord.get("sessionExchangeCount")).toBe(10);
    await adminRef.update({ active: false });
    await expect(consumeAdminSessionRateLimit(uid)).rejects.toThrow();
    await adminRef.update({ active: true, sessionExchangeCount: "malformed" });
    await expect(consumeAdminSessionRateLimit(uid)).rejects.toThrow();
  });
});
