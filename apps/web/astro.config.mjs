// @ts-check

import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "astro/config"
import react from "@astrojs/react"

// https://astro.build/config
export default defineConfig({
  vite: {
    plugins: [tailwindcss()],

    resolve: {
      preserveSymlinks: true,
      dedupe: ["react", "react-dom", "react/jsx-runtime"],
    },
  },

  output: "server",

  build: {
    inlineStylesheets: "always",
  },

  integrations: [
    react()
    // Needed for react compiler runtime libraries to work with Astro (@available-pictures/ui)
    // react({
    //   babel: {
    //     plugins: [
    //       ["babel-plugin-react-compiler", {}],
    //     ],
    //   },
    // }),
  ],
})
