import common from "@available-pictures/oxlint-plugin-config/common";
import react from "@available-pictures/oxlint-plugin-config/react";
import { defineConfig } from "oxlint";

export default defineConfig({
  extends: [common, react],
  ignorePatterns: ["**/.turbo"],
  overrides: [
    {
      files: ["**/*"],
      rules: {
        "react/rules-of-hooks": "off",
      },
    },
  ],
});
