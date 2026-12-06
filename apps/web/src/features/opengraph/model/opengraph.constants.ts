import type { RenderOptions } from "@takumi-rs/core";

export const DIMENSIONS = { width: 1200, height: 630 };
export const LOGO_PATH = "/android-chrome-192x192.png";
export const REQUEST_PATH = "/og";
/**
 * @default `1 year`
 */
export const DEFAULT_CACHE_MAX_AGE = 60 * 60 * 24 * 365;
export const OPENGRAPH_OPTIONS: RenderOptions = {
  quality: 90,
  format: "jpeg",
};
export const RESPONSE_OPTIONS = {
  headers: {
    "Content-Type": "image/jpeg",
    "Cache-Control": `public, max-age=${DEFAULT_CACHE_MAX_AGE}, immutable`,
  },
} as const;
