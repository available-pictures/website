# LLM package guidance for agents

This file applies to `packages/llm/`. It supplements the [repository guidance](../../AGENTS.md) and the [code style](../../CODESTYLE.md).

## Purpose and public API

This package exposes `astro-llms-md` as an Astro integration through its default export from `@packages/llm`.

- Keep the wrapper thin and preserve compatibility with the `astro-llms-md` integration API.
- The web app configures and conditionally enables the integration in `apps/web/astro.config.mjs`.

## Invariants

- Preserve the Astro peer dependency compatibility declared by this package.
- Keep LLM generation opt-in behavior controlled by the consuming app's `BUILD_APP_USE_LLM` setting.
- Do not add generated Markdown or `llms.txt` output to source control.
