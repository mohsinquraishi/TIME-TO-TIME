import "server-only";

import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase/admin";

export type AuditEventInput = Readonly<{
  entityType: string;
  entityId: string;
  action: string;
  actorUid: string;
  requestId: string;
  reason?: string;
}>;

export async function appendAuditEvent(input: AuditEventInput): Promise<string> {
  if (!input.entityType || !input.entityId || !input.action || !input.actorUid || !input.requestId) {
    throw new TypeError("Audit event is missing a required field.");
  }
  if (input.reason !== undefined && input.reason.length > 500) {
    throw new TypeError("Audit reason exceeds the allowed length.");
  }

  const eventRef = getAdminDb().collection("auditEvents").doc();
  await eventRef.create({
    ...input,
    occurredAt: FieldValue.serverTimestamp(),
    recordedAt: FieldValue.serverTimestamp(),
    schemaVersion: 1,
  });
  return eventRef.id;
}
