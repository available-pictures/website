import { type CSSProperties, useId } from "react";

import { fx } from "../lib";
import { DEG } from "../model";

/** Props for the server-rendered static logo frame. */
interface StaticFrameProps {
  size: number;
  height: number;
  pad: number;
  spread: number;
  idleGlow: number;
  restAngle: number;
  lightTheme: boolean;
  style?: CSSProperties;
}

/**
 * Renders a pure SVG without browser-global access.
 *
 * The server-rendered frame appears immediately while JavaScript and the shader
 * load. Its geometry matches the canvas exactly, avoiding a visual jump when
 * WebGL takes over.
 */
export function StaticFrame({
  size,
  height,
  pad,
  spread,
  idleGlow,
  restAngle,
  lightTheme,
  style,
}: StaticFrameProps) {
  const id = useId().replace(/:/g, "");

  const width = size + pad * 2;
  const total = height + pad * 2;

  const points =
    `${fx(pad)},${fx(pad)} ` +
    `${fx(pad + size)},${fx(pad)} ` +
    `${fx(pad + size)},${fx(pad + height)} ` +
    `${fx(pad)},${fx(pad + height)}`;

  // Light origin in screen coordinates, with Y pointing down.
  const rad = restAngle * DEG;
  const lx = Math.sin(rad);
  const ly = -Math.cos(rad);
  const reach = height / 2 + size * 0.1;
  const cx = width / 2;
  const cy = pad + height / 2;

  // Use the same falloff scales as the shader profile.
  const layers = [
    { std: spread * 0.12, opacity: 3.0 },
    { std: spread * 0.45, opacity: 1.8 },
    { std: spread * 1.2, opacity: 1.1 },
    { std: spread * 2.4, opacity: 0.7 },
  ];

  return (
    <svg
      aria-hidden="true"
      width={width}
      height={total}
      viewBox={`0 0 ${fx(width)} ${fx(total)}`}
      style={{
        position: "absolute",
        left: `${(-pad / size) * 100}%`,
        top: `${(-pad / height) * 100}%`,
        width: `${(width / size) * 100}%`,
        height: `${(total / height) * 100}%`,
        pointerEvents: "none",
        ...style,
      }}
      className="cursor-glow-square-frame"
    >
      <style>{`
        .light .cursor-glow-square-frame .cursor-glow-outline {
          stroke: rgba(0, 0, 0, 0.1) !important;
        }
        .light .cursor-glow-square-frame .cursor-glow-layer {
          fill: #666 !important;
        }
      `}</style>
      {idleGlow > 0 && (
        <>
          <defs>
            <linearGradient
              id={`${id}-g`}
              gradientUnits="userSpaceOnUse"
              x1={fx(cx - lx * reach)}
              y1={fx(cy - ly * reach)}
              x2={fx(cx + lx * reach)}
              y2={fx(cy + ly * reach)}
            >
              <stop
                className="cursor-glow-gradient-muted"
                offset="0"
                stopColor={lightTheme ? "#bfbfbf" : "#777"}
              />
              <stop
                className="cursor-glow-gradient-muted"
                offset="0.45"
                stopColor={lightTheme ? "#bfbfbf" : "#777"}
              />
              <stop className="cursor-glow-gradient-bright" offset="1" stopColor="#fff" />
            </linearGradient>

            <mask
              id={`${id}-m`}
              maskUnits="userSpaceOnUse"
              x="0"
              y="0"
              width={width}
              height={total}
            >
              <rect width={width} height={total} fill={`url(#${id}-g)`} />
            </mask>

            {layers.map((layer, i) => (
              <filter
                key={i}
                id={`${id}-f${i}`}
                filterUnits="userSpaceOnUse"
                x="0"
                y="0"
                width={width}
                height={total}
                colorInterpolationFilters="sRGB"
              >
                <feGaussianBlur stdDeviation={fx(layer.std)} />
              </filter>
            ))}
          </defs>

          <g mask={`url(#${id}-m)`}>
            {layers.map((layer, i) => (
              <polygon
                key={i}
                className="cursor-glow-layer"
                points={points}
                fill={lightTheme ? "#666" : "#fff"}
                filter={`url(#${id}-f${i})`}
                opacity={fx(Math.min(1, idleGlow * layer.opacity * 1.5))}
              />
            ))}
          </g>
        </>
      )}

      <polygon className="cursor-glow-square" points={points} fill="#000" />
      <polygon
        className="cursor-glow-outline"
        points={points}
        fill="none"
        stroke={lightTheme ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.1)"}
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}
