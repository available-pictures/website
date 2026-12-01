# Branding

Edit [favicon.svg](src/favicon/favicon.svg), then run
`npm run generate:favicons --workspace=packages/branding` from the repository root.
The SVG must have one `<style>` element containing an unnested
`@media (prefers-color-scheme: dark)` rule. Its default and dark styles produce
the fixed light and dark SVGs; PNG and ICO files use the light theme.
