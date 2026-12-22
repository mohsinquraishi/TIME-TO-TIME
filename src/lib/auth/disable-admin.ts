import "server-only";

import { FieldValue } from "firebase-admin/firestore";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";

export async function disableAdminAccount(input: { uid: string; actorUid: string; requestId: string; reason: string }): Promise<void> {
  const { uid, actorUid, requestId, reason } = input;
  if (!uid || !actorUid || !requestId || !reason.trim()) throw new TypeError("A UID, actor, request ID and reason are required.");

  const db = getAdminDb();
  const adminRef = db.collection("admins").doc(uid);

  // Fail closed first: every protected request checks this allowlist record.
  await adminRef.update({ active: false, updatedAt: FieldValue.serverTimestamp(), updatedBy: actorUid });

  // These operations are retry-safe. If either fails, the inactive allowlist
  // still blocks access and the caller must retry/alert rather than report success.
  await getAdminAuth().updateUser(uid, { disabled: true });
  await getAdminAuth().revokeRefreshTokens(uid);

  const eventRef = db.collection("auditEvents").doc();
  await eventRef.create({
    entityType: "admin",
    entityId: uid,
    action: "admin.disabled",
    actorUid,
    requestId,
    reason: reason.trim().slice(0, 500),
    occurredAt: FieldValue.serverTimestamp(),
    recordedAt: FieldValue.serverTimestamp(),
    schemaVersion: 1,
  });
}
