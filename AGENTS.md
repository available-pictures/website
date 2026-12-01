# Repository guidance for agents

## Project overview

This repository is an npm-workspaces monorepo for an Astro 7 server-rendered React 19 website.

- `apps/web/` contains the website application.
- `packages/` contains shared workspace packages.
- `package.json` defines the npm workspaces and root commands.
- `turbo.json` dispatches workspace tasks such as build and typecheck.

Read the authoritative documentation before making changes:

- [README.md](README.md) for repository setup and commands.
- [CODESTYLE.md](CODESTYLE.md) for naming, file layout, imports, and detailed conventions.
- [apps/web/README.md](apps/web/README.md) for deployment and environment variables.
- [apps/web/config/README.md](apps/web/config/README.md) for runtime configuration.

## Requirements

Use Node.js `>=26.0.0` and npm `^12.0.0`. Read access to the `@available-pictures`
GitHub Packages scope is required for installation. Configure npm authentication outside
the repository; never commit package tokens.

Use the existing `package-lock.json` and prefer `npm ci` for a clean, reproducible install.
Do not introduce another package manager or regenerate the lockfile unless the task
requires a dependency change.

## Common commands

Run commands from the repository root:

| Command              | Purpose                                 |
| -------------------- | --------------------------------------- |
| `npm ci`             | Install locked workspace dependencies.  |
| `npm start`          | Start the development server.           |
| `npm run test`       | Run the Vitest suite once.              |
| `npm run test:watch` | Run Vitest in watch mode.               |
| `npm run build`      | Build the application and packages.     |
| `npm run preview`    | Preview the production build.           |
| `npm run lint`       | Run Oxlint.                             |
| `npm run lint:fix`   | Apply safe Oxlint fixes.                |
| `npm run format`     | Check formatting with Oxfmt.            |
| `npm run format:fix` | Format the codebase with Oxfmt.         |
| `npm run typecheck`  | Run workspace typechecks through Turbo. |
| `npm run steiger`    | Check Feature-Sliced Design boundaries. |

For one package with tests, run a focused command such as `npm run test -- packages/cookies`. Some packages currently have no dedicated test files; use the root suite for those packages.

## Architecture rules

The web application follows Feature-Sliced Design. Cross-layer imports may only move downward. Each slice exposes its public API through an `index.ts` barrel, and consumers must import from that barrel rather than from an internal file.

Use the configured aliases instead of long relative paths:

- `@/*` for `apps/web/src/*`
- `@root/*` for the app root
- `@packages/*` for package sources

Follow [CODESTYLE.md](CODESTYLE.md) for the full rules.

## Working rules

- Read the nearest `AGENTS.md` before editing a scoped area. Nested files supplement this root guidance.
- Preserve unrelated working-tree changes and keep edits within the requested scope.
- Prefer existing components, utilities, and package APIs over introducing duplicates.
- Do not edit generated or ignored output. Keep ignore patterns in [.gitignore](.gitignore) accurate when adding tooling.
- Do not expose local environment values, cookies, tokens, or other secrets.
- Do not add dependencies unless the existing stack cannot satisfy the task.
- Keep public APIs and generated types consistent when changing package exports.

## Verification

Run focused checks while iterating, then the broadest relevant checks before finishing:

1. Run tests nearest to the changed code.
2. Run `npm run lint` and `npm run format`.
3. Run `npm run test` for repository-wide regression coverage.
4. Run `npm run typecheck` and `npm run steiger` for app or architecture changes.
5. Run `npm run build` for app, package-export, or production-bundling changes.
6. Inspect the final diff for unintended generated or formatting changes.

The Tailwind auto-source plugin temporarily rewrites target CSS during production builds and restores it afterward. After `npm run build`, verify that no CSS diff remains.

## Change-specific notes

- For `apps/web/` changes, also read [apps/web/AGENTS.md](apps/web/AGENTS.md).
- For a package change, also read that package's `AGENTS.md`.
- Keep runtime configuration in `apps/web/config/`; do not hardcode deployment values in source.
- Treat localization resources, middleware ordering, browser-only behavior, and public package APIs as compatibility-sensitive.

<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": false` in the root `turbo.json` or `turbo.jsonc` to opt out; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->
