export function getSessionCookieName(isProduction = process.env.NODE_ENV === "production"): string {
  return isProduction ? "__Host-tt_session" : "tt_session";
}

export function getCsrfCookieName(isProduction = process.env.NODE_ENV === "production"): string {
  return isProduction ? "__Host-tt_csrf" : "tt_csrf";
}
