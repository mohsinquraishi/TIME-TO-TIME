import "server-only";

import { FieldValue, type DocumentData, type Transaction } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase/admin";
import { hashIdempotencyKey, hashIdempotencyPayload } from "./idempotency-core";

export class IdempotencyConflictError extends Error {
  constructor(message = "Idempotency key was already used with a different request") {
    super(message);
    this.name = "IdempotencyConflictError";
  }
}

export type IdempotentTransactionOptions<T extends DocumentData> = {
  scope: string;
  key: string;
  payload: unknown;
  requestId: string;
  work: (transaction: Transaction) => Promise<T>;
};

/**
 * The callback must be deterministic and side-effect free outside Firestore.
 * It must perform every required transaction read before its first write.
 */
export async function runIdempotentTransaction<T extends DocumentData>(
  options: IdempotentTransactionOptions<T>,
): Promise<T> {
  const recordRef = adminDb.collection("idempotencyRecords").doc(
    hashIdempotencyKey(options.scope, options.key),
  );
  const payloadHash = hashIdempotencyPayload(options.payload);

  return adminDb.runTransaction(async (transaction) => {
    const existing = await transaction.get(recordRef);
    if (existing.exists) {
      if (existing.get("scope") !== options.scope || existing.get("payloadHash") !== payloadHash) {
        throw new IdempotencyConflictError();
      }
      if (existing.get("status") !== "completed") {
        throw new IdempotencyConflictError("Idempotent operation is not in a completed state");
      }
      return existing.get("result") as T;
    }

    const result = await options.work(transaction);
    transaction.create(recordRef, {
      scope: options.scope,
      payloadHash,
      status: "completed",
      result,
      requestId: options.requestId,
      createdAt: FieldValue.serverTimestamp(),
      schemaVersion: 1,
    });
    return result;
  });
}
