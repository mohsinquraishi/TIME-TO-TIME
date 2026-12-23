import { describe, expect, it } from "vitest";
import { resolveTrustedClientAddress } from "./client-address";

describe("trusted proxy client address resolution", () => {
  it("selects the client immediately before the configured trusted proxies", () => {
    expect(resolveTrustedClientAddress("198.51.100.9, 10.0.0.1, 10.0.0.2", 2)).toBe("198.51.100.9");
  });

  it("ignores untrusted forged prefixes before the trusted proxy chain", () => {
    expect(resolveTrustedClientAddress("203.0.113.77, 198.51.100.9, 10.0.0.1, 10.0.0.2", 2)).toBe("198.51.100.9");
  });

  it("uses the direct peer only when the non-production hop count is zero", () => {
    expect(resolveTrustedClientAddress("198.51.100.9", 0)).toBe("198.51.100.9");
  });

  it("canonicalizes equivalent IPv6 and IPv4-mapped addresses", () => {
    expect(resolveTrustedClientAddress("2001:0db8:0:0:0:0:0:1", 0))
      .toBe(resolveTrustedClientAddress("2001:db8::1", 0));
    expect(resolveTrustedClientAddress("::ffff:198.51.100.9", 0)).toBe("198.51.100.9");
    expect(resolveTrustedClientAddress("::ffff:c633:6409", 0)).toBe("198.51.100.9");
  });

  it("fails closed for missing, insufficient, invalid or oversized chains", () => {
    expect(resolveTrustedClientAddress(null, 1)).toBeNull();
    expect(resolveTrustedClientAddress("10.0.0.1", 1)).toBeNull();
    expect(resolveTrustedClientAddress("forged, 10.0.0.1", 1)).toBeNull();
    expect(resolveTrustedClientAddress("x".repeat(2049), 0)).toBeNull();
    expect(resolveTrustedClientAddress("198.51.100.9", 6)).toBeNull();
  });
});
