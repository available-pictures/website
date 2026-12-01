import fs from "node:fs";
import path from "node:path";

/**
 * Normalizes Windows path separators to POSIX separators.
 */
export function normalize(value: string): string {
  return value.replaceAll("\\", "/");
}

/**
 * Removes query strings and hash fragments from a module identifier.
 */
export function stripQueryAndHash(id: string): string {
  const q = id.search(/[?#]/);
  return q === -1 ? id : id.slice(0, q);
}

/**
 * Escapes a string for safe use inside a regular expression.
 */
export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Checks whether a path points to a TypeScript declaration file.
 */
export function isDeclarationFile(file: string): boolean {
  return /\.d\.(ts|mts|cts)$/i.test(file);
}

/**
 * Recursively collects source files matching the configured include and exclude rules.
 */
export function walk(
  dir: string,
  options: { include?: RegExp; exclude?: RegExp },
  out: string[],
): void {
  if (!fs.existsSync(dir)) {
    return;
  }

  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    const normalized = normalize(full);

    if (options.exclude?.test(normalized)) {
      continue;
    }

    if (isDeclarationFile(entry.name)) {
      continue;
    }

    if (entry.isDirectory()) {
      walk(full, options, out);
      continue;
    }

    if (entry.isFile() && options.include?.test(entry.name)) {
      out.push(full);
    }
  }
}

/**
 * Converts an absolute source file into a path relative to a CSS file.
 */
export function relativeSourcePath(cssFile: string, sourceFile: string): string {
  let relative = normalize(path.relative(path.dirname(cssFile), sourceFile));
  if (!relative.startsWith(".")) {
    relative = `./${relative}`;
  }
  return relative;
}

/**
 * Converts an absolute or root-relative pattern into a path relative to a CSS file.
 */
export function relativePattern(cssFile: string, pattern: string, root: string): string {
  const abs = path.isAbsolute(pattern) ? pattern : path.resolve(root, pattern);
  let relative = normalize(path.relative(path.dirname(cssFile), abs));
  if (!relative.startsWith(".")) {
    relative = `./${relative}`;
  }
  return relative;
}
