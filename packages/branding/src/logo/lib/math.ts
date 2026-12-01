/** Restricts a value to an inclusive minimum and maximum range. */
export const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

/** Performs a smooth Hermite interpolation in the range of 0 to 1. */
export const smoothstep = (t: number) => t * t * (3 - 2 * t);

/** Fixed precision for SSR so server and client output remains identical. */
export const fx = (value: number) => value.toFixed(2);

/** Interpolates an angle through the shortest path across 0 and 360 degrees. */
export const lerpAngle = (current: number, target: number, factor: number) => {
  const delta = ((target - current + 540) % 360) - 180;
  return (current + delta * factor + 360) % 360;
};
