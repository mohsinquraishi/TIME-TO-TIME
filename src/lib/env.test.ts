import { describe, expect, it } from "vitest";
import { parseServerEnv } from "./env";

const emulatorEnv = {
  NODE_ENV: "test",
  FIREBASE_PROJECT_ID: "demo-time-to-time",
  APP_ORIGIN: "http://localhost:3000",
  FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9099",
  FIRESTORE_EMULATOR_HOST: "127.0.0.1:8080",
};

describe("server environment validation", () => {
  it("accepts a matching demo project with both emulators", () => {
    expect(parseServerEnv(emulatorEnv).usingEmulators).toBe(true);
  });

  it("rejects partial emulator configuration and non-demo emulator projects", () => {
    expect(() => parseServerEnv({ ...emulatorEnv, FIRESTORE_EMULATOR_HOST: undefined })).toThrow();
    expect(() => parseServerEnv({ ...emulatorEnv, FIREBASE_PROJECT_ID: "time-to-time-stencil-maker" })).toThrow();
  });

  it("rejects insecure production origin and mismatched public project IDs", () => {
    expect(() => parseServerEnv({ ...emulatorEnv, NODE_ENV: "production", APP_ORIGIN: "http://localhost:3000" })).toThrow();
    expect(() => parseServerEnv({ ...emulatorEnv, NEXT_PUBLIC_FIREBASE_PROJECT_ID: "another-project" })).toThrow();
  });

  it("requires explicit opt-in for non-emulator development access", () => {
    const nonEmulator = {
      NODE_ENV: "development",
      FIREBASE_PROJECT_ID: "time-to-time-stencil-maker",
      APP_ORIGIN: "http://localhost:3000",
    };
    expect(() => parseServerEnv(nonEmulator)).toThrow();
    expect(parseServerEnv({ ...nonEmulator, FIREBASE_ALLOW_NON_EMULATOR_DEV: "true" }).usingEmulators).toBe(false);
  });



  it("rejects remote or protocol-qualified emulator hosts", () => {
    expect(() => parseServerEnv({ ...emulatorEnv, FIRESTORE_EMULATOR_HOST: "https://127.0.0.1:8080" })).toThrow();
    expect(() => parseServerEnv({ ...emulatorEnv, FIRESTORE_EMULATOR_HOST: "firestore.example.test:8080" })).toThrow();
  });

  it("rejects demo project IDs and client emulator flags in production", () => {
    expect(() => parseServerEnv({
      ...emulatorEnv,
      NODE_ENV: "production",
      APP_ORIGIN: "https://admin.example.test",
      FIREBASE_AUTH_EMULATOR_HOST: undefined,
      FIRESTORE_EMULATOR_HOST: undefined,
    })).toThrow();
    expect(() => parseServerEnv({
      NODE_ENV: "production",
      FIREBASE_PROJECT_ID: "time-to-time-stencil-maker",
      APP_ORIGIN: "https://admin.example.test",
      NEXT_PUBLIC_USE_FIREBASE_EMULATORS: "true",
    })).toThrow();
  });

  it("rejects origins containing paths or trailing slashes", () => {
    expect(() => parseServerEnv({ ...emulatorEnv, APP_ORIGIN: "http://localhost:3000/admin" })).toThrow();
    expect(() => parseServerEnv({ ...emulatorEnv, APP_ORIGIN: "http://localhost:3000/" })).toThrow();
  });
});
