import "server-only";

import { applicationDefault, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getServerEnv } from "@/lib/env";

const env = getServerEnv();
const existing = getApps().find((app) => app.name === "[DEFAULT]");
const app = existing ?? initializeApp({
  projectId: env.FIREBASE_PROJECT_ID,
  ...(env.usingEmulators ? {} : { credential: applicationDefault() }),
});

export const adminAuth = getAuth(app);
export const adminDb = getFirestore(app);
