import { describe, expect, it } from "vitest";
import { evaluateRateLimit } from "./rate-limit-core";

describe("transaction rate-limit decision core", () => {
  it("starts a new window and increments an active window", () => {
    expect(evaluateRateLimit(undefined, 1_000, 2, 60_000)).toEqual({
      allowed: true, nextState: { windowStartedAtMs: 1_000, count: 1 }, retryAfterSeconds: 0,
    });
    expect(evaluateRateLimit({ windowStartedAtMs: 1_000, count: 1 }, 2_000, 2, 60_000).nextState.count).toBe(2);
  });

  it("blocks at the configured limit and returns a positive retry interval", () => {
    const result = evaluateRateLimit({ windowStartedAtMs: 1_000, count: 2 }, 2_000, 2, 60_000);
    expect(result.allowed).toBe(false);
    expect(result.retryAfterSeconds).toBe(59);
    expect(result.nextState.count).toBe(2);
  });

  it("resets expired windows and handles clock rollback safely", () => {
    expect(evaluateRateLimit({ windowStartedAtMs: 1_000, count: 2 }, 61_000, 2, 60_000).nextState.count).toBe(1);
    expect(evaluateRateLimit({ windowStartedAtMs: 2_000, count: 2 }, 1_000, 2, 60_000).nextState.count).toBe(1);
  });

  it("rejects invalid limits and malformed persisted state", () => {
    expect(() => evaluateRateLimit(undefined, -1, 2, 60_000)).toThrow(TypeError);
    expect(() => evaluateRateLimit({ windowStartedAtMs: 1, count: -1 }, 2, 2, 60_000)).toThrow(TypeError);
  });
});
