// @vitest-environment node

import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { afterEach, describe, expect, it } from "vitest";

const checkerPath = resolve(process.cwd(), "scripts/check-server-boundaries.mjs");
const temporaryDirectories: string[] = [];

function createFixture(clientSource: string, helperSource?: string): string {
  const root = mkdtempSync(join(tmpdir(), "time-to-time-boundary-"));
  temporaryDirectories.push(root);
  mkdirSync(join(root, "src", "server"), { recursive: true });
  mkdirSync(join(root, "src", "components"), { recursive: true });
  mkdirSync(join(root, "src", "lib"), { recursive: true });
  writeFileSync(join(root, "src", "server", "secret.ts"), "export const secret = true;\n");
  if (helperSource) writeFileSync(join(root, "src", "lib", "helper.ts"), helperSource);
  writeFileSync(join(root, "src", "components", "client.tsx"), clientSource);
  return root;
}

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

describe("server/client import boundary", () => {
  it("rejects a client component importing a server module through the alias", () => {
    const root = createFixture('"use client";\nimport { secret } from "@/server/secret";\nvoid secret;\n');
    const result = spawnSync(process.execPath, [checkerPath], { cwd: root, encoding: "utf8" });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("reaches server-only module");
  });

  it("rejects a client component importing a server module through a relative path", () => {
    const root = createFixture('"use client";\nimport { secret } from "../server/secret";\nvoid secret;\n');
    const result = spawnSync(process.execPath, [checkerPath], { cwd: root, encoding: "utf8" });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("reaches server-only module");
  });

  it("rejects an indirect client-to-server dependency", () => {
    const root = createFixture(
      '"use client";\nimport { helper } from "@/lib/helper";\nvoid helper;\n',
      'export { secret as helper } from "../server/secret";\n',
    );
    const result = spawnSync(process.execPath, [checkerPath], { cwd: root, encoding: "utf8" });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("reaches server-only module");
  });


  it("rejects client imports of modules explicitly marked server-only", () => {
    const root = createFixture(
      '"use client";\\nimport { helper } from "@/lib/helper";\\nvoid helper;\\n',
      'import "server-only";\\nexport const helper = true;\\n',
    );
    const result = spawnSync(process.execPath, [checkerPath], { cwd: root, encoding: "utf8" });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("reaches server-only module");
  });

  it("allows server components to import server modules", () => {
    const root = createFixture('import { secret } from "../server/secret";\nvoid secret;\n');
    const result = spawnSync(process.execPath, [checkerPath], { cwd: root, encoding: "utf8" });

    expect(result.status).toBe(0);
    expect(result.stdout).toContain("boundaries passed");
  });
});
