export type RateLimitState = Readonly<{
  windowStartedAtMs: number;
  count: number;
}>;

export type RateLimitDecision = Readonly<{
  allowed: boolean;
  nextState: RateLimitState;
  retryAfterSeconds: number;
}>;

export function evaluateRateLimit(
  current: RateLimitState | undefined,
  nowMs: number,
  limit: number,
  windowMs: number,
): RateLimitDecision {
  if (!Number.isSafeInteger(nowMs) || nowMs < 0 || !Number.isSafeInteger(limit) || limit < 1
    || !Number.isSafeInteger(windowMs) || windowMs < 1) {
    throw new TypeError("Invalid rate-limit configuration or clock value.");
  }

  if (!current || nowMs < current.windowStartedAtMs || nowMs - current.windowStartedAtMs >= windowMs) {
    return { allowed: true, nextState: { windowStartedAtMs: nowMs, count: 1 }, retryAfterSeconds: 0 };
  }
  if (!Number.isSafeInteger(current.count) || current.count < 0
    || !Number.isSafeInteger(current.windowStartedAtMs) || current.windowStartedAtMs < 0) {
    throw new TypeError("Invalid rate-limit state.");
  }
  if (current.count >= limit) {
    return {
      allowed: false,
      nextState: current,
      retryAfterSeconds: Math.max(1, Math.ceil((current.windowStartedAtMs + windowMs - nowMs) / 1000)),
    };
  }
  return { allowed: true, nextState: { ...current, count: current.count + 1 }, retryAfterSeconds: 0 };
}
