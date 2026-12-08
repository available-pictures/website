# @available-pictures/web

An organization website.

## Getting started

See [README.md](../../README.md)

### Deployment

Build from the repository root:

```sh
npm run build --workspace @available-pictures/web
```

The standalone Node server entry point is `apps/web/dist/server/entry.mjs`. Deploy the
generated `apps/web/dist/` output and run the server with Node 26 or newer. The build
includes the runtime `config/` directory when filesystem-backed configuration is enabled
and copies the required `@takumi-rs` runtime package into `dist/node_modules/`. Set `PORT`
and, if the configuration directory is elsewhere, `PUBLIC_APP_PATH` in the deployment
environment.

`BUILD_APP_USE_FS` selects filesystem-backed configuration (`true`, the default) or
configuration bundled at build time (`false`). Use `false` when the deployment cannot
read the configuration directory at runtime; set it in the build environment. The
source configuration files are in `apps/web/config/` and are copied to `dist/config/`
for a filesystem-backed build.

### Environment variables

Copy `apps/web/.env.example` to `apps/web/.env` and adjust as needed.

| Variable            | Type    | Default                                      | Purpose                                                                  |
| ------------------- | ------- | -------------------------------------------- | ------------------------------------------------------------------------ |
| `BUILD_APP_USE_FS`  | boolean | `true`                                       | Read configuration from disk at runtime rather than bundling it at build |
| `BUILD_APP_USE_LLM` | boolean | `true`                                       | Generate Markdown page routes and `llms.txt`                             |
| `PORT`              | number  | Adapter default                              | Port used by the application                                             |
| `PUBLIC_APP_PATH`   | string  | Development: cwd; production: `dist/` folder | Base directory containing the runtime `config/` directory                |

Set `BUILD_APP_USE_FS` and `BUILD_APP_USE_LLM` for the build. `PORT` and
`PUBLIC_APP_PATH` are read by the running server.

### Docker

The root `docker-compose.yml` builds and runs this app as the `web` service.
See the repository [Docker instructions](../../README.md#run-the-applications-with-docker-compose)
for GitHub Packages authentication, ports, and commands.
The `sharp` and `@img/sharp-wasm32` versions are pinned together so image generation can
fall back to WebAssembly on Linux x64 CPUs that do not support x86-64-v2.

## Configuration

Configuration is data-driven rather than hardcoded, and lives under `config/`.

See [README.md](./config/README.md)

## Predefined Routes

| Route         | Description                                                          |
| ------------- | -------------------------------------------------------------------- |
| `/og`         | OpenGraph image request                                              |
| `/404`        | Not found page                                                       |
| `/500`        | Server error page                                                    |
| `/503`        | Service unavailable page, used by maintenance mode                   |
| `/.../<lang>` | Resolve by the localization middleware and rewrite content to <lang> |
