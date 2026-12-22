import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "server-only": fileURLToPath(new URL("./src/test/server-only-mock.ts", import.meta.url)),
    },
    conditions: ["module", "node", "development", "react-server"],
  },
  test: {
    environment: "node",
    include: ["src/lib/auth/admin-session.integration.test.ts", "src/lib/firebase/firestore.rules.test.ts"],
    setupFiles: ["src/test/emulator-guard.ts"],
    testTimeout: 30_000,
    hookTimeout: 30_000,
    sequence: { concurrent: false },
  },
});
