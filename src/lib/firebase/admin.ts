import "server-only";

import { applicationDefault, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getServerEnv } from "@/lib/env";

let firebaseApp: App | undefined;

function getFirebaseApp(): App {
  if (firebaseApp) return firebaseApp;
  const env = getServerEnv();
  const existing = getApps().find((app) => app.name === "[DEFAULT]");
  if (existing && existing.options.projectId !== env.FIREBASE_PROJECT_ID) {
    throw new Error("Existing Firebase Admin app targets a different project.");
  }
  firebaseApp = existing ?? initializeApp({
    projectId: env.FIREBASE_PROJECT_ID,
    ...(env.usingEmulators ? {} : { credential: applicationDefault() }),
  });
  return firebaseApp;
}

export function getAdminAuth() {
  return getAuth(getFirebaseApp());
}

export function getAdminDb() {
  return getFirestore(getFirebaseApp());
}
