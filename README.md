# @available-pictures/website

Monorepo for an organization website.

The `@available-pictures` scope resolves through `.npmrc` to the GitHub Packages registry at `https://npm.pkg.github.com`.

## Repository structure

```
.
├─ apps/
|   ├─ error/                 Standalone static nginx error pages
|   └─ web/                   Main website with information
|       |
|       ├─ config/            Configurable site data as JSON
|       ├─ public/            Static assets
|       └─ src/               Sources
|
└─ packages/                  Shared packages for /apps
```

## Getting started

### Requirements

- node.js `>=26.0.0`
- npm `^12.0.0`
- Read access to the repository's GitHub Packages scope (`@available-pictures`)

> On Windows, Git must check out symbolic links
>
> ```sh
> git config --global core.symlinks true
> ```

## Development

### Start

```sh
npm ci
npm start
```

> The root `.npmrc` routes `@available-pictures` packages to GitHub Packages. Configure npm
> authentication with a GitHub token that has `read:packages` access before installing; keep
> the token in your user-level npm configuration or a secret store, never in the repository.

### Checks

```sh
npm run lint
npm run format
npm run test
npm run typecheck
npm run steiger
```

> See [Scripts](#scripts)

### Auto fix linting and formatting

```sh
npm run lint:fix
npm run format:fix
```

> See [Scripts](#scripts)

### Build and try pre-production locally

```sh
npm run build
npm run preview
```

> See [Scripts](#scripts)

## Production

### Run via Docker

Copy default [docker-compose.yml](./docker-compose.yml) at your system with installed Docker, move to folder with .yml-file and run:

```sh
docker compose up
```

> You can remove, comment out, or add `profile: - disabled` for any services you do not need in your configuration file. After changes, stop by `docker compose down` and then start again

### Run via other methods

See `README.md` in each `@apps/` for information.

For example:

- Run via Nginx supported by `@apps/error`
- Run via Node.js supported by `@apps/web`

## Scripts

Run commands from the repository root. Workspace tasks are dispatched by Turbo.

| Command              | Description                                           |
| -------------------- | ----------------------------------------------------- |
| `npm start`          | Start the development server                          |
| `npm run build`      | Build all workspaces                                  |
| `npm run preview`    | Serve the production build locally                    |
| `npm run lint`       | Run Oxlint                                            |
| `npm run lint:fix`   | Run Oxlint with automatic fixes                       |
| `npm run format`     | Check formatting with Oxfmt                           |
| `npm run format:fix` | Format the codebase with Oxfmt                        |
| `npm run typecheck`  | Run Astro checks for the application workspaces       |
| `npm run steiger`    | Lint the web app's Feature-Sliced Design architecture |
| `npm run test`       | Run the Vitest suite once                             |
| `npm run test:watch` | Run Vitest in watch mode                              |

## Architecture

See [CODESTYLE.md](CODESTYLE.md)

## License

See [LICENSE](LICENSE)
