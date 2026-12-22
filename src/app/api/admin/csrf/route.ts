import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getCsrfCookieName } from "@/lib/auth/cookie-names";

export const runtime = "nodejs";

export async function GET(): Promise<NextResponse> {
  const token = randomBytes(32).toString("base64url");
  const response = NextResponse.json({ token });
  response.headers.set("Cache-Control", "no-store");
  response.cookies.set(getCsrfCookieName(), token, {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 10 * 60,
  });
  return response;
}
