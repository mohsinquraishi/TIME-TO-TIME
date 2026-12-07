import { afterEach, describe, expect, it } from "vitest";
import { getServerEnv } from "./env";

const originalEnv = { ...process.env };
afterEach(() => { process.env = { ...originalEnv }; });

describe("server environment validation", () => {
  it("accepts required project and application origin", () => {
    process.env.FIREBASE_PROJECT_ID = "time-to-time-stencil-maker";
    process.env.APP_ORIGIN = "http://localhost:3000";
    delete process.env.FIREBASE_SESSION_COOKIE_NAME;
    delete process.env.FIREBASE_SESSION_MAX_AGE_SECONDS;
    expect(getServerEnv()).toMatchObject({
      FIREBASE_PROJECT_ID: "time-to-time-stencil-maker",
      FIREBASE_SESSION_COOKIE_NAME: "__Host-tt_session",
      FIREBASE_SESSION_MAX_AGE_SECONDS: 43_200,
    });
  });
  it("rejects an invalid application origin", () => {
    process.env.FIREBASE_PROJECT_ID = "time-to-time-stencil-maker";
    process.env.APP_ORIGIN = "not-a-url";
    expect(() => getServerEnv()).toThrow();
  });
});
