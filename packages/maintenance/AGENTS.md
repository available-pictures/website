# Maintenance package guidance for agents

This file applies to `packages/maintenance/`. It supplements the [repository guidance](../../AGENTS.md) and the [code style](../../CODESTYLE.md).

## Purpose and public API

This package provides maintenance state and an Astro middleware factory.

- Import `Maintenance`, `createMiddleware`, and related public API from `@packages/maintenance`.
- Keep `index.ts` as the package's public barrel.

## Invariants

- Preserve the maintenance state singleton and its boolean get/set contract.
- Active maintenance must rewrite requests to the configured maintenance page and return HTTP `503`.
- Preserve the `Retry-After` response header.
- Preserve support for the `x-maintenance-mode: true` request header.
- Do not rewrite the maintenance page itself.
- Preserve middleware ordering when integrating this package into the app's request sequence.

## Validation

Run `npm run test -- packages/maintenance`, then the root `npm run lint` and `npm run format` checks. Use `npm run typecheck` and `npm run build` when changing the Astro middleware integration.
