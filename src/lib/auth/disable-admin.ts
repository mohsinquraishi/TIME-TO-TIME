import "server-only";

import { FieldValue } from "firebase-admin/firestore";
import { appendAuditEvent } from "@/lib/audit/audit-event";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { getAdminSessionVersion } from "./session-record";

export class AdminDisablementError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AdminDisablementError";
  }
}

/**
 * Internal server operation. Callers must supply the actor UID from a verified
 * active-admin session; never expose this function through an unauthenticated route.
 */
export async function disableAdminAccount(
  targetUid: string,
  actor: Readonly<{ uid: string }>,
  reason: string,
  requestId: string,
): Promise<void> {
  if (!targetUid || targetUid.length > 128 || !actor.uid || actor.uid.length > 128
    || !reason.trim() || reason.length > 500 || !requestId) {
    throw new TypeError("Invalid administrator disablement request.");
  }
  if (targetUid === actor.uid) {
    throw new TypeError("Self-disablement is not permitted through this operation.");
  }

  const db = getAdminDb();
  const adminRef = db.collection("admins").doc(targetUid);
  await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(adminRef);
    if (!snapshot.exists) throw new AdminDisablementError("Administrator allowlist record does not exist.");
    const currentVersion = getAdminSessionVersion(snapshot.data());
    if (currentVersion === undefined || currentVersion >= Number.MAX_SAFE_INTEGER) {
      throw new AdminDisablementError("Administrator session version is invalid.");
    }
    transaction.update(adminRef, {
      active: false,
      sessionVersion: currentVersion + 1,
      updatedAt: FieldValue.serverTimestamp(),
    });
  });

  try {
    await getAdminAuth().updateUser(targetUid, { disabled: true });
    await getAdminAuth().revokeRefreshTokens(targetUid);
  } catch {
    // The allowlist is already inactive and sessionVersion has advanced, so old app sessions fail closed.
    await appendAuditEvent({
      entityType: "admin",
      entityId: targetUid,
      action: "admin.allowlist.disabled",
      actorUid: actor.uid,
      requestId,
      reason: reason.trim(),
    }).catch(() => undefined);
    throw new AdminDisablementError("The allowlist is disabled and prior application sessions are invalid, but Firebase identity disablement or token revocation needs operator follow-up.");
  }

  try {
    await appendAuditEvent({
      entityType: "admin",
      entityId: targetUid,
      action: "admin.disabled",
      actorUid: actor.uid,
      requestId,
      reason: reason.trim(),
    });
  } catch {
    throw new AdminDisablementError("The administrator is disabled and sessions are revoked, but the audit event needs operator follow-up.");
  }
}
