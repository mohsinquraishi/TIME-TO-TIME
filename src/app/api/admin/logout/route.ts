import { NextResponse } from "next/server";
import { CSRF_COOKIE_NAME, hasTrustedOrigin, hasValidCsrfToken } from "@/lib/auth/csrf";
import { getSessionCookieName } from "@/lib/auth/cookie-names";
import { getServerEnv } from "@/lib/env";

export const runtime = "nodejs";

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

  const cookieName = getSessionCookieName();
  const response = NextResponse.json({ ok: true });
  response.headers.set("Cache-Control", "no-store");
  response.cookies.set(cookieName, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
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
