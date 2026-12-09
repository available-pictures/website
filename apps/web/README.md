# @available-pictures/web

The main website application.

## Development

> See [README.md](../../README.md)

### Start

```sh
npm ci
npm start --workspace @available-pictures/web
```

### Build and try pre-production locally

```sh
npm run build --workspace @available-pictures/web
npm run preview --workspace @available-pictures/web
```

### Environment variables

Copy `.env.example` to `.env` and adjust the values:

| Variable            | Default | Description                             |
| ------------------- | ------- | --------------------------------------- |
| `BUILD_APP_USE_FS`  | `true`  | Read configuration from disk at runtime |
| `BUILD_APP_USE_LLM` | `true`  | Generate Markdown routes and `llms.txt` |
| `PORT`              | `30100` | Server port                             |
| `PUBLIC_APP_PATH`   | `dist/` | Directory containing `config/`          |

`BUILD_APP_USE_FS` and `BUILD_APP_USE_LLM` must be set when building.
`PORT` and `PUBLIC_APP_PATH` must be set when running the server.

## Configuration

Runtime configuration is stored in `/config` directory.

See [/config/README.md](./config/README.md) for available files and options.

## Production

### Run via Docker

See [README.md](../../README.md#run-via-docker)

### Run via Node.js

```sh
npm run build --workspace @available-pictures/web
node apps/web/dist/server/entry.mjs
```
