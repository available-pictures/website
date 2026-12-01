import fsd from "@feature-sliced/steiger-plugin";
import { defineConfig } from "steiger";

/**
 * {@link https://feature-sliced.design/docs/guides/tech/with-astro}
 */
export default defineConfig([
  ...fsd.configs.recommended,
  {
    ignores: ["src/_pages/**", "src/content/**"],
  },
  {
    // Astro needs in `index.astro` file in @/pages layer and conflicts with FSD
    files: ["./src/pages/**"],
    rules: {
      "fsd/no-layer-public-api": "off",
      "fsd/no-segmentless-slices": "off",
    },
  },
  {
    // locales/** must not contains index.ts, only nested <lang> directories
    files: ["./src/shared/locales/**"],
    rules: {
      "fsd/public-api": "off",
    },
  },
  {
    // FSD needs create @/_pages layer with single imports in Astro @/pages layer
    rules: {
      "fsd/insignificant-slice": "off",
    },
  },
]);
