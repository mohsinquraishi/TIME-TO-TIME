import { NextResponse } from "next/server";
import type { DecodedIdToken } from "firebase-admin/auth";
import { z } from "zod";
import { appendAuditEvent } from "@/lib/audit/audit-event";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { isActiveFullAdmin, isVerifiedAdminIdentity } from "@/lib/auth/admin-access";
import { getSessionCookieName } from "@/lib/auth/cookie-names";
import { consumeAdminSessionRateLimit } from "@/lib/security/admin-session-rate-limit";
import { CSRF_COOKIE_NAME, hasTrustedOrigin, hasValidCsrfToken, readCookie } from "@/lib/auth/csrf-core";
import { getServerEnv } from "@/lib/env";
import { readJsonBody } from "@/server/http/json";
import { withApiHandler } from "@/server/http/handler";

export const runtime = "nodejs";
const bodySchema = z.object({ idToken: z.string().min(1).max(10_000) }).strict();

export const POST = withApiHandler(async (request, context) => {
  const env = getServerEnv();
  if (!hasTrustedOrigin(request, env.APP_ORIGIN)) {
    return NextResponse.json({ error: "Request origin rejected" }, { status: 403 });
  }
  if (!hasValidCsrfToken(
    readCookie(request.headers.get("cookie"), CSRF_COOKIE_NAME),
    request.headers.get("x-csrf-token"),
  )) {
    return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  }

  const body = await readJsonBody(request, bodySchema, { maxBytes: 16 * 1024 });
  let decoded: DecodedIdToken;
  try {
    decoded = await getAdminAuth().verifyIdToken(body.idToken, true);
  } catch {
    return NextResponse.json({ error: "Unable to sign in with these details" }, { status: 401 });
  }

  const now = Math.floor(Date.now() / 1000);
  if (!Number.isSafeInteger(decoded.auth_time) || decoded.auth_time > now + 60 || now - decoded.auth_time > 5 * 60 || decoded.email_verified !== true) {
    return NextResponse.json({ error: "Unable to sign in with these details" }, { status: 401 });
  }

  let allowed = false;
  try {
    const adminSnapshot = await getAdminDb().collection("admins").doc(decoded.uid).get();
    const record = adminSnapshot.exists ? adminSnapshot.data() : undefined;
    allowed = isActiveFullAdmin(record) && isVerifiedAdminIdentity(record ?? {}, decoded.email, decoded.email_verified);
  } catch {
    return NextResponse.json({ error: "Authentication service temporarily unavailable" }, { status: 503 });
  }
  if (!allowed) return NextResponse.json({ error: "Unable to sign in with these details" }, { status: 401 });

  let limit;
  try {
    limit = await consumeAdminSessionRateLimit(decoded.uid);
  } catch {
    return NextResponse.json({ error: "Authentication service temporarily unavailable" }, { status: 503 });
  }
  if (!limit.allowed) {
    const response = NextResponse.json({ error: "Too many sign-in attempts. Please wait and try again." }, { status: 429 });
    response.headers.set("Retry-After", String(limit.retryAfterSeconds));
    response.headers.set("Cache-Control", "no-store");
    return response;
  }

  let sessionCookie: string;
  try {
    sessionCookie = await getAdminAuth().createSessionCookie(body.idToken, {
      expiresIn: env.FIREBASE_SESSION_MAX_AGE_SECONDS * 1000,
    });
  } catch {
    return NextResponse.json({ error: "Authentication service temporarily unavailable" }, { status: 503 });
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
    return NextResponse.json({ error: "Authentication service temporarily unavailable" }, { status: 503 });
  }

  const response = NextResponse.json({ ok: true, requestId: context.requestId });
  response.cookies.set(getSessionCookieName(), sessionCookie, {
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
});
