import { clamp } from "./math";

/** The closest point on a square and whether the source point is inside it. */
export interface NearestPoint {
  x: number;
  y: number;
  distance: number;
  inside: boolean;
}

/**
 * Finds the nearest point on a square in pixels relative to its center.
 *
 * Coordinates use Y-up; the square spans from -w/2 to w/2 on X and from -h/2
 * to h/2 on Y. Points inside the square return a distance of 0.
 *
 * @param px - Horizontal coordinate relative to the square center.
 * @param py - Vertical coordinate relative to the square center.
 * @param width - Square width in pixels.
 * @param height - Square height in pixels.
 * @returns The nearest point, distance, and containment state.
 */
export function nearestOnSquare(
  px: number,
  py: number,
  width: number,
  height: number,
): NearestPoint {
  const hw = width / 2;
  const hh = height / 2;

  const vertices: [number, number][] = [
    [-hw, hh],
    [hw, hh],
    [hw, -hh],
    [-hw, -hh],
  ];

  let best: NearestPoint = { x: 0, y: 0, distance: Infinity, inside: false };

  for (let i = 0; i < vertices.length; i++) {
    const [ax, ay] = vertices[i];
    const [bx, by] = vertices[(i + 1) % vertices.length];

    const abx = bx - ax;
    const aby = by - ay;
    const t = clamp(((px - ax) * abx + (py - ay) * aby) / (abx * abx + aby * aby), 0, 1);

    const x = ax + abx * t;
    const y = ay + aby * t;
    const distance = Math.hypot(px - x, py - y);

    if (distance < best.distance) {
      best = { x, y, distance, inside: false };
    }
  }

  const inside = Math.abs(px) <= hw && Math.abs(py) <= hh;

  return inside ? { ...best, distance: 0, inside: true } : { ...best, inside: false };
}

/**
 * Resolves a normalized progress value to a point on a square perimeter.
 *
 * @param progress - Position in the range of 0 to 1.
 * @param width - Square width in pixels.
 * @param height - Square height in pixels.
 * @returns A point on the perimeter.
 */
export function pointOnSquare(progress: number, width: number, height: number) {
  const vertices: [number, number][] = [
    [-width / 2, height / 2],
    [width / 2, height / 2],
    [width / 2, -height / 2],
    [-width / 2, -height / 2],
  ];
  const phase = ((progress % 1) + 1) % 1;
  const segment = phase * vertices.length;
  const index = Math.floor(segment);
  const from = vertices[index];
  const to = vertices[(index + 1) % vertices.length];
  const t = segment - index;

  return {
    x: from[0] + (to[0] - from[0]) * t,
    y: from[1] + (to[1] - from[1]) * t,
  };
}
