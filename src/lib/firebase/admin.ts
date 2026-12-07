import "server-only";

import { applicationDefault, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

const projectId = process.env.FIREBASE_PROJECT_ID;
if (!projectId) throw new Error("FIREBASE_PROJECT_ID must be configured before using Firebase Admin.");

const usingEmulators = Boolean(process.env.FIRESTORE_EMULATOR_HOST || process.env.FIREBASE_AUTH_EMULATOR_HOST);
const app = getApps()[0] ?? initializeApp({
  projectId,
  ...(usingEmulators ? {} : { credential: applicationDefault() }),
});
export const adminAuth = getAuth(app);
export const adminDb = getFirestore(app);
