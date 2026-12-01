import type { TailwindAutoSourceTarget } from "./types";

/**
 * Validates the public target configuration and narrows an unknown value to target objects.
 */
export function validateTargets(targets: unknown): asserts targets is TailwindAutoSourceTarget[] {
  if (!Array.isArray(targets) || targets.length === 0) {
    throw new Error(
      "[vite-tailwind-auto-source] tailwindAutoSource(...) expects a non-empty array of " +
        "{ src, packages } targets.",
    );
  }

  targets.forEach((target, index) => {
    if (!target || typeof target !== "object") {
      throw new Error(
        `[vite-tailwind-auto-source] targets[${index}] must be an object ` +
          `{ src, entry?, packages }. Received: ${JSON.stringify(target)}`,
      );
    }

    const { src, entry, packages } = target as Partial<TailwindAutoSourceTarget>;

    if (typeof src !== "string" || src.length === 0) {
      throw new Error(
        `[vite-tailwind-auto-source] targets[${index}].src must be a non-empty string.`,
      );
    }

    if (entry !== undefined && (typeof entry !== "string" || entry.length === 0)) {
      throw new Error(
        `[vite-tailwind-auto-source] targets[${index}].entry must be a non-empty string ` +
          `when provided.`,
      );
    }

    if (!packages || typeof packages !== "object" || Array.isArray(packages)) {
      throw new Error(
        `[vite-tailwind-auto-source] targets[${index}].packages must be a ` +
          `Record<string, string[]>.`,
      );
    }

    for (const [importPackage, targetPackages] of Object.entries(packages)) {
      if (!Array.isArray(targetPackages) || targetPackages.length === 0) {
        throw new Error(
          `[vite-tailwind-auto-source] targets[${index}].packages["${importPackage}"] ` +
            `must be a non-empty array of package names.`,
        );
      }

      for (const pkg of targetPackages) {
        if (typeof pkg !== "string" || pkg.length === 0) {
          throw new Error(
            `[vite-tailwind-auto-source] targets[${index}].packages` +
              `["${importPackage}"] contains a non-string package name.`,
          );
        }
      }
    }
  });
}
