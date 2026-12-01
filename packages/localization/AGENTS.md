# Localization package guidance for agents

This file applies to `packages/localization/`. It supplements the [repository guidance](../../AGENTS.md) and the [code style](../../CODESTYLE.md).

## Purpose and public API

This package integrates i18next with shared, React, and server-side code.

- Import shared i18next utilities from `@packages/localization/shared`.
- Import React hooks and wrappers from `@packages/localization/frontend`.
- Import server-side initialization and resource helpers from `@packages/localization/backend`.
- Keep the environment-specific entry points separate to avoid pulling browser or server dependencies into the wrong bundle.

## Invariants

- Preserve deep fallback merging so missing translation fields fall back to the fallback language.
- Keep the frontend i18next instance isolated from global state.
- Preserve SSR resource loading through `withLocale` and `PropsWithLocale`.
- Follow the `<Name>Proto` convention for components wrapped by `withLocale`.
- Do not initialize i18next with app-specific resources inside this package; callers provide their own resources and namespaces.

## Validation

Run `npm run test -- packages/localization`, then the root `npm run lint` and `npm run format` checks. Use `npm run typecheck` and `npm run build` when changing shared, frontend, or backend entry points.
