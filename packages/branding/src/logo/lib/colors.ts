import { MAX_COLORS, SPECTRUM } from "../model/logo.constants";

import type { RGB } from "../model/logo.model";

/**
 * Packs RGB colors into a WebGL-compatible normalized Float32Array.
 *
 * @param colors - Palette values with components in the 0–255 range.
 * @returns Packed color data and the number of colors in the palette.
 */
export function packColors(colors: readonly RGB[]) {
  const list =
    colors.length >= 2 ? colors.slice(0, MAX_COLORS) : [colors[0] ?? SPECTRUM[0], SPECTRUM[2]];

  const data = new Float32Array(MAX_COLORS * 3);

  list.forEach((color, i) => {
    data[i * 3] = color[0] / 255;
    data[i * 3 + 1] = color[1] / 255;
    data[i * 3 + 2] = color[2] / 255;
  });

  return { data, count: list.length };
}
