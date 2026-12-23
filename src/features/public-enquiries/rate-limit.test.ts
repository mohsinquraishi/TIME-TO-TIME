import { describe, expect, it } from "vitest";
import {
  createAddressDigest, createRateLimitDocumentId, getRateLimitWindowStart,
  isRateLimitExceeded, PUBLIC_ENQUIRY_RATE_LIMIT, PUBLIC_ENQUIRY_WINDOW_MS,
} from "./rate-limit";

describe("public enquiry rate limit", () => {
  it("uses fixed 15-minute windows", () => {
    expect(getRateLimitWindowStart(PUBLIC_ENQUIRY_WINDOW_MS + 123)).toBe(PUBLIC_ENQUIRY_WINDOW_MS);
  });

  it("limits the sixth submission and permits the first five", () => {
    expect(PUBLIC_ENQUIRY_RATE_LIMIT).toBe(5);
    expect(isRateLimitExceeded(4)).toBe(false);
    expect(isRateLimitExceeded(5)).toBe(true);
  });

  it("HMACs client addresses and creates bounded document IDs", () => {
    const secret = "unit-test-public-enquiry-secret-with-more-than-32-chars";
    const digest = createAddressDigest("198.51.100.9", secret);
    expect(digest).toMatch(/^[a-f0-9]{64}$/);
    expect(digest).not.toContain("198.51.100.9");
    expect(createRateLimitDocumentId(digest, 1_800_000_000_000)).toBe(`1800000000000_${digest}`);
    expect(createAddressDigest("198.51.100.9", secret)).toBe(digest);
    expect(createAddressDigest("198.51.100.10", secret)).not.toBe(digest);
  });
});
