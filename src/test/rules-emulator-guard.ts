const projectId = process.env.FIREBASE_PROJECT_ID ?? process.env.GCLOUD_PROJECT;
if (!projectId?.startsWith("demo-") || !process.env.FIRESTORE_EMULATOR_HOST) {
  throw new Error("Firestore Rules tests require a demo-* project and Firestore emulator host. Refusing real Firebase access.");
}

export {};
