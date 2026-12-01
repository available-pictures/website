// Development-only: `_debug` pulls in `@packages/development` and `package.json`, so it is loaded
// through a dev-guarded dynamic import. The bundler drops the branch (and this module with it) in
// production. Awaited, so the real logger is attached before any consumer logs.
if (import.meta.env.DEV) {
  await import("./_debug");
}

export * from "./format-tinykeys-to-aria";
export * from "./event";
export * from "./shortcut";
