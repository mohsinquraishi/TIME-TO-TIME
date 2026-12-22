import "server-only";

import { Timestamp } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase/admin";
import { evaluateRateLimit, type RateLimitDecision } from "./rate-limit-core";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 10;

export async function consumeAdminSessionRateLimit(uid: string): Promise<RateLimitDecision> {
  if (!uid || uid.length > 128) throw new TypeError("Invalid administrator identifier.");
  const db = getAdminDb();
  const ref = db.collection("admins").doc(uid);
  const nowMs = Date.now();

  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists || snapshot.get("active") !== true || snapshot.get("role") !== "admin") {
      throw new Error("Administrator is no longer active.");
    }

    const startedAt = snapshot.get("sessionExchangeWindowStartedAt");
    const count = snapshot.get("sessionExchangeCount");
    let current: { windowStartedAtMs: number; count: number } | undefined;
    if (startedAt === undefined && count === undefined) {
      current = undefined;
    } else {
      if (!(startedAt instanceof Timestamp) || !Number.isSafeInteger(count) || count < 0) {
        throw new Error("Invalid administrator session rate-limit state.");
      }
      current = { windowStartedAtMs: startedAt.toMillis(), count };
    }

    const decision = evaluateRateLimit(current, nowMs, MAX_REQUESTS, WINDOW_MS);
    if (decision.allowed) {
      transaction.update(ref, {
        sessionExchangeWindowStartedAt: Timestamp.fromMillis(decision.nextState.windowStartedAtMs),
        sessionExchangeCount: decision.nextState.count,
      });
    }
    return decision;
  }, { maxAttempts: 10 });
}
