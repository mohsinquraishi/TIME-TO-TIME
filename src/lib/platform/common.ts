import "server-only";

import { createHash } from "node:crypto";
import { FieldValue, type Firestore, type Transaction } from "firebase-admin/firestore";
import { ApiError } from "@/server/http/errors";

export type IdempotentResult<T> = Readonly<{ value: T; replayed: boolean }>;

function stableValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stableValue);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, item]) => [key, stableValue(item)]));
  }
  return value;
}

export function hashRequest(value: unknown): string {
  const serialized = JSON.stringify(stableValue(value));
  if (serialized === undefined) throw new TypeError("Idempotency payload must be JSON serializable.");
  return createHash("sha256").update(serialized).digest("hex");
}

export function assertRecordId(value: string): void {
  if (!/^[A-Za-z0-9._:-]{1,128}$/.test(value)) throw new ApiError("INVALID_REQUEST");
}

export function readIdempotencyKey(request: Request): string {
  const key = request.headers.get("idempotency-key")?.trim() ?? "";
  if (!/^[A-Za-z0-9._:-]{16,128}$/.test(key)) throw new ApiError("INVALID_REQUEST");
  return key;
}

export async function runIdempotentTransaction<T extends Record<string, unknown>>(input: {
  db: Firestore;
  actorUid: string;
  operation: string;
  idempotencyKey: string;
  requestId: string;
  payload: unknown;
  execute: (transaction: Transaction) => Promise<T>;
}): Promise<IdempotentResult<T>> {
  const keyDigest = createHash("sha256")
    .update(input.actorUid).update("\0").update(input.operation).update("\0").update(input.idempotencyKey)
    .digest("hex");
  const requestHash = hashRequest(input.payload);
  const recordRef = input.db.collection("idempotencyRecords").doc(keyDigest);

  return input.db.runTransaction(async (transaction) => {
    const previous = await transaction.get(recordRef);
    if (previous.exists) {
      if (previous.get("requestHash") !== requestHash) throw new ApiError("CONFLICT");
      return { value: previous.get("result") as T, replayed: true };
    }

    const value = await input.execute(transaction);
    transaction.create(recordRef, {
      actorUid: input.actorUid,
      operation: input.operation,
      keyDigest,
      requestHash,
      result: value,
      requestId: input.requestId,
      createdAt: FieldValue.serverTimestamp(),
      schemaVersion: 1,
    });
    return { value, replayed: false };
  });
}

export async function allocateReferenceInTransaction(
  db: Firestore,
  transaction: Transaction,
  prefix: string,
  year: number,
): Promise<string> {
  if (!/^[A-Z]{3}$/.test(prefix) || !Number.isInteger(year) || year < 2027 || year > 9999) {
    throw new TypeError("Reference series and year are invalid.");
  }
  const counterRef = db.collection("numberCounters").doc(`${prefix}_${year}`);
  const snapshot = await transaction.get(counterRef);
  const current = snapshot.exists ? Number(snapshot.get("value")) : 0;
  if (!Number.isSafeInteger(current) || current < 0 || current >= Number.MAX_SAFE_INTEGER) {
    throw new Error("Reference counter is outside its safe integer range.");
  }
  const next = current + 1;
  transaction.set(counterRef, {
    prefix,
    year,
    value: next,
    updatedAt: FieldValue.serverTimestamp(),
    schemaVersion: 1,
  }, { merge: true });
  return `TT/${prefix}/${year}/${String(next).padStart(3, "0")}`;
}

export type Cursor = Readonly<{ sort: "createdAt" | "updatedAt" | "occurredAt" | "dueAt" | "normalizedName"; value: string | number; id: string }>;

export function encodeCursor(cursor: Cursor): string {
  return Buffer.from(JSON.stringify(cursor), "utf8").toString("base64url");
}

export function decodeCursor(value: string | null, expectedSort: Cursor["sort"]): Cursor | null {
  if (!value) return null;
  if (value.length > 1024) throw new ApiError("INVALID_REQUEST");
  try {
    const decoded = JSON.parse(Buffer.from(value, "base64url").toString("utf8")) as Partial<Cursor>;
    if (decoded.sort !== expectedSort || typeof decoded.id !== "string" || decoded.id.length < 1 || decoded.id.length > 128) {
      throw new Error("Invalid cursor.");
    }
    if (expectedSort !== "normalizedName" && (typeof decoded.value !== "number" || !Number.isFinite(decoded.value))) {
      throw new Error("Invalid cursor.");
    }
    if (expectedSort === "normalizedName" && (typeof decoded.value !== "string" || decoded.value.length > 120)) {
      throw new Error("Invalid cursor.");
    }
    return decoded as Cursor;
  } catch {
    throw new ApiError("INVALID_REQUEST");
  }
}

export function parsePageSize(value: string | null): number {
  if (value === null) return 25;
  if (!/^\d{1,3}$/.test(value)) throw new ApiError("INVALID_REQUEST");
  const size = Number(value);
  if (!Number.isInteger(size) || size < 1 || size > 100) throw new ApiError("INVALID_REQUEST");
  return size;
}


