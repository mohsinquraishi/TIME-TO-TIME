import "server-only";

import { FieldValue } from "firebase-admin/firestore";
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
  await eventRef.create({
    ...input,
    occurredAt: FieldValue.serverTimestamp(),
    recordedAt: FieldValue.serverTimestamp(),
    schemaVersion: 1,
  });
  return eventRef.id;
}

