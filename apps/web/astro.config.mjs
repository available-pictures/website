import node from "@astrojs/node";
import react from "@astrojs/react";
import { createLogger } from "@packages/development/backend";
import { generateFullVersion } from "@packages/development/version";
import llm from "@packages/llm";
import tailwindAutoSource from "@packages/vite-tailwind-auto-source";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, envField } from "astro/config";
import path from "pathe";
import { loadEnv, normalizePath } from "vite";
import arraybuffer from "vite-plugin-arraybuffer";
import { viteStaticCopy } from "vite-plugin-static-copy";

import rootPkg from "../../package.json" with { type: "json" };
import pkg from "./package.json" with { type: "json" };

const configurable = loadEnv(import.meta.env.MODE, process.cwd(), "");

const redirects = {
  "/projects": "/",
  "/[...path]/index.html": "/[...path]",
  "/index.html": "/",
};

const server = {
  port: Number(configurable.PORT) || 30100,
};

const env = {
  schema: {
    BUILD_APP_USE_FS: envField.boolean({
      context: "server",
      access: "secret",
      default: true,
    }),
  },
};

const buildTailwindEntries = (entries, packages, styles = "src/app/styles", pages = "src/pages") =>
  entries.map((e) => {
    const [src, entry] = typeof e === "string" ? [`${e}.css`, `${e}.astro`] : Object.entries(e)[0];
    return { src: `${styles}/${src}`, entry: `${pages}/${entry}`, packages };
  });

const entries = ["index", { "error.css": "500.astro" }];
const packages = {
  "@available-pictures/ui": ["@available-pictures/shadcn", "@available-pictures/ui"],
};

const plugins = [
  tailwindAutoSource(buildTailwindEntries(entries, packages), { mode: "production" }),
  tailwindcss(),
  arraybuffer(),
  import.meta.env.PROD && configurable.BUILD_APP_USE_FS !== "false"
    ? viteStaticCopy({
        targets: [
          {
            src: normalizePath(path.resolve(import.meta.dirname, "config") + "/**/*"),
            dest: "..",
          },
        ],
      })
    : undefined,
];

const integrations = [
  // Needed for react compiler runtime libraries to work with Astro (@available-pictures/ui)
  // react({
  //   babel: {
  //     plugins: [
  //       ["babel-plugin-react-compiler", {}],
  //     ],
  //   },
  // }),
  react(),
  configurable.BUILD_APP_USE_LLM !== "false" &&
    llm({ name: pkg.name, description: pkg.description, siteUrl: "/", generateLlmsFullTxt: false }),
];

const logger = createLogger("info", { prefix: `[${pkg.name}]` });

logger.info(generateFullVersion(pkg.version, rootPkg.codename, process.env.BUILD_APP_HASH));

if (import.meta.env.DEV) {
  logger.info("Development mode enabled.");
}

// https://astro.build/config
export default defineConfig({
  // <ClientRouter /> issue https://github.com/withastro/astro/issues/15441
  prefetch: false,

  integrations,
  redirects,
  server,
  env,

  vite: {
    plugins,
    ssr: {
      noExternal: import.meta.env.PROD || undefined,
    },
  },

  logger: {
    entrypoint: "@/shared/lib/logger.astro.mjs",
  },

  adapter: node({ mode: "standalone" }),

  output: "server",
});
