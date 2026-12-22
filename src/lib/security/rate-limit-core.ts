export type RateLimitState = { windowStartedAtMs: number; count: number };
export type RateLimitDecision = { allowed: boolean; nextState: RateLimitState; retryAfterSeconds: number };

export function evaluateRateLimit(
  current: RateLimitState | undefined,
  nowMs: number,
  limit: number,
  windowMs: number,
): RateLimitDecision {
  if (!Number.isSafeInteger(nowMs) || !Number.isSafeInteger(limit) || limit < 1 || !Number.isSafeInteger(windowMs) || windowMs < 1) {
    throw new TypeError("Invalid rate-limit parameters");
  }
  if (current && (!Number.isSafeInteger(current.windowStartedAtMs) || !Number.isSafeInteger(current.count) || current.count < 0)) {
    throw new TypeError("Invalid rate-limit state");
  }
  if (!current || nowMs - current.windowStartedAtMs >= windowMs || nowMs < current.windowStartedAtMs) {
    return { allowed: true, nextState: { windowStartedAtMs: nowMs, count: 1 }, retryAfterSeconds: 0 };
  }
  if (current.count >= limit) {
    return { allowed: false, nextState: current, retryAfterSeconds: Math.max(1, Math.ceil((current.windowStartedAtMs + windowMs - nowMs) / 1000)) };
  }
  return { allowed: true, nextState: { ...current, count: current.count + 1 }, retryAfterSeconds: 0 };
}
