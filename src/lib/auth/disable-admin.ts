import "server-only";

import { FieldValue } from "firebase-admin/firestore";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";

/**
 * Call only behind withAdminApi; actorUid must be derived from the verified
 * active-admin guard. Deactivation is committed before external Auth changes,
 * so partial failure always leaves application access denied.
 */
export class AdminDisableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AdminDisableError";
  }
}

export async function disableAdminAccount(input: {
  uid: string;
  actorUid: string;
  requestId: string;
  reason: string;
}): Promise<void> {
  const { uid, actorUid, requestId, reason } = input;
  const safeReason = reason.trim().slice(0, 500);
  if (!uid || !actorUid || !requestId || !safeReason) {
    throw new TypeError("A UID, actor, request ID and reason are required.");
  }

  const db = getAdminDb();
  const adminRef = db.collection("admins").doc(uid);
  const startedRef = db.collection("auditEvents").doc();

  await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(adminRef);
    if (!snapshot.exists) throw new AdminDisableError("Administrator record does not exist.");

    const timestamp = FieldValue.serverTimestamp();
    if (snapshot.get("active") === true) {
      const activeAdmins = await transaction.get(db.collection("admins").where("active", "==", true).limit(2));
      if (activeAdmins.size <= 1) {
        throw new AdminDisableError("The last active administrator cannot be disabled.");
      }
      transaction.update(adminRef, {
        active: false,
        updatedAt: timestamp,
        updatedBy: actorUid,
      });
      transaction.create(startedRef, {
        entityType: "admin",
        entityId: uid,
        action: "admin.disable.started",
        actorUid,
        requestId,
        reason: safeReason,
        occurredAt: timestamp,
        recordedAt: timestamp,
        schemaVersion: 1,
      });
    } else {
      // Resume a previously started, fail-closed disablement after partial failure.
      transaction.create(startedRef, {
        entityType: "admin",
        entityId: uid,
        action: "admin.disable.retry",
        actorUid,
        requestId,
        reason: safeReason,
        occurredAt: timestamp,
        recordedAt: timestamp,
        schemaVersion: 1,
      });
    }
  });

  // Retry-safe. If either operation fails, active=false still denies access.
  await getAdminAuth().updateUser(uid, { disabled: true });
  await getAdminAuth().revokeRefreshTokens(uid);

  const completedRef = db.collection("auditEvents").doc();
  await completedRef.create({
    entityType: "admin",
    entityId: uid,
    action: "admin.disabled",
    actorUid,
    requestId,
    reason: safeReason,
    occurredAt: FieldValue.serverTimestamp(),
    recordedAt: FieldValue.serverTimestamp(),
    schemaVersion: 1,
  });
}
