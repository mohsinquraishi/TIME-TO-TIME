import "server-only";

import { z } from "zod";

const serverEnvSchema = z.object({
  FIREBASE_PROJECT_ID: z.string().trim().min(1).refine((value) => value !== "replace-with-approved-project-id"),
  APP_ORIGIN: z.string().url(),
  FIREBASE_SESSION_MAX_AGE_SECONDS: z.coerce.number().int().min(300).max(1_209_600).default(43_200),
});

export type ServerEnv = Readonly<{
  FIREBASE_PROJECT_ID: string;
  APP_ORIGIN: string;
  FIREBASE_SESSION_MAX_AGE_SECONDS: number;
  usingEmulators: boolean;
}>;

export function parseServerEnv(source: Record<string, string | undefined> = process.env): ServerEnv {
  const parsed = serverEnvSchema.safeParse(source);
  if (!parsed.success) {
    throw new Error("Required server environment configuration is invalid.");
  }

  const origin = new URL(parsed.data.APP_ORIGIN);
  if (origin.origin !== parsed.data.APP_ORIGIN || origin.username || origin.password) {
    throw new Error("APP_ORIGIN must be an exact origin without credentials, path or trailing slash.");
  }

  const authEmulator = source.FIREBASE_AUTH_EMULATOR_HOST?.trim();
  const firestoreEmulator = source.FIRESTORE_EMULATOR_HOST?.trim();
  if (Boolean(authEmulator) !== Boolean(firestoreEmulator)) {
    throw new Error("Both Firebase Auth and Firestore emulator hosts must be configured together.");
  }

  const usingEmulators = Boolean(authEmulator && firestoreEmulator);
  if (usingEmulators) {
    for (const host of [authEmulator!, firestoreEmulator!]) {
      if (host.includes("://")) throw new Error("Firebase emulator host values must not include a protocol.");
      let parsedHost: URL;
      try {
        parsedHost = new URL(`http://${host}`);
      } catch {
        throw new Error("Firebase emulator host configuration is invalid.");
      }
      if (!["127.0.0.1", "localhost"].includes(parsedHost.hostname)
        || parsedHost.pathname !== "/" || parsedHost.search || parsedHost.hash) {
        throw new Error("Firebase emulators must use loopback hosts only.");
      }
    }
  }

  if (source.NODE_ENV === "production") {
    if (usingEmulators || parsed.data.FIREBASE_PROJECT_ID.startsWith("demo-")
      || source.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === "true" || origin.protocol !== "https:") {
      throw new Error("Production requires HTTPS and must not use Firebase emulators.");
    }
  } else if (usingEmulators) {
    if (!parsed.data.FIREBASE_PROJECT_ID.startsWith("demo-")) {
      throw new Error("Firebase emulators require a demo-* project ID.");
    }
  } else if (source.FIREBASE_ALLOW_NON_EMULATOR_DEV !== "true") {
    throw new Error("Non-emulator Firebase access in development requires explicit opt-in.");
  }

  const publicProjectId = source.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
  if (publicProjectId && publicProjectId !== parsed.data.FIREBASE_PROJECT_ID) {
    throw new Error("Public and server Firebase project IDs must match.");
  }

  return Object.freeze({
    ...parsed.data,
    APP_ORIGIN: origin.origin,
    usingEmulators,
  });
}

export function getServerEnv(): ServerEnv {
  return parseServerEnv();
}
