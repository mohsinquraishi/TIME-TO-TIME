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
    include: ["src/**/*.test.ts"],
    exclude: ["node_modules", "src/**/*.integration.test.ts", "src/lib/firebase/firestore.rules.test.ts"],
    restoreMocks: true,
    clearMocks: true,
    sequence: { concurrent: false },
  },
});
