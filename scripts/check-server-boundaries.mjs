import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const SOURCE_EXTENSIONS = new Set([".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx", ".mts", ".cts"]);

function collectSourceFiles(directory) {
  const files = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(fullPath));
    } else if (entry.isFile() && SOURCE_EXTENSIONS.has(extname(entry.name))) {
      files.push(fullPath);
    }
  }
  return files;
}

function importSpecifiers(source) {
  const found = new Set();
  const patterns = [
    /\bfrom\s*["']([^"']+)["']/g,
    /\bimport\s*["']([^"']+)["']/g,
    /\bimport\s*\(\s*["']([^"']+)["']\s*\)/g,
  ];
  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) found.add(match[1]);
  }
  return found;
}

export function findServerBoundaryViolations(sourceRoot = resolve(process.cwd(), "src")) {
  const serverRoot = resolve(sourceRoot, "server");
  if (!existsSync(sourceRoot) || !existsSync(serverRoot)) return [];

  const violations = [];
  for (const file of collectSourceFiles(sourceRoot)) {
    const source = readFileSync(file, "utf8");
    const isClientModule = /^\s*["']use client["']\s*;?/.test(source);
    if (!isClientModule) continue;

    for (const specifier of importSpecifiers(source)) {
      let target;
      if (specifier.startsWith("@/")) {
        target = resolve(sourceRoot, specifier.slice(2));
      } else if (specifier.startsWith(".")) {
        target = resolve(dirname(file), specifier);
      } else {
        continue;
      }

      const relativeTarget = relative(serverRoot, target);
      if (relativeTarget === "" || (!relativeTarget.startsWith("..") && !relativeTarget.startsWith(sep))) {
        violations.push(
          `${relative(sourceRoot, file)} imports server-only module "${specifier}"`,
        );
      }
    }
  }

  return violations;
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : "";
if (invokedPath === fileURLToPath(import.meta.url)) {
  const violations = findServerBoundaryViolations();
  if (violations.length > 0) {
    console.error("Server/client import boundary violations:");
    for (const violation of violations) console.error(`- ${violation}`);
    process.exitCode = 1;
  } else {
    console.log("Server/client import boundaries passed.");
  }
}
