import { fileURLToPath } from "node:url";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

const loadedEnv = loadEnv("development", process.cwd(), "");
for (const [key, value] of Object.entries(loadedEnv)) {
  if (process.env[key] === undefined) process.env[key] = value;
}

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "server-only": fileURLToPath(new URL("./src/test/server-only.ts", import.meta.url)),
    },
    conditions: ["module", "node", "development", "react-server"],
  },
  test: {
    environment: "node",
    include: [
      "src/lib/firebase/firestore.rules.test.ts",
      "src/lib/auth/admin-session.integration.test.ts",
      "src/lib/platform/platform.integration.test.ts",
      "src/features/public-enquiries/public-enquiry.integration.test.ts",
      "src/lib/operations/operations.integration.test.ts",
    ],
    setupFiles: ["src/test/emulator-guard.ts"],
    testTimeout: 30_000,
    hookTimeout: 30_000,
    sequence: { concurrent: false },
  },
});
