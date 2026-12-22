import { describe, expect, it } from "vitest";
import { assertDemoEmulatorEnvironment } from "./emulator-env";

describe("Firebase emulator environment guard", () => {
  it("accepts only a demo project with both emulator hosts", () => {
    expect(() => assertDemoEmulatorEnvironment({
      projectId: "demo-time-to-time",
      authHost: "127.0.0.1:9099",
      firestoreHost: "127.0.0.1:8080",
    })).not.toThrow();
  });

  it.each([
    [{ projectId: "time-to-time-stencil-maker", authHost: "127.0.0.1:9099", firestoreHost: "127.0.0.1:8080" }],
    [{ projectId: "demo-time-to-time", authHost: "127.0.0.1:9099" }],
    [{ projectId: "demo-time-to-time", firestoreHost: "127.0.0.1:8080" }],
    [{}],
  ])("rejects unsafe or incomplete emulator settings", (env) => {
    expect(() => assertDemoEmulatorEnvironment(env)).toThrow();
  });
});
