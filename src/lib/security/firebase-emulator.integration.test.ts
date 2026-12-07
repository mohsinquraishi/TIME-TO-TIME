import { randomUUID } from "node:crypto";
import type { Transaction } from "firebase-admin/firestore";
import { afterAll, describe, expect, it } from "vitest";
import { adminDb } from "@/lib/firebase/admin";
import { appendAuditEvent } from "@/lib/audit/audit-event";
import { createRequestId } from "@/lib/audit/request-id";
import { hashIdempotencyKey } from "@/lib/security/idempotency-core";
import { IdempotencyConflictError, runIdempotentTransaction } from "@/lib/security/idempotent-transaction";
import { consumeAdminSessionRateLimit } from "@/lib/security/admin-session-rate-limit";

const suffix = randomUUID();
const uid = `phase1-test-${suffix}`;
const scope = "phase1.emulator.integration";
const idempotencyKey = `phase1-${suffix}`;
const counterRef = adminDb.collection("phase1IntegrationTests").doc(suffix);
const idempotencyRef = adminDb.collection("idempotencyRecords").doc(hashIdempotencyKey(scope, idempotencyKey));
const rateLimitRef = adminDb.collection("securityRateLimits").doc(`admin-session-${uid}`);
const auditIds: string[] = [];

afterAll(async () => {
  await Promise.all([
    counterRef.delete(),
    idempotencyRef.delete(),
    rateLimitRef.delete(),
    ...auditIds.map((id) => adminDb.collection("auditEvents").doc(id).delete()),
  ]);
});

describe("Firebase Admin emulator integration", () => {
  it("enforces the per-admin session limit across concurrent requests", async () => {
    const decisions = [];
    for (let batch = 0; batch < 5; batch += 1) {
      const pair = await Promise.all([
        consumeAdminSessionRateLimit(uid),
        consumeAdminSessionRateLimit(uid),
      ]);
      decisions.push(...pair);
    }

    expect(decisions.filter((decision) => decision.allowed)).toHaveLength(10);
    const blocked = await consumeAdminSessionRateLimit(uid);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("commits the idempotency record with the domain write and replays matching retries", async () => {
    const work = async (transaction: Transaction) => {
      const existing = await transaction.get(counterRef);
      const nextValue = Number(existing.get("value") ?? 0) + 1;
      transaction.set(counterRef, { value: nextValue });
      return { id: counterRef.id, value: nextValue };
    };

    const options = {
      scope,
      key: idempotencyKey,
      payload: { operation: "increment", record: suffix },
      requestId: createRequestId(),
      work,
    };

    const [first, retry] = await Promise.all([
      runIdempotentTransaction(options),
      runIdempotentTransaction(options),
    ]);
    expect(retry).toEqual(first);
    expect((await counterRef.get()).get("value")).toBe(1);

    await expect(runIdempotentTransaction({
      ...options,
      payload: { operation: "increment", record: "different" },
    })).rejects.toBeInstanceOf(IdempotencyConflictError);
  });

  it("writes append-only audit events with server timestamps and request IDs", async () => {
    const requestId = createRequestId();
    const eventId = await appendAuditEvent({
      entityType: "integration-test",
      entityId: suffix,
      action: "phase1.integration.test",
      actorUid: uid,
      requestId,
    });
    auditIds.push(eventId);

    const snapshot = await adminDb.collection("auditEvents").doc(eventId).get();
    expect(snapshot.exists).toBe(true);
    expect(snapshot.get("actorUid")).toBe(uid);
    expect(snapshot.get("requestId")).toBe(requestId);
    expect(snapshot.get("occurredAt")).toBeTruthy();
    expect(snapshot.get("recordedAt")).toBeTruthy();
    expect(snapshot.get("password")).toBeUndefined();
    expect(snapshot.get("idToken")).toBeUndefined();
  });
});
