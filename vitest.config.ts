import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const resolvePath = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  // The repo tsconfig chain extends `astro/tsconfigs/strict`, which sets `jsx: "preserve"` for the
  // Astro compiler. Vite honours that when transforming, so the automatic runtime has to be
  // requested explicitly for the React sources under test. Vite 8 transforms through oxc, not
  // esbuild, so this is the `oxc` option rather than `esbuild`.
  oxc: {
    jsx: {
      runtime: "automatic",
      development: false,
      throwIfNamespace: true,
      pure: true,
      importSource: "react",
      refresh: false,
    },
  },
  resolve: {
    // Mirrors the `@packages/*` paths from `packages/tsconfig.json`, so package sources can be
    // imported by their public alias exactly like they are at runtime.
    alias: [
      { find: /^@packages\/([^/]+)\/(.*)$/, replacement: resolvePath("./packages/$1/src/$2") },
      { find: /^@packages\/([^/]+)$/, replacement: resolvePath("./packages/$1/src/index.ts") },
      // Virtual module that only exists inside Astro; `defineMiddleware` is an identity function
      // at runtime, so a stub is enough to unit-test the middleware itself.
      { find: /^astro:middleware$/, replacement: resolvePath("./test/astro-middleware.ts") },
    ],
  },
});
