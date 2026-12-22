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

function validateEnvironment() {
  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
  if (!projectId || projectId.startsWith("demo-")) {
    throw new Error("Set the owner-approved non-demo FIREBASE_PROJECT_ID before provisioning.");
  }
  if (process.env.FIREBASE_AUTH_EMULATOR_HOST || process.env.FIRESTORE_EMULATOR_HOST) {
    throw new Error("Provisioning refuses to run while Firebase emulator variables are set.");
  }
  if (process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
    && process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID !== projectId) {
    throw new Error("Public and server Firebase project IDs do not match.");
  }

  const ownerEmail = normalizeEmail(process.env.ADMIN_OWNER_EMAIL);
  const fatherEmail = normalizeEmail(process.env.ADMIN_FATHER_EMAIL);
  if (!ownerEmail || !fatherEmail || ownerEmail === fatherEmail) {
    throw new Error("Provide two distinct verified administrator emails using the owner-approved environment variables.");
  }
  return { projectId, ownerEmail, fatherEmail };
}

async function main() {
  const { projectId, ownerEmail, fatherEmail } = validateEnvironment();
  const provision = process.argv.includes("--apply");
  const activate = process.argv.includes("--activate");
  if (provision && activate) throw new Error("Choose either --apply or --activate, not both.");
  if (provision && process.env.OWNER_APPROVED_ADMIN_PROVISIONING !== "true") {
    throw new Error("Set OWNER_APPROVED_ADMIN_PROVISIONING=true only after explicit owner approval.");
  }
  if (activate && process.env.OWNER_APPROVED_ADMIN_ACTIVATION !== "true") {
    throw new Error("Set OWNER_APPROVED_ADMIN_ACTIVATION=true only after explicit owner approval.");
  }

  const app = initializeApp({ projectId, credential: applicationDefault() });
  const auth = getAuth(app);
  const db = getFirestore(app);
  const users = await listAllUsers(auth);

  if (users.length !== 2) {
    throw new Error("Provisioning requires exactly two Firebase Authentication users in the approved project.");
  }

  const expected = new Set([ownerEmail, fatherEmail]);
  const actual = new Set();
  for (const user of users) {
    const email = normalizeEmail(user.email);
    if (!email || !expected.has(email) || !user.emailVerified || user.disabled) {
      throw new Error("Firebase Authentication users must exactly match the two owner-approved, verified, enabled emails.");
    }
    actual.add(email);
  }
  if (actual.size !== 2) {
    throw new Error("The two approved administrator identities are not both present.");
  }

  const orderedUsers = [...users].sort((a, b) => normalizeEmail(a.email).localeCompare(normalizeEmail(b.email)));
  const adminCollection = db.collection("admins");
  const existingAdmins = await adminCollection.get();
  const adminRefs = orderedUsers.map((user) => adminCollection.doc(user.uid));
  const auditRefs = orderedUsers.map(() => db.collection("auditEvents").doc());
  const requestIds = orderedUsers.map(() => randomUUID());

  if (activate) {
    if (existingAdmins.size !== 2 || existingAdmins.docs.some((doc) => !expected.has(normalizeEmail(doc.get("email"))))) {
      throw new Error("Activation requires exactly the two previously provisioned administrator records.");
    }
    const ownerUser = orderedUsers.find((user) => normalizeEmail(user.email) === ownerEmail);
    if (!ownerUser) throw new Error("The owner administrator identity is not present.");

    if (!provision && !activate) {
      console.log("DRY RUN: no Firestore records were changed.");
      return;
    }

    await db.runTransaction(async (transaction) => {
      const snapshots = [];
      for (const ref of adminRefs) snapshots.push(await transaction.get(ref));
      if (snapshots.some((snapshot) => !snapshot.exists)) {
        throw new Error("Both administrator allowlist records must exist before activation.");
      }

      for (let index = 0; index < orderedUsers.length; index += 1) {
        const user = orderedUsers[index];
        const snapshot = snapshots[index];
        const auditRef = auditRefs[index];
        const requestId = requestIds[index];
        if (!user || !snapshot || !auditRef || !requestId) {
          throw new Error("Administrator activation plan is incomplete.");
        }
        const email = normalizeEmail(user.email);
        if (snapshot.get("active") !== false || snapshot.get("role") !== "admin"
          || normalizeEmail(snapshot.get("email")) !== email) {
          throw new Error("An administrator record is not in the expected inactive state.");
        }
        const sessionVersion = snapshot.get("sessionVersion");
        if (sessionVersion !== 0) {
          throw new Error("Newly provisioned administrators must have sessionVersion zero before activation.");
        }

        transaction.update(adminRefs[index], {
          active: true,
          updatedAt: FieldValue.serverTimestamp(),
        });
        transaction.create(auditRef, {
          entityType: "admin",
          entityId: user.uid,
          action: "admin.activated",
          actorUid: ownerUser.uid,
          occurredAt: FieldValue.serverTimestamp(),
          requestId,
          reason: "Owner-approved activation of the two initial administrator accounts.",
          schemaVersion: 1,
        });
      }
    });
    console.log("Activated exactly two owner-approved administrator records and recorded audit events.");
    return;
  }

  if (!provision) {
    if (!existingAdmins.empty) {
      throw new Error("Admin allowlist is not empty; refusing to overwrite or add administrator records.");
    }
    console.log("DRY RUN: verified exactly two approved Auth users. No Firestore records were changed.");
    console.log("Re-run with --apply and explicit owner approval to create two inactive allowlist records and audit events.");
    return;
  }

  if (!existingAdmins.empty) {
    throw new Error("Admin allowlist is not empty; refusing to overwrite or add administrator records.");
  }

  await db.runTransaction(async (transaction) => {
    const snapshots = [];
    for (const ref of adminRefs) snapshots.push(await transaction.get(ref));
    if (snapshots.some((snapshot) => snapshot.exists)) {
      throw new Error("An administrator allowlist record already exists; refusing to overwrite it.");
    }

    for (let index = 0; index < orderedUsers.length; index += 1) {
      const user = orderedUsers[index];
      const adminRef = adminRefs[index];
      const auditRef = auditRefs[index];
      const requestId = requestIds[index];
      if (!user || !adminRef || !auditRef || !requestId) {
        throw new Error("Administrator provisioning plan is incomplete.");
      }

      transaction.create(adminRef, {
        uid: user.uid,
        email: normalizeEmail(user.email),
        role: "admin",
        active: false,
        sessionVersion: 0,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
        provisionedBy: "system:bootstrap",
      });
      transaction.create(auditRef, {
        entityType: "admin",
        entityId: user.uid,
        action: "admin.provisioned",
        actorUid: "system:bootstrap",
        occurredAt: FieldValue.serverTimestamp(),
        requestId,
        reason: "Owner-approved initial two-administrator bootstrap; account remains inactive pending activation approval.",
        schemaVersion: 1,
      });
    }
  });

  console.log("Provisioned exactly two inactive administrator allowlist records with audit events.");
  console.log("No passwords were created, stored or printed. Activation remains a separate owner-approved step.");
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : "Unexpected provisioning failure.";
  console.error(message);
  process.exitCode = 1;
});
