export type RateLimitState = {
  windowStartedAtMs: number;
  count: number;
};

export type RateLimitDecision = {
  allowed: boolean;
  nextState: RateLimitState;
};

export function evaluateRateLimit(
  current: RateLimitState | undefined,
  nowMs: number,
  limit: number,
  windowMs: number,
): RateLimitDecision {
  if (!current || nowMs - current.windowStartedAtMs >= windowMs || nowMs < current.windowStartedAtMs) {
    return { allowed: true, nextState: { windowStartedAtMs: nowMs, count: 1 } };
  }
  if (current.count >= limit) return { allowed: false, nextState: current };
  return { allowed: true, nextState: { ...current, count: current.count + 1 } };
}
