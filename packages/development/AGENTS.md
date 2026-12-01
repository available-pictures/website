# Development package guidance for agents

This file applies to `packages/development/`. It supplements the [repository guidance](../../AGENTS.md) and the [code style](../../CODESTYLE.md).

## Purpose and public API

This package provides shared development logging infrastructure.

- Import shared logger contracts and slots from `@packages/development`.
- Import browser-safe logger creation from `@packages/development/frontend`.
- Import the Vite logger adapter from `@packages/development/backend`.
- Treat `_logger.ts` and other underscore-prefixed modules as internal.

## Invariants

- Production behavior must remain a no-op unless a consumer explicitly enables it.
- Keep dev-only dynamic imports guarded by `import.meta.env.DEV` so package metadata and debug modules are excluded from production bundles.
- Preserve the mutable logger-slot indirection: consumers use the stable `logger`, while dev-only code installs the real logger with `setLogger`.
- Do not log secrets, cookies, tokens, or personal data.
- Preserve the package's `sideEffects: false` contract unless a deliberate change is required.

## Validation

Run `npm run test -- packages/development`, then the root `npm run lint` and `npm run format` checks. Use `npm run build` when changing import boundaries or production-tree-shaking behavior.
