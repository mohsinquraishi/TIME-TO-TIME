"use client";

import { getApp, getApps, initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";

let authInstance: Auth | undefined;
let emulatorConnected = false;

export function getClientAuth(): Auth {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID;
  if (!apiKey || !authDomain || !projectId || projectId === "replace-with-approved-project-id" || !appId) {
    throw new Error("Firebase web configuration is incomplete.");
  }
  const config = { apiKey, authDomain, projectId, appId };

  const app = getApps().length > 0 ? getApp() : initializeApp(config);
  if (app.options.projectId !== config.projectId) {
    throw new Error("Existing Firebase client app targets a different project.");
  }
  authInstance ??= getAuth(app);

  if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === "true") {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Firebase emulators cannot be enabled in production.");
    }
    if (!emulatorConnected) {
      connectAuthEmulator(authInstance, "http://127.0.0.1:9099", { disableWarnings: true });
      emulatorConnected = true;
    }
  }

  return authInstance;
}
