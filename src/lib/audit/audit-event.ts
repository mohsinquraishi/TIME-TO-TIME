import "server-only";

import { randomUUID } from "node:crypto";
import { Timestamp } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase/admin";

export type AuditEventInput = {
  entityType: string;
  entityId: string;
  action: string;
  actorUid: string;
  requestId: string;
  reason?: string;
};

export async function appendAuditEvent(input: AuditEventInput): Promise<string> {
  const eventRef = adminDb.collection("auditEvents").doc();
  const now = Timestamp.now();
  await eventRef.create({
    ...input,
    occurredAt: now,
    recordedAt: now,
    schemaVersion: 1,
  });
  return eventRef.id;
}

export function createRequestId(): string {
  return randomUUID();
}
