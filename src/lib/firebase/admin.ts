import "server-only";

import { applicationDefault, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

const projectId = process.env.FIREBASE_PROJECT_ID;
if (!projectId) throw new Error("FIREBASE_PROJECT_ID must be configured before using Firebase Admin.");

const hasFirestoreEmulator = Boolean(process.env.FIRESTORE_EMULATOR_HOST);
const hasAuthEmulator = Boolean(process.env.FIREBASE_AUTH_EMULATOR_HOST);
if (hasFirestoreEmulator !== hasAuthEmulator) {
  throw new Error("Configure both Firebase Auth and Firestore emulator hosts together; do not mix emulator and production services.");
}
const usingEmulators = hasFirestoreEmulator && hasAuthEmulator;
const app = getApps()[0] ?? initializeApp({
  projectId,
  ...(usingEmulators ? {} : { credential: applicationDefault() }),
});
export const adminAuth = getAuth(app);
export const adminDb = getFirestore(app);
