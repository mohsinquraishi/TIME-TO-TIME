import { assertDemoEmulatorEnvironment } from "./emulator-env";

const projectId = process.env.FIREBASE_PROJECT_ID ?? process.env.GCLOUD_PROJECT;
const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;
const firestoreHost = process.env.FIRESTORE_EMULATOR_HOST;

assertDemoEmulatorEnvironment({
  ...(projectId ? { projectId } : {}),
  ...(authHost ? { authHost } : {}),
  ...(firestoreHost ? { firestoreHost } : {}),
});
