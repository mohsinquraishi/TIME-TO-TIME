import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { getCookieValue, hasTrustedOrigin, hasValidCsrfToken } from "./csrf-core";

describe("CSRF and Origin helpers", () => {
  it("compares a valid synchronizer token and rejects missing or malformed values", () => {
    const token = randomBytes(32).toString("base64url");
    expect(hasValidCsrfToken(token, token)).toBe(true);
    expect(hasValidCsrfToken(undefined, token)).toBe(false);
    expect(hasValidCsrfToken(token, "different")).toBe(false);
    expect(hasValidCsrfToken("short", "short")).toBe(false);
  });

  it("parses exact cookie names without prefix confusion", () => {
    expect(getCookieValue("other=x; tt_csrf=abc123; last=y", "tt_csrf")).toBe("abc123");
    expect(getCookieValue("tt_csrf_extra=wrong", "tt_csrf")).toBeUndefined();
    expect(getCookieValue(null, "tt_csrf")).toBeUndefined();
  });

  it("requires an exact same-origin Origin header", () => {
    const expected = "https://admin.example.test";
    expect(hasTrustedOrigin(new Request(expected, { headers: { origin: expected } }), expected)).toBe(true);
    expect(hasTrustedOrigin(new Request(expected, { headers: { origin: "https://evil.example.test" } }), expected)).toBe(false);
    expect(hasTrustedOrigin(new Request(expected), expected)).toBe(false);
    expect(hasTrustedOrigin(new Request(expected, { headers: { origin: expected + "/" } }), expected)).toBe(false);
  });
});
