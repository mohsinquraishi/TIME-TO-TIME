const isDemoProject = process.env.FIREBASE_PROJECT_ID?.startsWith("demo-") === true;
const hasBothEmulators = Boolean(process.env.FIRESTORE_EMULATOR_HOST && process.env.FIREBASE_AUTH_EMULATOR_HOST);

if (!isDemoProject || !hasBothEmulators) {
  throw new Error(
    "Emulator integration tests require a demo-* FIREBASE_PROJECT_ID and both Auth/Firestore emulator hosts. Refusing to run against a real Firebase project.",
  );
}
