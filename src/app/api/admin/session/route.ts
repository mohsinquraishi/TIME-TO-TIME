import { NextResponse } from "next/server";
import { appendAuditEvent } from "@/lib/audit/audit-event";
import { createRequestId } from "@/lib/audit/request-id";
import { z } from "zod";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import { isActiveFullAdmin, isVerifiedAdminIdentity } from "@/lib/auth/admin-access";
import { getSessionCookieName } from "@/lib/auth/cookie-names";
import { consumeAdminSessionRateLimit } from "@/lib/security/admin-session-rate-limit";
import type { RateLimitDecision } from "@/lib/security/rate-limit-core";
import { CSRF_COOKIE_NAME, hasTrustedOrigin, hasValidCsrfToken } from "@/lib/auth/csrf";
import { getServerEnv } from "@/lib/env";

export const runtime = "nodejs";

const bodySchema = z.object({ idToken: z.string().min(1).max(10_000) });

export async function POST(request: Request) {
  const env = getServerEnv();
  if (!hasTrustedOrigin(request, env.APP_ORIGIN)) {
    return NextResponse.json({ error: "Request origin rejected" }, { status: 403 });
  }
  const csrfCookie = request.headers.get("cookie")?.split(";").map((part) => part.trim())
    .find((part) => part.startsWith(`${CSRF_COOKIE_NAME}=`))?.slice(CSRF_COOKIE_NAME.length + 1);
  if (!hasValidCsrfToken(csrfCookie, request.headers.get("x-csrf-token"))) {
    return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  }

  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return NextResponse.json({ error: "Invalid sign-in request" }, { status: 415 });
  }
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader !== null) {
    const contentLength = Number(contentLengthHeader);
    if (!Number.isSafeInteger(contentLength) || contentLength < 0 || contentLength > 16_384) {
      return NextResponse.json({ error: "Request too large" }, { status: 413 });
    }
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid sign-in request" }, { status: 400 });

  let uid: string;
  let authTime: number;
  let tokenEmail: string | undefined;
  try {
    const decoded = await adminAuth.verifyIdToken(parsed.data.idToken, true);
    uid = decoded.uid;
    authTime = decoded.auth_time;
    tokenEmail = decoded.email;
    if (decoded.email_verified !== true) {
      return NextResponse.json({ error: "Unable to sign in with these details" }, { status: 401 });
    }
  } catch {
    return NextResponse.json({ error: "Unable to sign in with these details" }, { status: 401 });
  }

  const now = Math.floor(Date.now() / 1000);
  if (authTime > now + 60 || now - authTime > 5 * 60) {
    return NextResponse.json({ error: "Unable to sign in with these details" }, { status: 401 });
  }

  let isAllowedAdmin = false;
  try {
    const adminRecord = await adminDb.collection("admins").doc(uid).get();
    isAllowedAdmin = adminRecord.exists
      && isActiveFullAdmin(adminRecord.data())
      && isVerifiedAdminIdentity(adminRecord.data() ?? {}, tokenEmail, true);
  } catch {
    return NextResponse.json({ error: "Authentication service temporarily unavailable" }, { status: 503 });
  }
  if (!isAllowedAdmin) {
    return NextResponse.json({ error: "Unable to sign in with these details" }, { status: 401 });
  }

  let rateLimitDecision: RateLimitDecision;
  try {
    rateLimitDecision = await consumeAdminSessionRateLimit(uid);
  } catch {
    return NextResponse.json({ error: "Authentication service temporarily unavailable" }, { status: 503 });
  }
  if (!rateLimitDecision.allowed) {
    const response = NextResponse.json({ error: "Too many sign-in attempts. Please wait and try again." }, { status: 429 });
    response.headers.set("Cache-Control", "no-store");
    response.headers.set("Retry-After", String(rateLimitDecision.retryAfterSeconds));
    return response;
  }

  let sessionCookie: string;
  try {
    sessionCookie = await adminAuth.createSessionCookie(parsed.data.idToken, {
      expiresIn: env.FIREBASE_SESSION_MAX_AGE_SECONDS * 1000,
    });
  } catch {
    return NextResponse.json({ error: "Authentication service temporarily unavailable" }, { status: 503 });
  }

  const requestId = createRequestId();
  try {
    await appendAuditEvent({
      entityType: "admin",
      entityId: uid,
      action: "admin.session.created",
      actorUid: uid,
      requestId,
    });
  } catch {
    return NextResponse.json({ error: "Authentication service temporarily unavailable" }, { status: 503 });
  }

  const cookieName = getSessionCookieName();
  const response = NextResponse.json({ ok: true, requestId });
  response.headers.set("X-Request-Id", requestId);
  response.headers.set("Cache-Control", "no-store");
  response.cookies.set(cookieName, sessionCookie, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: env.FIREBASE_SESSION_MAX_AGE_SECONDS,
  });
  response.cookies.set(CSRF_COOKIE_NAME, "", {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  return response;
}
