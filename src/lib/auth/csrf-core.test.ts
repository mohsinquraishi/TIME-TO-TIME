import { describe, expect, it } from "vitest";
import { hasTrustedOrigin, hasValidCsrfToken } from "./csrf-core";

describe("CSRF primitives", () => {
  it("accepts matching double-submit tokens", () => {
    expect(hasValidCsrfToken("token-123", "token-123")).toBe(true);
  });
  it("rejects missing or mismatched tokens", () => {
    expect(hasValidCsrfToken(undefined, "token-123")).toBe(false);
    expect(hasValidCsrfToken("token-123", null)).toBe(false);
    expect(hasValidCsrfToken("token-123", "other")).toBe(false);
  });
  it("requires an exact trusted origin", () => {
    expect(hasTrustedOrigin(new Request("https://example.com", { headers: { origin: "https://example.com" } }), "https://example.com")).toBe(true);
    expect(hasTrustedOrigin(new Request("https://example.com", { headers: { origin: "https://evil.example" } }), "https://example.com")).toBe(false);
  });
});
