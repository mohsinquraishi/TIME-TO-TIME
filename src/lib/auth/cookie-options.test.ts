import { describe, expect, it } from "vitest";
import {
  getCsrfCookieOptions,
  getExpiredCsrfCookieOptions,
  getExpiredSessionCookieOptions,
  getSessionCookieOptions,
} from "./cookie-options";

describe("administrator cookie policy", () => {
  it("sets production session cookies as host-only, secure, strict and HttpOnly", () => {
    const options = getSessionCookieOptions(43_200, true);
    expect(options).toEqual({
      httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 43_200,
    });
    expect("domain" in options).toBe(false);
  });

  it("sets a readable production CSRF cookie with a short lifetime", () => {
    const options = getCsrfCookieOptions(600, true);
    expect(options).toEqual({
      httpOnly: false, secure: true, sameSite: "strict", path: "/", maxAge: 600,
    });
    expect("domain" in options).toBe(false);
  });

  it("expires both cookies using matching security attributes", () => {
    expect(getExpiredSessionCookieOptions(true)).toEqual({
      httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 0,
    });
    expect(getExpiredCsrfCookieOptions(true)).toEqual({
      httpOnly: false, secure: true, sameSite: "strict", path: "/", maxAge: 0,
    });
  });

  it("rejects unsafe session lifetimes", () => {
    expect(() => getSessionCookieOptions(0, true)).toThrow();
    expect(() => getSessionCookieOptions(1_209_601, true)).toThrow();
  });
});
