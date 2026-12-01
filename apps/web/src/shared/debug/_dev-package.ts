import pkg from "@root/package.json" with { type: "json" };

/**
 * Application `package.json`, readable only in development.
 *
 * This module is the single place in the app that imports `package.json`: its consumers load it
 * through `if (import.meta.env.DEV)` guarded dynamic imports, so the bundler drops the branch and
 * this module in production instead of inlining the manifest into the bundle.
 */
export const DEBUG_PACKAGE = pkg;
