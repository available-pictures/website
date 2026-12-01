# Configuration

This directory holds runtime and deployment configuration for the web application. Configuration is read through `@/shared/config` rather than being hardcoded in source files.

## Configuration Files

| File                | Purpose                                                                                                                                                           |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `main.json`         | Site title and `debug`, `terminal`, `requests`, and `cookies` options. `requests.og` enables OpenGraph generation; `requests.language` enables localized routing. |
| `author.json`       | Site author `name` and `url`.                                                                                                                                     |
| `organization.json` | Owning organization `name` and `url`.                                                                                                                             |
| `opensource.json`   | Open-source project `name` and `url`.                                                                                                                             |
| `email.json`        | Contact email `enabled` flag and `address`.                                                                                                                       |
| `maintenance.json`  | `enabled` flag; when true, middleware rewrites requests to the 503 page.                                                                                          |
| `announcement.json` | Announcement `enabled`, `destructive`, `icon`, `pinned`, translation keys for `title` and `description`, and an `actions` array.                                  |

Every file is optional.

## Custom Translations

Per-deployment translations can override the default locales in `locales/`.
