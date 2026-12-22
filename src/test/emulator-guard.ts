const projectId = process.env.FIREBASE_PROJECT_ID ?? process.env.GCLOUD_PROJECT;
if (!projectId?.startsWith("demo-") || !process.env.FIREBASE_AUTH_EMULATOR_HOST
  || !process.env.FIRESTORE_EMULATOR_HOST) {
  throw new Error("Auth/Firestore tests require a demo-* project and both emulator hosts. Refusing real Firebase access.");
}
process.env.FIREBASE_PROJECT_ID = projectId;
process.env.APP_ORIGIN ??= "http://localhost:3000";
process.env.FIREBASE_SESSION_MAX_AGE_SECONDS ??= "43200";
process.env.NEXT_PUBLIC_FIREBASE_API_KEY ??= "demo-key";
process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ??= "demo-time-to-time.firebaseapp.com";
process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ??= projectId;
process.env.NEXT_PUBLIC_FIREBASE_APP_ID ??= "demo-app";
process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS = "true";

export {};
