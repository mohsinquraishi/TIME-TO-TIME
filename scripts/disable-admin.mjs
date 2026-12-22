import { randomUUID } from "node:crypto";
import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

function normalizeEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

async function listAllUsers(auth) {
  const users = [];
  let pageToken;
  do {
    const page = await auth.listUsers(1000, pageToken);
    users.push(...page.users);
    pageToken = page.pageToken;
  } while (pageToken);
  return users;
}

async function appendEvent(db, { entityId, action, actorUid, requestId, reason }) {
  await db.collection("auditEvents").doc().create({
    entityType: "admin",
    entityId,
    action,
    actorUid,
    occurredAt: FieldValue.serverTimestamp(),
    requestId,
    reason,
    schemaVersion: 1,
  });
}

async function main() {
  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
  const ownerEmail = normalizeEmail(process.env.ADMIN_OWNER_EMAIL);
  const fatherEmail = normalizeEmail(process.env.ADMIN_FATHER_EMAIL);
  const targetEmail = normalizeEmail(process.env.ADMIN_TARGET_EMAIL);
  const reason = process.env.ADMIN_DISABLE_REASON?.trim() ?? "";
  const apply = process.argv.includes("--apply");

  if (!projectId || projectId.startsWith("demo-")
    || process.env.FIREBASE_AUTH_EMULATOR_HOST || process.env.FIRESTORE_EMULATOR_HOST) {
    throw new Error("Disablement requires an approved non-demo Firebase project and no emulator configuration.");
  }
  if (!ownerEmail || !fatherEmail || ownerEmail === fatherEmail
    || !targetEmail || ![ownerEmail, fatherEmail].includes(targetEmail) || !reason || reason.length > 500) {
    throw new Error("Provide the two approved administrator emails, a valid target email and a bounded reason.");
  }
  if (targetEmail === ownerEmail) {
    throw new Error("This controlled operation cannot disable the owner actor. Use the documented emergency recovery process.");
  }
  if (apply && process.env.OWNER_APPROVED_ADMIN_DISABLEMENT !== "true") {
    throw new Error("Set OWNER_APPROVED_ADMIN_DISABLEMENT=true only after explicit owner approval.");
  }

  const app = initializeApp({ projectId, credential: applicationDefault() });
  const auth = getAuth(app);
  const db = getFirestore(app);
  const users = await listAllUsers(auth);
  if (users.length !== 2) throw new Error("Expected exactly two Firebase Authentication users.");

  const owner = users.find((user) => normalizeEmail(user.email) === ownerEmail);
  const target = users.find((user) => normalizeEmail(user.email) === targetEmail);
  const father = users.find((user) => normalizeEmail(user.email) === fatherEmail);
  if (!owner || !father || !target || !owner.emailVerified || !father.emailVerified
    || owner.disabled || father.disabled || !target.emailVerified || target.disabled) {
    throw new Error("The two approved verified and enabled administrator identities could not be confirmed.");
  }

  const admins = await db.collection("admins").get();
  if (admins.size !== 2) throw new Error("Expected exactly two administrator allowlist records.");
  const ownerRef = db.collection("admins").doc(owner.uid);
  const targetRef = db.collection("admins").doc(target.uid);
  const ownerRecord = await ownerRef.get();
  const targetRecord = await targetRef.get();
  if (!ownerRecord.exists || ownerRecord.get("active") !== true || ownerRecord.get("role") !== "admin"
    || normalizeEmail(ownerRecord.get("email")) !== ownerEmail) {
    throw new Error("The owner actor is not an active verified administrator.");
  }
  if (!targetRecord.exists || targetRecord.get("active") !== true || targetRecord.get("role") !== "admin"
    || normalizeEmail(targetRecord.get("email")) !== targetEmail) {
    throw new Error("The target is not an active full administrator.");
  }

  if (!apply) {
    console.log("DRY RUN: verified the owner actor and target. No records or Auth users were changed.");
    console.log("Re-run with --apply after owner approval to disable the target and revoke sessions.");
    return;
  }

  const requestId = randomUUID();
  await db.runTransaction(async (transaction) => {
    const ownerSnapshot = await transaction.get(ownerRef);
    const snapshot = await transaction.get(targetRef);
    if (!ownerSnapshot.exists || ownerSnapshot.get("active") !== true || ownerSnapshot.get("role") !== "admin"
      || normalizeEmail(ownerSnapshot.get("email")) !== ownerEmail) {
      throw new Error("Owner actor is no longer active; refusing disablement.");
    }
    if (!snapshot.exists || snapshot.get("active") !== true || snapshot.get("role") !== "admin") {
      throw new Error("Target administrator state changed; refusing disablement.");
    }
    const version = snapshot.get("sessionVersion");
    const currentVersion = version === undefined ? 0 : version;
    if (!Number.isSafeInteger(currentVersion) || currentVersion < 0 || currentVersion >= Number.MAX_SAFE_INTEGER) {
      throw new Error("Target administrator session version is invalid.");
    }
    transaction.update(targetRef, {
      active: false,
      sessionVersion: currentVersion + 1,
      updatedAt: FieldValue.serverTimestamp(),
    });
  });

  let initialAuditFailed = false;
  try {
    await appendEvent(db, {
      entityId: target.uid,
      action: "admin.allowlist.disabled",
      actorUid: owner.uid,
      requestId,
      reason,
    });
  } catch {
    initialAuditFailed = true;
  }

  try {
    await auth.updateUser(target.uid, { disabled: true });
    await auth.revokeRefreshTokens(target.uid);
  } catch {
    await appendEvent(db, {
      entityId: target.uid,
      action: "admin.disablement.partial",
      actorUid: owner.uid,
      requestId: randomUUID(),
      reason: "Allowlist is inactive and sessionVersion advanced; Auth disablement or refresh-token revocation requires operator follow-up.",
    }).catch(() => undefined);
    throw new Error("Application access is disabled, but Firebase identity disablement or token revocation needs operator follow-up.");
  }

  await appendEvent(db, {
    entityId: target.uid,
    action: "admin.disabled",
    actorUid: owner.uid,
    requestId: randomUUID(),
    reason,
  });
  if (initialAuditFailed) {
    throw new Error("Target is disabled and sessions are revoked, but the initial allowlist audit event could not be recorded.");
  }
  console.log("Target administrator disabled. Existing application sessions are invalidated.");
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : "Unexpected administrator disablement failure.";
  console.error(message);
  process.exitCode = 1;
});
