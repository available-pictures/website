# Events package guidance for agents

This file applies to `packages/events/`. It supplements the [repository guidance](../../AGENTS.md) and the [code style](../../CODESTYLE.md).

## Purpose and public API

This package provides namespaced event-name generation.

- Import `Events` from `@packages/events`.
- Keep `events.class.ts` as the implementation behind the package's `index.ts` barrel.

## Invariants

- Preserve the default `:` separator.
- Preserve the behavior that combines the instance name and supplied names while omitting empty values.
- Keep generated event names deterministic and consistent across server and client code.
- Do not add event dispatching behavior unless the package's public purpose changes.

## Validation

Run `npm run test -- packages/events`, then the root `npm run lint` and `npm run format` checks. Use `npm run build` when changing the public export.
