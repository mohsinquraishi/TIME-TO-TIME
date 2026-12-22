import { randomBytes, randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { POST as createAdminSession } from "@/app/api/admin/session/route";
import { POST as logoutAdmin } from "@/app/api/admin/logout/route";
import { requireActiveAdmin, AdminAuthenticationError } from "@/lib/auth/admin-session";
import { CSRF_COOKIE_NAME } from "@/lib/auth/csrf-core";
import { getSessionCookieName } from "@/lib/auth/cookie-names";

const suffix = randomUUID();
const password = "Local-Emulator-Password-2026!";
const createdUserIds: string[] = [];
const auditRequestIds: string[] = [];
const db = getAdminDb();
const auth = getAdminAuth();

async function createUser(email: string, emailVerified: boolean) {
  const user = await auth.createUser({ email, password, emailVerified, disabled: false });
  createdUserIds.push(user.uid);
  const emulatorHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "demo-key";
  if (!emulatorHost) throw new Error("Auth emulator environment is incomplete");
  const response = await fetch(`http://${emulatorHost}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  });
  if (!response.ok) throw new Error("Auth emulator sign-in failed");
  const result = await response.json() as { idToken: string };
  return { uid: user.uid, idToken: result.idToken };
}

async function postSession(idToken: string, csrfToken = randomBytes(32).toString("base64url"), origin = "http://localhost:3000") {
  return createAdminSession(new Request("http://localhost:3000/api/admin/session", {
    method: "POST",
    headers: {
      origin,
      "content-type": "application/json",
      cookie: `${CSRF_COOKIE_NAME}=${csrfToken}`,
      "x-csrf-token": csrfToken,
    },
    body: JSON.stringify({ idToken }),
  }));
}

afterAll(async () => {
  await Promise.all(createdUserIds.map(async (uid) => {
    await Promise.all([
      db.collection("admins").doc(uid).delete(),
      db.collection("securityRateLimits").doc(`admin-session-${uid}`).delete(),
      auth.deleteUser(uid).catch(() => undefined),
    ]);
  }));
  for (const requestId of auditRequestIds) {
    const events = await db.collection("auditEvents").where("requestId", "==", requestId).get();
    await Promise.all(events.docs.map((event) => event.ref.delete()));
  }
});

describe("administrator session lifecycle (Auth + Firestore emulators)", () => {
  it("creates a session only for an active admin with a verified matching email", async () => {
    const email = `admin-${suffix}@example.test`;
    const user = await createUser(email, true);
    await db.collection("admins").doc(user.uid).set({ email, role: "admin", active: true });
    const response = await postSession(user.idToken);
    expect(response.status).toBe(200);
    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain(`${getSessionCookieName()}=`);
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie).toContain("SameSite=Strict");
    expect(response.headers.get("cache-control")).toBe("no-store");
    const body = await response.json() as { requestId: string };
    auditRequestIds.push(body.requestId);
    const cookieMatch = setCookie.match(new RegExp(`${getSessionCookieName()}=([^;]+)`));
    expect(cookieMatch?.[1]).toBeTruthy();
    await expect(requireActiveAdmin(cookieMatch?.[1])).resolves.toEqual({ uid: user.uid });
  });

  it("rejects users absent from the allowlist, inactive admins and mismatched emails", async () => {
    const ordinary = await createUser(`ordinary-${suffix}@example.test`, true);
    expect((await postSession(ordinary.idToken)).status).toBe(401);

    const inactive = await createUser(`inactive-${suffix}@example.test`, true);
    await db.collection("admins").doc(inactive.uid).set({ email: inactive.uid, role: "admin", active: false });
    expect((await postSession(inactive.idToken)).status).toBe(401);

    const mismatch = await createUser(`mismatch-${suffix}@example.test`, true);
    await db.collection("admins").doc(mismatch.uid).set({ email: "different@example.test", role: "admin", active: true });
    expect((await postSession(mismatch.idToken)).status).toBe(401);
  });

  it("rejects unverified identities and revoked ID tokens", async () => {
    const unverified = await createUser(`unverified-${suffix}@example.test`, false);
    await db.collection("admins").doc(unverified.uid).set({ email: `unverified-${suffix}@example.test`, role: "admin", active: true });
    expect((await postSession(unverified.idToken)).status).toBe(401);

    const revoked = await createUser(`revoked-${suffix}@example.test`, true);
    await db.collection("admins").doc(revoked.uid).set({ email: `revoked-${suffix}@example.test`, role: "admin", active: true });
    await auth.revokeRefreshTokens(revoked.uid);
    expect((await postSession(revoked.idToken)).status).toBe(401);
  });

  it("rejects CSRF, untrusted Origin and oversized bodies before token processing", async () => {
    const token = randomBytes(32).toString("base64url");
    const badCsrf = await createAdminSession(new Request("http://localhost:3000/api/admin/session", {
      method: "POST",
      headers: { origin: "http://localhost:3000", "content-type": "application/json", cookie: `${CSRF_COOKIE_NAME}=${token}`, "x-csrf-token": "wrong" },
      body: JSON.stringify({ idToken: "invalid" }),
    }));
    expect(badCsrf.status).toBe(403);

    const badOrigin = await postSession("invalid", token, "https://evil.example");
    expect(badOrigin.status).toBe(403);

    const oversized = await createAdminSession(new Request("http://localhost:3000/api/admin/session", {
      method: "POST",
      headers: { origin: "http://localhost:3000", "content-type": "application/json", cookie: `${CSRF_COOKIE_NAME}=${token}`, "x-csrf-token": token },
      body: JSON.stringify({ idToken: "x".repeat(20_000) }),
    }));
    expect(oversized.status).toBe(413);
  });

  it("clears session cookies on CSRF-protected logout", async () => {
    const token = randomBytes(32).toString("base64url");
    const response = await logoutAdmin(new Request("http://localhost:3000/api/admin/logout", {
      method: "POST",
      headers: { origin: "http://localhost:3000", cookie: `${CSRF_COOKIE_NAME}=${token}`, "x-csrf-token": token },
    }));
    expect(response.status).toBe(200);
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
  });

  it("blocks an admin immediately after the allowlist is disabled", async () => {
    const email = `disabled-${suffix}@example.test`;
    const user = await createUser(email, true);
    await db.collection("admins").doc(user.uid).set({ email, role: "admin", active: true });
    const sessionResponse = await postSession(user.idToken);
    const cookie = (sessionResponse.headers.get("set-cookie") ?? "").match(new RegExp(`${getSessionCookieName()}=([^;]+)`))?.[1];
    expect(cookie).toBeTruthy();
    await db.collection("admins").doc(user.uid).update({ active: false });
    await expect(requireActiveAdmin(cookie)).rejects.toBeInstanceOf(AdminAuthenticationError);
  });
});
