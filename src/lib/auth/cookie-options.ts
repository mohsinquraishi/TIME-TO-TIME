export type AuthCookieOptions = Readonly<{
  httpOnly: boolean;
  secure: boolean;
  sameSite: "strict";
  path: "/";
  maxAge: number;
}>;

function validateMaxAge(maxAge: number): void {
  if (!Number.isSafeInteger(maxAge) || maxAge < 0 || maxAge > 1_209_600) {
    throw new TypeError("Authentication cookie lifetime is invalid.");
  }
}

export function getSessionCookieOptions(
  maxAge: number,
  isProduction = process.env.NODE_ENV === "production",
): AuthCookieOptions {
  validateMaxAge(maxAge);
  if (maxAge < 300) throw new TypeError("Session cookie lifetime must be at least five minutes.");
  return { httpOnly: true, secure: isProduction, sameSite: "strict", path: "/", maxAge };
}

export function getCsrfCookieOptions(
  maxAge = 10 * 60,
  isProduction = process.env.NODE_ENV === "production",
): AuthCookieOptions {
  validateMaxAge(maxAge);
  return { httpOnly: false, secure: isProduction, sameSite: "strict", path: "/", maxAge };
}

export function getExpiredSessionCookieOptions(
  isProduction = process.env.NODE_ENV === "production",
): AuthCookieOptions {
  return { ...getSessionCookieOptions(300, isProduction), maxAge: 0 };
}

export function getExpiredCsrfCookieOptions(
  isProduction = process.env.NODE_ENV === "production",
): AuthCookieOptions {
  return { ...getCsrfCookieOptions(0, isProduction), maxAge: 0 };
}
