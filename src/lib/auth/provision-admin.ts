import "server-only";

import { FieldValue } from "firebase-admin/firestore";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";

export class AdminProvisioningError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AdminProvisioningError";
  }
}

/**
 * Adds an owner-pre-created, verified Firebase Auth identity to the application
 * allowlist. Call only behind withAdminApi; actorUid must come from that guard.
 * Passwords are never accepted or stored here.
 */
export async function provisionAdminAccount(input: {
  uid: string;
  email: string;
  actorUid: string;
  requestId: string;
}): Promise<void> {
  const uid = input.uid.trim();
  const email = input.email.trim().toLowerCase();
  const { actorUid, requestId } = input;
  if (!uid || uid.length > 128 || !email || !actorUid || !requestId) {
    throw new TypeError("A valid UID, email, actor and request ID are required.");
  }

  const user = await getAdminAuth().getUser(uid);
  if (user.disabled || user.emailVerified !== true || user.email?.trim().toLowerCase() !== email) {
    throw new AdminProvisioningError("The Firebase identity must be enabled, email-verified and match the supplied email.");
  }

  const db = getAdminDb();
  const adminRef = db.collection("admins").doc(uid);
  const auditRef = db.collection("auditEvents").doc();

  await db.runTransaction(async (transaction) => {
    const [existing, activeAdmins, matchingEmail] = await Promise.all([
      transaction.get(adminRef),
      transaction.get(db.collection("admins").where("active", "==", true).limit(3)),
      transaction.get(db.collection("admins").where("email", "==", email).limit(3)),
    ]);

    if (existing.exists) throw new AdminProvisioningError("This Firebase identity already has an administrator record.");
    if (activeAdmins.size >= 2) throw new AdminProvisioningError("The two-administrator limit has already been reached.");
    if (matchingEmail.docs.some((record) => record.id !== uid)) {
      throw new AdminProvisioningError("This email is already assigned to an administrator identity.");
    }

    const timestamp = FieldValue.serverTimestamp();
    transaction.create(adminRef, {
      email,
      role: "admin",
      active: true,
      schemaVersion: 1,
      createdAt: timestamp,
      updatedAt: timestamp,
      createdBy: actorUid,
      updatedBy: actorUid,
    });
    transaction.create(auditRef, {
      entityType: "admin",
      entityId: uid,
      action: "admin.provisioned",
      actorUid,
      requestId,
      occurredAt: timestamp,
      recordedAt: timestamp,
      schemaVersion: 1,
    });
  });
}
