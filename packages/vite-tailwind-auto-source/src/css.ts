import fs from "node:fs";
import path from "node:path";

import { SOURCE_END, SOURCE_START } from "./constants";
import { escapeRegExp, normalize, relativePattern, relativeSourcePath } from "./filesystem";
import { findImportPackageRoot } from "./imports";

import type { TailwindAutoSourceTarget } from "./types";

/**
 * Builds the generated Tailwind @source block for a target CSS file.
 */
export function cssBlock(
  cssFile: string,
  sources: string[],
  notPatterns: string[],
  root: string,
): string {
  const lines: string[] = [SOURCE_START];

  for (const pattern of notPatterns) {
    const relative = relativePattern(cssFile, pattern, root);
    lines.push(`@source not "${relative.replaceAll('"', '\\"')}";`);
  }

  for (const source of sources) {
    const relative = relativeSourcePath(cssFile, source).replaceAll("\\", "/");
    lines.push(`@source "${relative.replaceAll('"', '\\"')}";`);
  }

  lines.push(SOURCE_END);
  return lines.join("\n");
}

/**
 * Generates absolute negative Tailwind source patterns from configured target packages.
 */
export function collectNotPatterns(
  targets: TailwindAutoSourceTarget[],
  extensions: string[],
  root: string,
): string[] {
  const result = new Set<string>();
  const ext = `{${extensions.join(",")}}`;

  for (const target of targets) {
    for (const targetPackages of Object.values(target.packages)) {
      for (const pkgName of targetPackages) {
        const pkgRoot =
          findImportPackageRoot(root, pkgName) ??
          path.join(root, "node_modules", ...pkgName.split("/"));

        const abs = path.join(pkgRoot, "**", `*.${ext}`);
        result.add(normalize(abs));
      }
    }
  }

  return [...result];
}

/**
 * Replaces or appends the generated Tailwind @source block in a CSS file.
 */
export function updateCss(
  cssFile: string,
  sources: string[],
  notPatterns: string[],
  root: string,
  log: (...args: unknown[]) => void,
): boolean {
  if (!fs.existsSync(cssFile)) {
    throw new Error(`[vite-tailwind-auto-source] CSS file does not exist: ${cssFile}`);
  }

  const original = fs.readFileSync(cssFile, "utf8");
  const block = cssBlock(cssFile, sources, notPatterns, root);
  const region = new RegExp(
    `${escapeRegExp(SOURCE_START)}[\\s\\S]*?${escapeRegExp(SOURCE_END)}`,
    "m",
  );

  const next = region.test(original) ? original.replace(region, block) : `${original}\n${block}`;

  if (next === original) {
    log("CSS UNCHANGED:", cssFile);
    return false;
  }

  fs.writeFileSync(cssFile, next, "utf8");
  log("CSS WRITTEN:", cssFile);

  if (notPatterns.length) {
    log(`Generated ${notPatterns.length} @source not entries`);
    for (const pattern of notPatterns) {
      log("  ", "not", relativePattern(cssFile, pattern, root));
    }
  }

  log(`Generated ${sources.length} @source entries`);
  for (const source of sources) {
    log("  ", relativeSourcePath(cssFile, source));
  }

  return true;
}
