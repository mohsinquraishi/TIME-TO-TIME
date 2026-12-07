import { NextResponse } from "next/server";
import { z } from "zod";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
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

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid sign-in request" }, { status: 400 });

  try {
    const decoded = await adminAuth.verifyIdToken(parsed.data.idToken, true);
    const now = Math.floor(Date.now() / 1000);
    if (decoded.auth_time > now + 60 || now - decoded.auth_time > 5 * 60) {
      return NextResponse.json({ error: "Recent sign-in required" }, { status: 401 });
    }

    const adminRecord = await adminDb.collection("admins").doc(decoded.uid).get();
    if (!adminRecord.exists || adminRecord.get("active") !== true) {
      return NextResponse.json({ error: "Unable to sign in with these details" }, { status: 401 });
    }

    const expiresIn = env.FIREBASE_SESSION_MAX_AGE_SECONDS * 1000;
    const sessionCookie = await adminAuth.createSessionCookie(parsed.data.idToken, { expiresIn });
    const cookieName = process.env.NODE_ENV === "production" ? "__Host-tt_session" : "tt_session";
    const response = NextResponse.json({ ok: true });
    response.headers.set("Cache-Control", "no-store");
    response.cookies.set(cookieName, sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: env.FIREBASE_SESSION_MAX_AGE_SECONDS,
    });
    response.cookies.set(CSRF_COOKIE_NAME, "", { path: "/", maxAge: 0 });
    return response;
  } catch {
    return NextResponse.json({ error: "Unable to sign in with these details" }, { status: 401 });
  }
}
