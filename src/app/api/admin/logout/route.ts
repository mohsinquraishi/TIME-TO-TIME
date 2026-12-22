import { NextResponse } from "next/server";
import { CSRF_COOKIE_NAME, hasTrustedOrigin, hasValidCsrfToken, readCookie } from "@/lib/auth/csrf-core";
import { getSessionCookieName } from "@/lib/auth/cookie-names";
import { getServerEnv } from "@/lib/env";
import { withApiHandler } from "@/server/http/handler";

export const runtime = "nodejs";

export const POST = withApiHandler(async (request) => {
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

  const response = NextResponse.json({ ok: true });
  response.cookies.set(getSessionCookieName(), "", {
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
});
