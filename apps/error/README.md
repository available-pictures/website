# @available-pictures/error

Static error pages for nginx.

The pages support HTTP status codes 400–404 and 500–504.

## Development

> See [README.md](../../README.md)

### Start

```sh
npm ci
npm start --workspace @available-pictures/error
```

### Build and try pre-production locally

```sh
npm run build --workspace @available-pictures/error
npm run preview --workspace @available-pictures/error
```

> The built files are in `/dist`.

### Environment variables

Copy `.env.example` to `.env` and adjust the values:

| Variable | Default | Description |
| -------- | ------- | ----------- |
| `PORT`   | `30150` | Server port |

`PORT` must be set when running the server.

## Production

### Run via Docker

See [README.md](../../README.md#run-via-docker)

### Run via Nginx

- Copy built `/dist` at your system with installed Nginx
- Copy default [nginx.conf](./nginx.conf) at `/etc/nginx/sites-enabled/www.example.com` (or any other file with your server configuration).
- Optionally, change `server_name`, `root` parameters, add `ssl_certificate` and etc.
  - See https://nginx.org/en/docs/
- Run `nginx -t` for check `nginx.conf`
- Restart Nginx service by `service nginx restart` (or other method on your system)

## SSI variables

Nginx can provide additional page information through SSI variables:

```html
<!--# echo var='error_page_meta' encoding='none' -->
<!--# echo var='error_page_additional_information' -->
```
