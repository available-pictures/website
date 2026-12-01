/** Marks the beginning of the generated Tailwind @source block. */
export const SOURCE_START = "/* vite-tailwind-auto-source:start */";

/** Marks the end of the generated Tailwind @source block. */
export const SOURCE_END = "/* vite-tailwind-auto-source:end */";

/** Provides the default plugin options. */
export const DEFAULT_OPTIONS = {
  targetDir: "dist/components",
  targetExtension: ".mjs",
  include: /\.(astro|html|js|jsx|mjs|cjs|ts|tsx|md|mdx|vue|svelte)$/,
  exclude: /(^|[\\/])(node_modules|\.git|\.astro|dist|build|coverage)([\\/]|$)/,
  debug: false,
  mode: "always" as const,
  ignoreExtensions: ["ts", "tsx", "cjs", "mjs"],
};
