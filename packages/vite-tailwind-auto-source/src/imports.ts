import fs from "node:fs";
import path from "node:path";

import { isDeclarationFile, walk } from "./filesystem";

import type {
  ImportRef,
  LocalResolver,
  TailwindAutoSourceOptions,
  TailwindAutoSourceTarget,
} from "./types";

/**
 * Extracts static ES module and CommonJS import specifiers from source code.
 */
export function extractImports(code: string): string[] {
  const result = new Set<string>();
  // The clause between `import`/`export` and `from` may not contain a quote or a semicolon, so the
  // pattern cannot run past the end of the statement. Without that bound it would happily span
  // newlines to reach a later `from`, swallowing every side-effect import in between.
  const from = /\b(?:import|export)\s+(?:[^;"']*?\s+from\s+)?["']([^"']+)["']/g;

  for (const match of code.matchAll(from)) {
    result.add(match[1]);
  }

  const dynamic = /\b(?:import|require)\(\s*["']([^"']+)["']\s*\)/g;
  for (const match of code.matchAll(dynamic)) {
    result.add(match[1]);
  }

  return [...result];
}

/**
 * Finds a package root by walking upward through node_modules directories.
 */
export function packageRootFromNodeModules(packageName: string, importer: string): string | null {
  let current = path.dirname(importer);

  while (true) {
    const root = path.join(current, "node_modules", ...packageName.split("/"));

    if (fs.existsSync(path.join(root, "package.json"))) {
      return root;
    }

    const parent = path.dirname(current);
    if (parent === current) {
      return null;
    }

    current = parent;
  }
}

/**
 * Finds a package root by walking upward from an arbitrary directory.
 */
export function findImportPackageRoot(startDir: string, packageName: string): string | null {
  let current = startDir;

  while (true) {
    const candidate = path.join(current, "node_modules", ...packageName.split("/"));

    if (fs.existsSync(path.join(candidate, "package.json"))) {
      return candidate;
    }

    const parent = path.dirname(current);
    if (parent === current) {
      return null;
    }

    current = parent;
  }
}

/**
 * Maps a package import to the generated component file configured for its target package.
 */
export function packagePathForImport(
  source: string,
  importer: string,
  packages: Record<string, string[]>,
  options: TailwindAutoSourceOptions,
): string | null {
  for (const [importPackage, targetPackages] of Object.entries(packages)) {
    const prefix = `${importPackage}/`;

    if (!source.startsWith(prefix)) {
      continue;
    }

    const componentPath = source.slice(prefix.length);

    if (!componentPath || componentPath.includes("/")) {
      return null;
    }

    for (const targetPackage of targetPackages) {
      const targetRoot = packageRootFromNodeModules(targetPackage, importer);

      if (!targetRoot) {
        continue;
      }

      const candidate = path.resolve(
        targetRoot,
        options.targetDir ?? "dist/components",
        `${componentPath}${options.targetExtension ?? ".mjs"}`,
      );

      if (fs.existsSync(candidate)) {
        return candidate;
      }
    }

    return null;
  }

  return null;
}

/**
 * Collects imports from every source file in the project.
 */
export function collectProjectImports(
  root: string,
  options: Required<TailwindAutoSourceOptions>,
): ImportRef[] {
  const files: string[] = [];
  walk(root, options, files);

  const refs: ImportRef[] = [];

  for (const file of files) {
    if (isDeclarationFile(file)) {
      continue;
    }

    let code: string;
    try {
      code = fs.readFileSync(file, "utf8");
    } catch {
      continue;
    }

    for (const source of extractImports(code)) {
      refs.push({ source, importer: file });
    }
  }

  return refs;
}

/**
 * Collects generated component files referenced by project-wide imports.
 */
export function collectForTarget(
  imports: ImportRef[],
  target: TailwindAutoSourceTarget,
  options: Required<TailwindAutoSourceOptions>,
): Set<string> {
  const result = new Set<string>();
  const prefixes = Object.keys(target.packages);

  if (!prefixes.length) {
    return result;
  }

  for (const { source, importer } of imports) {
    if (!prefixes.some((pkg) => source.startsWith(`${pkg}/`))) {
      continue;
    }

    const resolved = packagePathForImport(source, importer, target.packages, options);

    if (resolved) {
      result.add(path.resolve(resolved));
    }
  }

  return result;
}

/**
 * Recursively follows local imports from an entry file and collects mapped package sources.
 */
export async function collectFromEntry(
  entryFile: string,
  target: TailwindAutoSourceTarget,
  options: Required<TailwindAutoSourceOptions>,
  resolveLocal: LocalResolver,
  log: (...args: unknown[]) => void,
): Promise<Set<string>> {
  const sources = new Set<string>();
  const visited = new Set<string>();
  const prefixes = Object.keys(target.packages);

  const visit = async (file: string): Promise<void> => {
    const abs = path.resolve(file);

    if (visited.has(abs)) {
      return;
    }

    visited.add(abs);

    if (isDeclarationFile(abs) || !fs.existsSync(abs)) {
      return;
    }

    let code: string;
    try {
      code = fs.readFileSync(abs, "utf8");
    } catch {
      return;
    }

    for (const source of extractImports(code)) {
      const mapped = prefixes.some((pkg) => source.startsWith(`${pkg}/`));

      if (mapped) {
        const resolved = packagePathForImport(source, abs, target.packages, options);

        if (resolved) {
          const absResolved = path.resolve(resolved);
          sources.add(absResolved);
          log("IMPORT:", abs, "=>", source);
          log("SOURCE:", absResolved);
        } else {
          log("IMPORT FOUND BUT TARGET NOT FOUND:", abs, "=>", source);
        }

        continue;
      }

      const local = await resolveLocal(source, abs);
      if (local) {
        await visit(local);
      }
    }
  };

  await visit(entryFile);
  return sources;
}
