# @available-pictures/website

Monorepo for an organization website.

The `@available-pictures` scope resolves through `.npmrc` to the GitHub Packages registry at `https://npm.pkg.github.com`.

## Repository structure

```
.
|-- apps/
|   |-- error/                 Standalone static nginx error pages (uses packages/layouts)
|   `-- web/                   Main website with information
|       |
|       |-- config/            configurable site data as JSON
|       |-- public/            static assets
|       `-- src/               sources
|
|-- packages/                  Shared packages for /apps
|   `-- layouts/               Reusable page layouts, including the error layout
`-- ...
```

## Getting started

### Requirements

- Node `>= 26.0.0`
- npm `12.0.2`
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
npm test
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
workspace dependencies. Set `NPMRC_FILE` to an npm config file containing that
authentication, then run Compose from the repository root. In PowerShell:

```powershell
$env:NPMRC_FILE = "$HOME\.npmrc"
# Optional: override the full Node.js Docker image tag.
# $env:NODE_VERSION = "26.1.1-alpine"
docker compose up --build
```

The Dockerfiles use `node:26-alpine` by default. Set `NODE_VERSION` to a full Docker image tag
to override it. Manual runs of
the CI and Publish containers workflows also accept this value as the `node_version` input;
`setup-node` uses the version portion before the first hyphen. Other triggers use
`26-alpine`. The project requires Node.js `>= 26.0.0`.

The web app is available at `http://localhost:30100`; the nginx error service is at
`http://localhost:30150`. Override these host ports with `WEB_PORT` and `ERROR_PORT`.
The npm config is mounted as a BuildKit secret during image builds and is not copied
into either image.

The CI workflow runs lint, formatting, tests, typecheck, Steiger, and the full workspace
build for pull requests and pushes to `main`. The publishing workflow repeats these
checks and builds before it pushes either container image.

The GitHub Actions workflow publishes `ghcr.io/available-pictures/website/web` and
`ghcr.io/available-pictures/website/error` on published releases or manual runs. Every image
gets `latest` and the version from its own `apps/<service>/package.json` (currently `0.1.0`),
alongside the applicable release, branch, and commit tags.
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
| `npm test`           | Run the Vitest suite once                       |
| `npm run test:watch` | Run Vitest in watch mode                        |

## Architecture

See [CODESTYLE.md](CODESTYLE.md)

### Workspace dependencies

```mermaid
flowchart TB
  subgraph apps["Apps"]
    app_apps_error["apps/error"]
    app_apps_web["apps/web"]
  end
  subgraph packages["Packages"]
    package_packages_anchor["@packages/anchor"]
    package_packages_branding["@packages/branding"]
    package_packages_cookies["@packages/cookies"]
    package_packages_development["@packages/development"]
    package_packages_events["@packages/events"]
    package_packages_keyboard["@packages/keyboard"]
    package_packages_layouts["@packages/layouts"]
    package_packages_llm["@packages/llm"]
    package_packages_localization["@packages/localization"]
    package_packages_maintenance["@packages/maintenance"]
    package_packages_theme["@packages/theme"]
    package_packages_transition["@packages/animate"]
    package_packages_ui["@packages/ui"]
    package_packages_vite_tailwind_auto_source["@packages/vite-tailwind-auto-source"]
  end
  apps --> packages
  package_packages_layouts --> package_packages_ui
```

## License

See [LICENSE](LICENSE)
