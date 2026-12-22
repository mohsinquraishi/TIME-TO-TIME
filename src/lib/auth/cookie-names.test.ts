import { describe, expect, it } from "vitest";
import { getCsrfCookieName, getSessionCookieName } from "./cookie-names";

describe("administrator cookie names", () => {
  it("uses host-prefixed names in production", () => {
    expect(getSessionCookieName(true)).toBe("__Host-tt_session");
    expect(getCsrfCookieName(true)).toBe("__Host-tt_csrf");
  });

  it("uses local development names outside production", () => {
    expect(getSessionCookieName(false)).toBe("tt_session");
    expect(getCsrfCookieName(false)).toBe("tt_csrf");
  });
});
