import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const SOURCE_EXTENSIONS = [".ts", ".tsx", ".mts", ".cts", ".js", ".jsx", ".mjs", ".cjs"];

function collectSourceFiles(directory) {
  const files = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(fullPath));
    } else if (entry.isFile() && SOURCE_EXTENSIONS.includes(extname(entry.name))) {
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

function resolveSourceModule(sourceRoot, importer, specifier) {
  let base;
  if (specifier.startsWith("@/")) {
    base = resolve(sourceRoot, specifier.slice(2));
  } else if (specifier.startsWith(".")) {
    base = resolve(dirname(importer), specifier);
  } else {
    return null;
  }

  const candidates = [base];
  for (const extension of SOURCE_EXTENSIONS) candidates.push(base + extension);
  for (const extension of SOURCE_EXTENSIONS) candidates.push(join(base, "index" + extension));

  return candidates.find((candidate) => existsSync(candidate) && statSync(candidate).isFile()) ?? null;
}

function isWithin(parent, candidate) {
  const pathFromParent = relative(parent, candidate);
  return pathFromParent === "" || (!pathFromParent.startsWith("..") && !pathFromParent.startsWith(sep));
}

function isMarkedServerOnly(source) {
  return /^\\s*import\\s+["']server-only["']\\s*;?/m.test(source);
}

function hasUseClientDirective(source) {
  const withoutLeadingComments = source.replace(
    /^(?:(?:\s+)|(?:\/\/[^\n]*\n)|(?:\/\*[\s\S]*?\*\/))*/,
    "",
  );
  return /^["']use client["']\s*;?/.test(withoutLeadingComments);
}

export function findServerBoundaryViolations(sourceRoot = resolve(process.cwd(), "src")) {
  const serverRoot = resolve(sourceRoot, "server");
  if (!existsSync(sourceRoot) || !existsSync(serverRoot)) return [];

  const violations = new Set();
  const allFiles = collectSourceFiles(sourceRoot);

  for (const clientFile of allFiles) {
    const clientSource = readFileSync(clientFile, "utf8");
    if (!hasUseClientDirective(clientSource)) continue;

    const visited = new Set();
    const pending = [clientFile];

    while (pending.length > 0) {
      const currentFile = pending.pop();
      if (!currentFile || visited.has(currentFile)) continue;
      visited.add(currentFile);

      const currentSource = readFileSync(currentFile, "utf8");
      for (const specifier of importSpecifiers(currentSource)) {
        const resolved = resolveSourceModule(sourceRoot, currentFile, specifier);
        const unresolvedAliasTarget = specifier.startsWith("@/")
          ? resolve(sourceRoot, specifier.slice(2))
          : specifier.startsWith(".")
            ? resolve(dirname(currentFile), specifier)
            : null;
        const target = resolved ?? unresolvedAliasTarget;

        if (target && (isWithin(serverRoot, target)
          || (existsSync(target) && isMarkedServerOnly(readFileSync(target, "utf8"))))) {
          violations.add(
            `${relative(sourceRoot, clientFile)} reaches server-only module "${specifier}" from ${relative(sourceRoot, currentFile)}`,
          );
          continue;
        }

        if (resolved && isWithin(sourceRoot, resolved)) pending.push(resolved);
      }
    }
  }

  return [...violations].sort();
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
