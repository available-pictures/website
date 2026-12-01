# UI package guidance for agents

This file applies to `packages/ui/`. It supplements the [repository guidance](../../AGENTS.md) and the [code style](../../CODESTYLE.md).

## Purpose and public API

This package contains shared Astro and React UI components used by the web app.

- Import components and types through their slice barrels, for example `@packages/ui/selector` or `@packages/ui/theme`.
- Keep each slice's public exports in its `index.ts`; consumers must not depend on internal implementation paths.
- Use the existing `@available-pictures/ui` primitives rather than duplicating their components.

## Invariants

- Preserve component props, accessible semantics, keyboard behavior, and existing interaction patterns.
- Keep server-rendered Astro output safe; access browser APIs only in client-side code.
- Hydrate only the smallest component region that needs interactivity.
- Keep React peer dependency compatibility and ensure Astro and React consumers continue to work.

## Validation

Run `npm run test -- packages/ui`, then the root `npm run lint` and `npm run format` checks. Run `npm run typecheck`, `npm run steiger`, and `npm run build` for public API or app-integration changes.
