# Theme package guidance for agents

This file applies to `packages/theme/`. It supplements the [repository guidance](../../AGENTS.md) and the [code style](../../CODESTYLE.md).

## Purpose and public API

This package defines supported themes and manages theme state, events, and browser application.

- Import constants, `ThemeFactory`, and `ThemeChangedEvent` from `@packages/theme`.
- Import the Astro-side theme singleton from `@packages/theme/astro`.
- Treat `_debug.ts`, `_logger.ts`, and `theme.d.ts` as supporting internals.

## Invariants

- Preserve the supported values `system`, `light`, and `dark`.
- Server rendering cannot know the operating-system preference, so the resolved `system` theme must fall back to `light` on the server.
- Client mutation must remain client-only, and `ThemeFactory.set` must reject server calls.
- Subscribe and unsubscribe from system preference changes symmetrically.
- Preserve the `ThemeChangedEvent` name and detail shape.
- Keep debug imports guarded so development instrumentation is excluded from production bundles.

## Validation

Run `npm run test -- packages/theme`, then the root `npm run lint` and `npm run format` checks. Use `npm run typecheck` and `npm run build` when changing theme constants, public exports, or browser integration.
