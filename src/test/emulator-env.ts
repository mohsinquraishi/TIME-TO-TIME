export type EmulatorEnvironment = Readonly<{
  projectId?: string;
  authHost?: string;
  firestoreHost?: string;
}>;

export function assertDemoEmulatorEnvironment(env: EmulatorEnvironment): void {
  const projectId = env.projectId ?? "";
  const hasAuth = Boolean(env.authHost);
  const hasFirestore = Boolean(env.firestoreHost);
  if (!projectId.startsWith("demo-") || !hasAuth || !hasFirestore) {
    throw new Error("Emulator tests require a demo-* project ID and both Auth/Firestore emulator hosts.");
  }
}
