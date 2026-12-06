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

- Node `>= 26.0.0`
- npm `^12.0.0`
- Read access to the repository's GitHub Packages scope (`@available-pictures`)

### Install and run development

```sh
npm ci
npm start
```

The root `.npmrc` routes `@available-pictures` packages to GitHub Packages. Configure npm
authentication with a GitHub token that has `read:packages` access before installing; keep
the token in your user-level npm configuration or a secret store, never in the repository.

### Checks

```sh
npm run lint
npm run format
npm run test
npm run typecheck
npm run steiger
npm run build
```

### Auto Linting and Formatting

```sh
npm run lint:fix
npm run format:fix
```

### Build and try pre-production locally

```sh
npm run build
npm run preview
```

### Run the applications with Docker Compose

The root `docker-compose.yml` starts the web app and the standalone nginx error-page
service independently. Docker builds need GitHub Packages read access to install the
workspace dependencies. The web service reads environment variables from the optional
root `.env` file. Set `NPMRC_FILE` to an npm config file containing that
authentication, then run Compose from the repository root. In PowerShell:

```sh
$env:NPMRC_FILE = "$HOME\.npmrc"
# Optional: override the full Node.js Docker image tag.
# $env:NODE_VERSION = "26-alpine"
docker compose up --build
```

The Dockerfiles use `node:26-alpine` by default. Set `NODE_VERSION` to a full Docker image tag
to override it. Manual runs of
the CI and Publish containers workflows also accept this value as the `node_version` input;
`setup-node` uses the version portion before the first hyphen. Other triggers use
`26-alpine`. The project requires Node.js `>= 26.0.0`.

The web app is available at `http://localhost:30100`, the error service is at
`http://localhost:30150` by default. Override these host ports with `WEB_PORT` and `ERROR_PORT`.
The npm config is mounted as a BuildKit secret during image builds and is not copied
into either image.

The CI workflow runs lint, formatting, tests, typecheck, Steiger, and the full workspace
build for pull requests and pushes to `main`. The publishing workflow repeats these
checks and builds before it pushes either container image.

The GitHub Actions workflow publishes `ghcr.io/available-pictures/website/web` and
`ghcr.io/available-pictures/website/error` on published releases or manual runs. Every image
gets `latest` and the version from its own `apps/<service>/package.json`,
alongside the applicable release, branch, and commit tags.
Publishing skips an image if its package version tag already exists in GHCR. Set the
`publish_unchanged_versions` boolean input to `true` on a manual workflow run to publish it anyway.
The repository's GitHub Actions token must be allowed to read the private npm packages
and write packages to GitHub Container Registry.

## Scripts

Run commands from the repository root. Workspace tasks are dispatched by Turbo.

| Command              | Description                                     |
| -------------------- | ----------------------------------------------- |
| `npm start`          | Start the development server                    |
| `npm run build`      | Build all workspaces                            |
| `npm run preview`    | Serve the production build locally              |
| `npm run lint`       | Run Oxlint                                      |
| `npm run lint:fix`   | Run Oxlint with automatic fixes                 |
| `npm run format`     | Check formatting with Oxfmt                     |
| `npm run format:fix` | Format the codebase with Oxfmt                  |
| `npm run typecheck`  | Run Astro checks for the application workspaces |
| `npm run steiger`    | Lint the web app's Feature-Sliced architecture  |
| `npm run test`       | Run the Vitest suite once                       |
| `npm run test:watch` | Run Vitest in watch mode                        |

## Architecture

See [CODESTYLE.md](CODESTYLE.md)

## License

See [LICENSE](LICENSE)
