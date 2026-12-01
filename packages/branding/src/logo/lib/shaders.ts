import { MAX_COLORS } from "../model/logo.constants";
import FRAGMENT_RAW from "../shaders/shader.frag?raw";
import VERTEX from "../shaders/shader.vert?raw";

const FRAGMENT = `#define MAX_COLORS ${MAX_COLORS}\n` + FRAGMENT_RAW;

/** Uniform names used by the cursor glow shader program. */
export const UNIFORMS = [
  "uRes",
  "uDpr",
  "uR",
  "uTime",
  "uAngle",
  "uRestAngle",
  "uAnchor",
  "uIdleAngle",
  "uIdleAnchor",
  "uIdleProx",
  "uIdleCursors",
  "uIdleBlend",
  "uProx",
  "uInside",
  "uLightTheme",
  "uSigma",
  "uSpread",
  "uGlow",
  "uIdle",
  "uSpectrum",
  "uShimmer",
  "uFade",
  "uN",
  "uColors",
] as const;

/** Names of uniforms exposed by the cursor glow shader program. */
export type UniformName = (typeof UNIFORMS)[number];

export { VERTEX, FRAGMENT };
