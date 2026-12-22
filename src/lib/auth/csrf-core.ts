import { timingSafeEqual } from "node:crypto";

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export function getCookieValue(cookieHeader: string | null, name: string): string | undefined {
  if (!cookieHeader) return undefined;
  for (const part of cookieHeader.split(";")) {
    const separator = part.indexOf("=");
    if (separator < 0) continue;
    if (part.slice(0, separator).trim() === name) {
      return part.slice(separator + 1).trim();
    }
  }
  return undefined;
}

export function hasValidCsrfToken(cookieToken: string | undefined, headerToken: string | null): boolean {
  if (!cookieToken || !headerToken || !TOKEN_PATTERN.test(cookieToken) || !TOKEN_PATTERN.test(headerToken)) {
    return false;
  }
  const left = Buffer.from(cookieToken, "utf8");
  const right = Buffer.from(headerToken, "utf8");
  return left.length === right.length && timingSafeEqual(left, right);
}

export function hasTrustedOrigin(request: Request, expectedOrigin: string): boolean {
  const supplied = request.headers.get("origin");
  if (!supplied) return false;
  try {
    const expected = new URL(expectedOrigin);
    const actual = new URL(supplied);
    return expected.origin === expectedOrigin && actual.origin === supplied && actual.origin === expected.origin;
  } catch {
    return false;
  }
}
