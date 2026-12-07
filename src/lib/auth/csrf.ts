import "server-only";
import { timingSafeEqual } from "node:crypto";

export const CSRF_COOKIE_NAME = process.env.NODE_ENV === "production" ? "__Host-tt_csrf" : "tt_csrf";

export function hasValidCsrfToken(cookieToken: string | undefined, headerToken: string | null): boolean {
  if (!cookieToken || !headerToken) return false;
  const left = Buffer.from(cookieToken);
  const right = Buffer.from(headerToken);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function hasTrustedOrigin(request: Request, expectedOrigin: string): boolean {
  return request.headers.get("origin") === expectedOrigin;
}
