import { assertDemoEmulatorEnvironment } from "./emulator-env";

assertDemoEmulatorEnvironment({
  projectId: process.env.FIREBASE_PROJECT_ID ?? process.env.GCLOUD_PROJECT,
  authHost: process.env.FIREBASE_AUTH_EMULATOR_HOST,
  firestoreHost: process.env.FIRESTORE_EMULATOR_HOST,
});
