# @available-pictures/error

## Getting started

See [README.md](../../README.md)

## Development

Build from the repository root:

```sh
npm run build --workspace @available-pictures/error
```

Copy the contents of `apps/error/dist` to a directory readable by nginx.
The HTML files are static, in English, and contain their own styles.
They do not depend on the web application, JavaScript, fonts, or other assets.
They follow the visitor's system color scheme.

The build also copies the shared favicons from `public/` into `dist/`. The HTML
does not reference them; configure publicly accessible URLs if they are needed.
On Windows, Git must check out symbolic links as links (`core.symlinks=true`).

The internal redirects preserve the original error status; do not use `=200` in
`error_page`. `50x.html` is also available as a generic server-error fallback.
Adapt the directory and error codes to the deployment and check the configuration
with `nginx -t` before reloading nginx.

Nginx-generated errors use these pages without the Node server. Proxied application
responses retain the web application's own localized error pages by default.
Enabling `proxy_intercept_errors on` for a proxy location instead replaces matching
upstream error responses with the nginx pages; use it only when that is intended.

## SSI Variables

The SSI variables let this static page use deployment-specific text and metadata.
The configured title and description apply to every error page; omit their `set`
directives to use the page-specific defaults. Set `error_meta_name` and
`error_meta_value` to choose the metadata name and value (the example reports the
nginx version).

```
<!--# echo var='error_page_meta' encoding='none' -->
<!--# echo var='error_page_additional_information' -->
```

## Docker

The root `docker-compose.yml` builds this app as the `error` service using the
[`Dockerfile`](./Dockerfile) and [`nginx.conf`](./nginx.conf). It serves the static
pages through unprivileged nginx with SSI enabled and preserves the original error
status. See the repository [Docker instructions](../../README.md#run-the-applications-with-docker-compose)
for registry authentication and startup commands.
