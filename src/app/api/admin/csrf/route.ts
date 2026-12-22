import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getCsrfCookieName } from "@/lib/auth/cookie-names";
import { getCsrfCookieOptions } from "@/lib/auth/cookie-options";

export const runtime = "nodejs";

export async function GET(): Promise<NextResponse> {
  const token = randomBytes(32).toString("base64url");
  const response = NextResponse.json({ token });
  response.headers.set("Cache-Control", "no-store");
  response.cookies.set(getCsrfCookieName(), token, getCsrfCookieOptions());
  return response;
}
