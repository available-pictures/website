# Anchor package guidance for agents

This file applies to `packages/anchor/`. It supplements the [repository guidance](../../AGENTS.md) and the [code style](../../CODESTYLE.md).

## Purpose and public API

This package provides an Astro component for same-page anchor navigation.

- Import the component from `@packages/anchor`.
- Import its styles from `@packages/anchor/styles.css`.

## Invariants

- Preserve same-page hash updates, scrolling, and temporary target highlighting.
- Keep DOM access inside the client script and guard browser-only APIs.
- Preserve the default highlight class and timeout behavior unless the public props change.
- Keep the component usable in server-rendered Astro output.

## Validation

The package currently has no dedicated test files. Run the root `npm run test`, `npm run lint`, and `npm run format` checks, and use `npm run build` to verify integration with the web app. Add focused tests when changing navigation behavior.
