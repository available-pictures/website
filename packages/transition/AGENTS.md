# Transition package guidance for agents

This file applies to `packages/transition/`. It supplements the [repository guidance](../../AGENTS.md) and the [code style](../../CODESTYLE.md).

## Purpose and public API

This package provides a reload animation reducer for Astro pages.

- Import the component from `@packages/transition/Reducer`.
- Import its default styles from `@packages/transition/reducer.default.css`.
- Keep `Reducer.ts` as the package's public entry point.

## Invariants

- Preserve the inline Astro script behavior and browser-only DOM access.
- Keep activation limited to reload navigation entries.
- Preserve the default `html` container and the default container and child CSS class names.
- Preserve the public prop behavior for selecting a container and overriding class names.
- Keep the inline script compatible with Astro's variable serialization rules.

## Validation

The package currently has no dedicated test files. Run the root `npm run test`, `npm run lint`, and `npm run format` checks, and use `npm run build` to verify integration with the web app. Add focused tests when changing behavior that can be covered without a browser.
