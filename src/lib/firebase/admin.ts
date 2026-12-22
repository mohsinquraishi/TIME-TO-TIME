import "server-only";

import { applicationDefault, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

function getAdminApp() {
  const projectId = process.env.FIREBASE_PROJECT_ID ?? process.env.GCLOUD_PROJECT;
  if (!projectId) throw new Error("FIREBASE_PROJECT_ID must be configured before using Firebase Admin.");

  const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;
  const firestoreHost = process.env.FIRESTORE_EMULATOR_HOST;
  const hasAuthEmulator = Boolean(authHost);
  const hasFirestoreEmulator = Boolean(firestoreHost);
  if (hasAuthEmulator !== hasFirestoreEmulator) {
    throw new Error("Configure both Auth and Firestore emulator hosts together; refusing mixed environments.");
  }
  const usingEmulators = hasAuthEmulator && hasFirestoreEmulator;
  if (usingEmulators && !projectId.startsWith("demo-")) {
    throw new Error("Firebase emulators require a demo-* project ID.");
  }
  if (!usingEmulators && projectId.startsWith("demo-")) {
    throw new Error("A demo-* project must never connect without both Firebase emulator hosts.");
  }

  return getApps()[0] ?? initializeApp({
    projectId,
    ...(usingEmulators ? {} : { credential: applicationDefault() }),
  });
}

export function getAdminAuth() {
  return getAuth(getAdminApp());
}

export function getAdminDb() {
  return getFirestore(getAdminApp());
}
