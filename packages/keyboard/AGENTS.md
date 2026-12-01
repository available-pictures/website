# Keyboard package guidance for agents

This file applies to `packages/keyboard/`. It supplements the [repository guidance](../../AGENTS.md) and the [code style](../../CODESTYLE.md).

## Purpose and public API

This package provides keyboard shortcut handling and accessibility helpers.

- Import shortcut utilities from `@packages/keyboard`.
- Import React keyboard rendering helpers from `@packages/keyboard/frontend`.
- Treat `_debug.ts`, `_logger.ts`, and `keyboard.d.ts` as supporting internals.

## Invariants

- Preserve tinykeys-to-ARIA conversion semantics, including `$mod` platform handling, modifier aliases, sequences, and key-name conversion.
- Keep DOM event dispatch client-only.
- React effects must subscribe and unsubscribe symmetrically.
- Keep listener tracking accurate when multiple shortcuts share a key.
- Do not change rendered keyboard output without checking the corresponding `aria-keyshortcuts` value.
- Keep debug imports guarded so development instrumentation is excluded from production bundles.

## Validation

Run `npm run test -- packages/keyboard`, then the root `npm run lint` and `npm run format` checks. Use `npm run build` when changing the frontend entry point or React integration.
