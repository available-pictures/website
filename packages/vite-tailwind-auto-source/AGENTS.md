# Vite Tailwind auto-source package guidance for agents

This file applies to `packages/vite-tailwind-auto-source/`. It supplements the [repository guidance](../../AGENTS.md) and the [code style](../../CODESTYLE.md).

## Purpose and public API

This package provides a Vite plugin that discovers Tailwind source files and updates target CSS.

- Use the package's default export from `@packages/vite-tailwind-auto-source`.
- Treat the other modules as internal implementation details unless the public API is deliberately expanded.

## Invariants

- Preserve the Vite plugin lifecycle and configuration resolution.
- Resolve project imports through Vite's resolver where available and normalize paths consistently across platforms.
- Keep collected sources deterministic and sorted.
- Preserve validation of target CSS and entry files.
- Treat target CSS as mutable build input. In production-only mode, save the original content and restore it after the build.
- Do not leave temporary `@source` directives or other generated CSS changes in the working tree.
- Keep Node-only filesystem and path APIs out of browser bundles.

## Validation

Run `npm run test -- packages/vite-tailwind-auto-source`, then the root `npm run lint` and `npm run format` checks. Run `npm run build` and inspect the diff afterward to confirm that all target CSS files were restored.
