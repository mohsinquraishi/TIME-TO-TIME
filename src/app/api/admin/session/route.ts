import { NextResponse } from "next/server";
import { z } from "zod";
import { appendAuditEvent } from "@/lib/audit/audit-event";
import { canAccessAdmin } from "@/lib/auth/admin-access";
import { getCsrfCookieName, getSessionCookieName } from "@/lib/auth/cookie-names";
import { getSessionCookieOptions } from "@/lib/auth/cookie-options";
import { createAdminSessionRecord, getAdminSessionVersion, revokeAdminSessionRecord } from "@/lib/auth/session-record";
import { getCookieValue, hasTrustedOrigin, hasValidCsrfToken } from "@/lib/auth/csrf-core";
import { getServerEnv } from "@/lib/env";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { readJsonBody } from "@/server/http/json";
import { withApiHandler } from "@/server/http/handler";
import { consumeAdminSessionRateLimit } from "@/lib/security/admin-session-rate-limit";

export const runtime = "nodejs";

const sessionBodySchema = z.object({
  idToken: z.string().min(1).max(10_000),
}).strict();

function denied(): Response {
  return NextResponse.json({ error: "Unable to sign in with these details." }, { status: 401 });
}

function unavailable(): Response {
  return NextResponse.json({ error: "Authentication is temporarily unavailable." }, { status: 503 });
}

export const POST = withApiHandler(async (request, context) => {
  const env = getServerEnv();
  if (!hasTrustedOrigin(request, env.APP_ORIGIN)) {
    return NextResponse.json({ error: "Request origin rejected." }, { status: 403 });
  }

  const csrfCookie = getCookieValue(request.headers.get("cookie"), getCsrfCookieName());
  if (!hasValidCsrfToken(csrfCookie, request.headers.get("x-csrf-token"))) {
    return NextResponse.json({ error: "CSRF validation failed." }, { status: 403 });
  }

  const body = await readJsonBody(request, sessionBodySchema, { maxBytes: 16 * 1024 });
  let decoded: Awaited<ReturnType<ReturnType<typeof getAdminAuth>["verifyIdToken"]>>;
  try {
    decoded = await getAdminAuth().verifyIdToken(body.idToken, true);
  } catch {
    return denied();
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  if (!Number.isSafeInteger(decoded.auth_time) || decoded.auth_time > nowSeconds + 60
    || nowSeconds - decoded.auth_time > 5 * 60 || decoded.email_verified !== true
    || typeof decoded.email !== "string") {
    return denied();
  }

  let adminRecord: Record<string, unknown> | undefined;
  try {
    const snapshot = await getAdminDb().collection("admins").doc(decoded.uid).get();
    adminRecord = snapshot.exists ? snapshot.data() : undefined;
  } catch {
    return unavailable();
  }
  if (!canAccessAdmin(adminRecord, decoded.email, decoded.email_verified)) {
    return denied();
  }
  const sessionVersion = getAdminSessionVersion(adminRecord);
  if (sessionVersion === undefined) return denied();

  let limit;
  try {
    limit = await consumeAdminSessionRateLimit(decoded.uid);
  } catch {
    return unavailable();
  }
  if (!limit.allowed) {
    const response = NextResponse.json({ error: "Too many sign-in attempts. Please wait and try again." }, { status: 429 });
    response.headers.set("Retry-After", String(limit.retryAfterSeconds));
    return response;
  }

  let sessionCookie: string;
  try {
    sessionCookie = await getAdminAuth().createSessionCookie(body.idToken, {
      expiresIn: env.FIREBASE_SESSION_MAX_AGE_SECONDS * 1000,
    });
  } catch {
    return unavailable();
  }

  try {
    await createAdminSessionRecord(
      decoded.uid,
      sessionCookie,
      sessionVersion,
      Date.now() + env.FIREBASE_SESSION_MAX_AGE_SECONDS * 1000,
    );
  } catch {
    return unavailable();
  }

  try {
    await appendAuditEvent({
      entityType: "admin",
      entityId: decoded.uid,
      action: "admin.session.created",
      actorUid: decoded.uid,
      requestId: context.requestId,
    });
  } catch {
    await revokeAdminSessionRecord(decoded.uid, sessionCookie).catch(() => undefined);
    return unavailable();
  }

  const response = NextResponse.json({ data: { ok: true }, requestId: context.requestId });
  response.cookies.set(getSessionCookieName(), sessionCookie, getSessionCookieOptions(env.FIREBASE_SESSION_MAX_AGE_SECONDS));
  return response;
});
