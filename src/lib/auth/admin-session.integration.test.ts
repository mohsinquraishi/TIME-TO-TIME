import { randomBytes, randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import { POST as createAdminSession } from "@/app/api/admin/session/route";
import { POST as logoutAdmin } from "@/app/api/admin/logout/route";
import { CSRF_COOKIE_NAME } from "@/lib/auth/csrf-core";

const suffix = randomUUID();
const password = "Local-Emulator-Password-2026!";
const createdUserIds: string[] = [];
const auditRequestIds: string[] = [];

async function createUser(email: string, emailVerified: boolean) {
  const user = await adminAuth.createUser({
    email,
    password,
    emailVerified,
    disabled: false,
  });
  createdUserIds.push(user.uid);
  const emulatorHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!emulatorHost || !apiKey) throw new Error("Auth emulator environment is incomplete");

  const response = await fetch(
    `http://${emulatorHost}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    },
  );
  if (!response.ok) throw new Error(`Auth emulator sign-in failed: ${await response.text()}`);
  const result = (await response.json()) as { idToken: string };
  return { uid: user.uid, idToken: result.idToken };
}

async function postSession(idToken: string, csrfToken = randomBytes(32).toString("base64url"), origin = "http://localhost:3000") {
  const response = await createAdminSession(new Request("http://localhost:3000/api/admin/session", {
    method: "POST",
    headers: {
      origin,
      "content-type": "application/json",
      cookie: `${CSRF_COOKIE_NAME}=${csrfToken}`,
      "x-csrf-token": csrfToken,
    },
    body: JSON.stringify({ idToken }),
  }));
  return { response, csrfToken };
}

afterAll(async () => {
  await Promise.all(createdUserIds.map(async (uid) => {
    await Promise.all([
      adminDb.collection("admins").doc(uid).delete(),
      adminDb.collection("securityRateLimits").doc(`admin-session-${uid}`).delete(),
      adminAuth.deleteUser(uid).catch(() => undefined),
    ]);
  }));
  for (const requestId of auditRequestIds) {
    const events = await adminDb.collection("auditEvents").where("requestId", "==", requestId).get();
    await Promise.all(events.docs.map((event) => event.ref.delete()));
  }
});

describe("administrator session route against Firebase emulators", () => {
  it("creates a protected session only for an active admin with a verified matching email", async () => {
    const email = `admin-${suffix}@example.test`;
    const user = await createUser(email, true);
    await adminDb.collection("admins").doc(user.uid).set({
      email,
      role: "admin",
      active: true,
    });

    const { response } = await postSession(user.idToken);
    expect(response.status).toBe(200);
    const cookieHeader = response.headers.get("set-cookie") ?? "";
    expect(cookieHeader).toContain("tt_session=");
    expect(cookieHeader).toContain("HttpOnly");
    expect(cookieHeader).toContain("SameSite=Strict");
    expect(response.headers.get("cache-control")).toBe("no-store");

    const body = (await response.json()) as { requestId: string };
    expect(body.requestId).toBeTruthy();
    auditRequestIds.push(body.requestId);
    const auditEvents = await adminDb.collection("auditEvents").where("requestId", "==", body.requestId).get();
    expect(auditEvents.size).toBe(1);
    expect(auditEvents.docs[0].get("actorUid")).toBe(user.uid);
  });

  it("rejects an authenticated user who is not in the admin allowlist", async () => {
    const user = await createUser(`ordinary-${suffix}@example.test`, true);
    const { response } = await postSession(user.idToken);
    expect(response.status).toBe(401);
  });

  it("rejects an admin record whose email is not verified", async () => {
    const email = `unverified-${suffix}@example.test`;
    const user = await createUser(email, false);
    await adminDb.collection("admins").doc(user.uid).set({ email, role: "admin", active: true });
    const { response } = await postSession(user.idToken);
    expect(response.status).toBe(401);
  });

  it("rejects inactive administrator records", async () => {
    const email = `inactive-${suffix}@example.test`;
    const user = await createUser(email, true);
    await adminDb.collection("admins").doc(user.uid).set({ email, role: "admin", active: false });
    const { response } = await postSession(user.idToken);
    expect(response.status).toBe(401);
  });

  it("rejects an email that does not match the administrator allowlist record", async () => {
    const email = `mismatch-${suffix}@example.test`;
    const user = await createUser(email, true);
    await adminDb.collection("admins").doc(user.uid).set({
      email: `different-${suffix}@example.test`,
      role: "admin",
      active: true,
    });
    const { response } = await postSession(user.idToken);
    expect(response.status).toBe(401);
  });

  it("rejects revoked Firebase ID tokens", async () => {
    const email = `revoked-${suffix}@example.test`;
    const user = await createUser(email, true);
    await adminDb.collection("admins").doc(user.uid).set({ email, role: "admin", active: true });
    await adminAuth.revokeRefreshTokens(user.uid);
    const { response } = await postSession(user.idToken);
    expect(response.status).toBe(401);
  });

  it("rejects CSRF and untrusted-origin requests before token processing", async () => {
    const csrf = randomBytes(32).toString("base64url");
    const csrfResponse = await createAdminSession(new Request("http://localhost:3000/api/admin/session", {
      method: "POST",
      headers: {
        origin: "http://localhost:3000",
        "content-type": "application/json",
        cookie: `${CSRF_COOKIE_NAME}=${csrf}`,
        "x-csrf-token": "different-token",
      },
      body: JSON.stringify({ idToken: "not-a-real-token" }),
    }));
    expect(csrfResponse.status).toBe(403);

    const originResponse = await createAdminSession(new Request("http://localhost:3000/api/admin/session", {
      method: "POST",
      headers: {
        origin: "https://untrusted.example",
        "content-type": "application/json",
        cookie: `${CSRF_COOKIE_NAME}=${csrf}`,
        "x-csrf-token": csrf,
      },
      body: JSON.stringify({ idToken: "not-a-real-token" }),
    }));
    expect(originResponse.status).toBe(403);
  });

  it("clears the administrator session cookie on CSRF-protected logout", async () => {
    const csrf = randomBytes(32).toString("base64url");
    const response = await logoutAdmin(new Request("http://localhost:3000/api/admin/logout", {
      method: "POST",
      headers: {
        origin: "http://localhost:3000",
        cookie: `${CSRF_COOKIE_NAME}=${csrf}`,
        "x-csrf-token": csrf,
      },
    }));
    expect(response.status).toBe(200);
    const cookieHeader = response.headers.get("set-cookie") ?? "";
    expect(cookieHeader).toContain("tt_session=");
    expect(cookieHeader).toContain("Max-Age=0");
  });
});
