import "server-only";

import { FieldValue } from "firebase-admin/firestore";
import { appendAuditEvent } from "@/lib/audit/audit-event";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";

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

  const adminRef = getAdminDb().collection("admins").doc(targetUid);
  await adminRef.update({
    active: false,
    updatedAt: FieldValue.serverTimestamp(),
  });

  try {
    await getAdminAuth().updateUser(targetUid, { disabled: true });
    await getAdminAuth().revokeRefreshTokens(targetUid);
  } catch {
    // The allowlist is already inactive, so application access remains denied.
    throw new AdminDisablementError("The allowlist is disabled, but Firebase identity disablement or revocation needs operator follow-up.");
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
