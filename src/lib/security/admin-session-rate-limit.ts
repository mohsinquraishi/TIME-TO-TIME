import "server-only";

import { Timestamp } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase/admin";
import { evaluateRateLimit } from "./rate-limit-core";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 10;

export async function consumeAdminSessionRateLimit(uid: string): Promise<boolean> {
  const ref = adminDb.collection("securityRateLimits").doc(`admin-session-${uid}`);
  const nowMs = Date.now();

  return adminDb.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    const current = snapshot.exists
      ? {
          windowStartedAtMs: (snapshot.get("windowStartedAt") as Timestamp).toMillis(),
          count: Number(snapshot.get("count") ?? 0),
        }
      : undefined;
    const decision = evaluateRateLimit(current, nowMs, MAX_REQUESTS, WINDOW_MS);
    if (decision.allowed) {
      transaction.set(ref, {
        windowStartedAt: Timestamp.fromMillis(decision.nextState.windowStartedAtMs),
        count: decision.nextState.count,
        updatedAt: Timestamp.fromMillis(nowMs),
      });
    }
    return decision.allowed;
  });
}
