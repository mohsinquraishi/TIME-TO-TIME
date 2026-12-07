export function getSessionCookieName(): string {
  return process.env.NODE_ENV === "production" ? "__Host-tt_session" : "tt_session";
}
