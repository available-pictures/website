import type { CSSProperties } from "react";

export type RGB = readonly [number, number, number];

/** Props for the cursor-reactive triangle logo. */
export interface LogoProps {
  /** Square side length in pixels. */
  size?: number;
  /** Theme used by the SSR frame until the browser theme is known. */
  initialLightTheme?: boolean;
  /** Characteristic glow falloff radius in pixels; defaults to a size-relative value. */
  spread?: number;
  /** Cursor influence radius in pixels; defaults to a size-relative value. */
  effectRadius?: number;
  /** Base intensity of the pointer glow. */
  glowIntensity?: number;
  /** Idle glow intensity when no cursor is nearby. A value of 0 produces a dark square. */
  idleGlow?: number;
  /** Spectral edge color near the cursor. A value of 0 uses pure monochrome. */
  spectrum?: number;
  /** RGB colors used by the WebGL palette. */
  colors?: RGB[];
  /** Amplitude of the idle glow shimmer. A value of 0 disables the effect. */
  shimmer?: number;
  /** Idle light direction in degrees: 0 is top, 90 is right, and 180 is bottom. */
  restAngle?: number;
  /** Optional CSS class name. */
  className?: string;
  /** Optional inline styles. */
  style?: CSSProperties;
}

/** Resolved logo configuration used by the rendering functions. */
export interface Config {
  size: number;
  height: number;
  pad: number;
  spread: number;
  effectRadius: number;
  glowIntensity: number;
  idleGlow: number;
  spectrum: number;
  shimmer: number;
  restAngle: number;
  colorData: Float32Array;
  colorCount: number;
}
