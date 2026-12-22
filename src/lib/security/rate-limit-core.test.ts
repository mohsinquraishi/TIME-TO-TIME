import { describe, expect, it } from "vitest";
import { evaluateRateLimit } from "./rate-limit-core";

describe("durable rate-limit decision", () => {
  it("starts a new window and counts requests", () => {
    expect(evaluateRateLimit(undefined, 1_000, 3, 60_000)).toEqual({
      allowed: true,
      nextState: { windowStartedAtMs: 1_000, count: 1 },
      retryAfterSeconds: 0,
    });
  });
  it("blocks after the configured limit inside the window", () => {
    expect(evaluateRateLimit({ windowStartedAtMs: 1_000, count: 3 }, 2_000, 3, 60_000)).toMatchObject({ allowed: false, retryAfterSeconds: 59 });
  });
  it("resets an expired or future-dated window", () => {
    expect(evaluateRateLimit({ windowStartedAtMs: 1_000, count: 3 }, 61_000, 3, 60_000).nextState).toEqual({ windowStartedAtMs: 61_000, count: 1 });
    expect(evaluateRateLimit({ windowStartedAtMs: 5_000, count: 3 }, 4_000, 3, 60_000).nextState).toEqual({ windowStartedAtMs: 4_000, count: 1 });
  });
  it("rejects invalid limits and corrupt state", () => {
    expect(() => evaluateRateLimit(undefined, 1, 0, 100)).toThrow();
    expect(() => evaluateRateLimit({ windowStartedAtMs: 1, count: -1 }, 2, 2, 100)).toThrow();
  });
});
