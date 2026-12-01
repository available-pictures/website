import type { RGB } from "./logo.model";

/** Maximum number of RGB colors accepted by the WebGL palette. */
export const MAX_COLORS = 8;
/** Converts degrees to radians. */
export const DEG = Math.PI / 180;
/** Angles for the virtual cursors used by the idle animation. */
export const IDLE_CURSOR_OFFSETS = [
  -2.75, -2.36, -1.96, -1.57, -1.18, -0.79, -0.39, 0.39, 0.79, 1.18, 1.57, 1.96, 2.36, 2.75,
] as const;
/** Intensities for the virtual cursors used by the idle animation. */
export const IDLE_CURSOR_INTENSITIES = [
  0.055, 0.05, 0.045, 0.04, 0.035, 0.03, 0.025, 0.025, 0.03, 0.035, 0.04, 0.045, 0.05, 0.055,
] as const;

/** Default spectrum palette for the cursor glow. */
export const SPECTRUM: RGB[] = [
  [56, 189, 248],
  [129, 140, 248],
  [168, 85, 247],
  [236, 72, 153],
  [251, 146, 60],
  [250, 204, 21],
  [74, 222, 128],
  [45, 212, 191],
];

/** CSS transition used when switching between the static and WebGL frames. */
export const CROSSFADE = "opacity 900ms cubic-bezier(0.4, 0, 0.2, 1)";
/** Media query used to detect the compact logo layout. */
export const COMPACT_VIEWPORT_QUERY = "(max-width: 640px)";
/** Glow scale used for compact viewports. */
export const COMPACT_GLOW_SCALE = 0.72;
/** Scale factor for the pointer glow spot radius. */
export const GLOW_SPOT_RADIUS_SCALE = 2.25;
/** Minimum pointer glow intensity. */
export const POINTER_GLOW_FLOOR = 0.25;
/** Pointer glow tail contribution. */
export const POINTER_GLOW_TAIL = 0.5;
