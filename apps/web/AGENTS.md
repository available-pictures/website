# Web application guidance for agents

This file applies to `apps/web/`. It supplements the [repository guidance](../../AGENTS.md) and the [code style](../../CODESTYLE.md).

## Runtime and structure

- The app uses Astro server output with the Node standalone adapter.
- Use Astro components for server-rendered UI and React components only where interactive JSX is required.
- Keep route entry files in `src/pages/`.
- Keep page compositions in `src/_pages/`; route files should remain thin adapters.
- Keep shared layouts, global metadata, and global styles under `src/app/`.
- Hydrate only the smallest useful region with an Astro client directive such as `client:visible` or `client:load`.

## Feature-Sliced Design

The app uses the following layers:

- `app/` for application-wide setup, layouts, metadata, and styles.
- `pages/` for route entry points.
- `_pages/` for route-independent page compositions.
- `widgets/` for complete page sections.
- `features/` for user-facing capabilities.
- `entities/` for domain data and behavior.
- `shared/` for reusable infrastructure with no feature ownership.

Cross-layer imports may only move downward. Each slice must expose consumers through its public `index.ts`; do not import internal slice files from another slice. Run `npm run steiger` after architecture changes.

Use these aliases:

- `@/*` for `src/*`
- `@root/*` for the app root
- `@packages/*` for shared package sources

Use relative imports within a slice and aliases for navigation between areas.

## React and localization

- Use `.tsx` only when the file contains JSX.
- For a localized React component, follow the existing `withLocale` pattern: name the inner component `<Name>Proto` and export the wrapped component as `<Name>`.
- Let the Astro wrapper load locale resources and pass `resources` and `lng` into the React component.
- Keep default translations in `src/shared/locales/<language>/` and deployment overrides in `config/locales/`.
- Do not hardcode user-facing strings in components when a translation namespace is appropriate.

## Request and configuration flow

- [src/middleware/index.ts](src/middleware/index.ts) controls middleware order. Preserve the current `request`, `localization`, `theme`, then `maintenance` sequence unless the task explicitly changes request semantics.
- Read site and deployment data from `config/` through `@/shared/config` rather than hardcoding values in source.
- See [config/README.md](config/README.md) for the available configuration files and override behavior.
- Treat changes to localization, theme, maintenance, and request middleware as compatibility-sensitive.

## Styles and assets

- Keep global and page styles under `src/app/styles/`.
- Use the existing Tailwind and shared UI conventions; do not introduce a second styling system.
- The Tailwind auto-source plugin temporarily rewrites target CSS during production builds and restores it afterward. Inspect the diff after a build and do not commit temporary source directives.

## Environment and deployment

- `.env` files are ignored. Never expose local environment values.
- `BUILD_APP_USE_FS` controls whether runtime configuration is read from the filesystem or inlined at build time.
- `PUBLIC_APP_PATH` sets the base directory containing `config/`; it defaults to the current working directory in development and the build's `dist/` directory in production.
- Production output is standalone. The generated server entry is `dist/server/entry.mjs`.
- See [README.md](README.md) for deployment details.

## Validation

Run commands from the repository root:

1. `npm run typecheck`
2. `npm run steiger`
3. `npm run lint`
4. `npm run format`
5. `npm run test`
6. `npm run build`

After building, verify that the Tailwind auto-source plugin restored its target CSS files and that the working tree contains no unintended generated changes.
