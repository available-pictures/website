# Built-in Locales

This directory contains the built-in translation resources for the application. Each language has its own folder named by ISO 639-1 code.

## Structure

Each language folder contains:

- **JSON namespace files** — one per feature/domain (e.g., `drawer.json`, `locale.json`, `theme.json`).
- **`index.ts`** — imports all JSON files and re-exports them as a namespace map:
  ```ts
  import drawer from "./drawer.json" with { type: "json" };
  import theme from "./theme.json" with { type: "json" };
  // ...
  export default {
    drawer,
    theme,
    // ...
  };
  ```

## Adding a Language

1. Create a new folder under `src/shared/locales/` with the ISO 639-1 code (e.g., `de/`).
2. Add all required namespace JSON files plus an `index.ts` that re-exports them in the same shape as `en/index.ts`.
3. Register the language in `LANGUAGE_PARAMS` in `apps/web/src/shared/localization/localization.constants.ts` (provide `direction`, `variant`, and `code`).

## Languages List

> Based on the list of [official UN languages](https://www.un.org/en/our-work/official-languages):
>
> These are Arabic, Chinese, English, French, Russian and Spanish.

> Additional languages ​​are added as needed within the specifics of internal projects, but may not be available for other projects:
>
> Japanese

## Type Safety

The TypeScript types `Language` and `LocaleKey` are derived from `en`. A new namespace must therefore be added to `en` first, and the other `index.ts` barrels should be kept in sync with it or those languages will miss the namespace.

`ar` currently carries two extra files, `common.json` and `header.json`, that no `index.ts` imports. They are not part of the namespace map and are not bundled, so they are effectively dead weight. Either import them from every `index.ts` or delete them.

## Per-Deployment Overrides

These built-in locales serve as the baseline. Per-deployment translation overrides live in `apps/web/config/locales/` and are layered on top at runtime. See `apps/web/config/locales/README.md` for details.
