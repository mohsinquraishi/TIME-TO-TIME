import "server-only";

import { Timestamp } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase/admin";
import { evaluateRateLimit, type RateLimitDecision } from "./rate-limit-core";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 10;

export async function consumeAdminSessionRateLimit(uid: string): Promise<RateLimitDecision> {
  const ref = adminDb.collection("securityRateLimits").doc(`admin-session-${uid}`);
  const nowMs = Date.now();

  return adminDb.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    let current: { windowStartedAtMs: number; count: number } | undefined;
    if (snapshot.exists) {
      const windowStartedAt = snapshot.get("windowStartedAt");
      const count = Number(snapshot.get("count"));
      if (!(windowStartedAt instanceof Timestamp) || !Number.isSafeInteger(count) || count < 0) {
        throw new Error("Invalid admin session rate-limit record");
      }
      current = { windowStartedAtMs: windowStartedAt.toMillis(), count };
    }
    const decision = evaluateRateLimit(current, nowMs, MAX_REQUESTS, WINDOW_MS);
    if (decision.allowed) {
      transaction.set(ref, {
        windowStartedAt: Timestamp.fromMillis(decision.nextState.windowStartedAtMs),
        count: decision.nextState.count,
        updatedAt: Timestamp.fromMillis(nowMs),
      });
    }
    return decision;
  });
}
