# Layouts package guidance for agents

This file applies to `packages/layouts/`. It supplements the [repository guidance](../../AGENTS.md) and the [code style](../../CODESTYLE.md).

## Purpose and public API

This package provides reusable Astro layouts for application pages, including the error-page components.

- Import error components from `@packages/layouts/error`.
- Import error-page styles from `@packages/layouts/error/styles.css`.
- Keep exports in the slice's `index.ts` barrel.

## Invariants

- Preserve the Astro slot API and the existing server-rendered output.
- Keep error-page status handling in the consuming app; the layout is presentation-only.
- Preserve accessible structure and responsive styling.
- Keep interactive behavior browser-safe and avoid requiring client hydration for static layout content.
