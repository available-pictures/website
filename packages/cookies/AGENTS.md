# Cookies package guidance for agents

This file applies to `packages/cookies/`. It supplements the [repository guidance](../../AGENTS.md) and the [code style](../../CODESTYLE.md).

## Purpose and public API

This package provides the browser cookie facade used by the web app.

- Import it from `@packages/cookies/frontend`.
- Treat `frontend.ts` as the public entry point; `_debug.ts` and `_logger.ts` are internal.

## Invariants

- Preserve the `js-cookie` API exposed through `Cookies`.
- Numeric `expires` values represent seconds and are converted to the days expected by `js-cookie`.
- Keep development instrumentation behind `import.meta.env.DEV` with a dynamic import so debug code is excluded from production bundles.
- Do not add production logging of cookie values or other sensitive data.
- Keep browser-only cookie access out of server-rendered code.

## Validation

Run `npm run test -- packages/cookies`, then the root `npm run lint` and `npm run format` checks. Use `npm run build` when changing the frontend entry point or production bundling behavior.
