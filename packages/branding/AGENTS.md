# Branding package guidance for agents

This file applies to `packages/branding/`. It supplements the [repository guidance](../../AGENTS.md) and the [code style](../../CODESTYLE.md).

## Purpose and public API

This package contains reusable visual brand components.

- Import the interactive logo from `@packages/branding/logo`.

## Invariants

- The logo is a client-side React and WebGL component. Preserve its SSR-safe static first frame and keep server and client markup consistent.
- Keep visual changes responsive and compatible with light and dark themes.
- Do not access browser globals during server rendering.

## Validation

The package currently has no dedicated test files. Run the root `npm run test`, `npm run lint`, and `npm run format` checks, and use `npm run build` to verify integration with the web app. Add focused tests when changing behavior that can be covered without a browser.
