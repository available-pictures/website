# Custom Translation Overrides

This directory holds optional translation overrides that are layered over the built-in locales in `apps/web/src/shared/locales` at runtime.

## Layout

Files must follow the pattern `<lang>/<namespace>.json` where:

- `<lang>` is an ISO 639-1 language code (e.g., `en`).
- `<namespace>` matches one of the built-in namespace names (e.g., `theme`).

Only two-segment paths are picked up; deeper nesting is ignored.

## Example Structure

```
locales/
├── en/
│   ├── home.json
```

## Example Override (`config/locales/en/home.json`)

```json
{
  "title": "Custom Home Title",
  "description": "Custom Home Description"
}
```

Keys not present in the override fall back to the built-in locale.
