import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { conditions: ["react-server"] },
  test: {
    environment: "node",
    include: [
      "src/lib/firebase/firestore.rules.test.ts",
      "src/lib/security/firebase-emulator.integration.test.ts",
    ],
    setupFiles: ["src/test/emulator-guard.ts"],
    testTimeout: 30_000,
    hookTimeout: 30_000,
    sequence: { concurrent: false },
  },
});
