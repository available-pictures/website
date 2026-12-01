import react from "@astrojs/react";
import tailwindAutoSource from "@packages/vite-tailwind-auto-source";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { loadEnv } from "vite";

const configurable = loadEnv(import.meta.env.MODE, process.cwd(), "");

const server = {
  port: Number(configurable.PORT) || 30150,
};

const build = {
  format: "file",
  inlineStylesheets: "always",
};

const plugins = [
  tailwindAutoSource(
    [
      {
        src: "src/ui.css",
        entry: "src/pages/[status].astro",
        packages: {
          "@available-pictures/ui": ["@available-pictures/shadcn", "@available-pictures/ui"],
        },
      },
    ],
    { mode: "production" },
  ),
  tailwindcss(),
];

const integrations = [react()];

export default defineConfig({
  integrations,
  server,
  build,

  vite: {
    plugins,
  },

  output: "static",
});
