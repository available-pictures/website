precision highp float;

uniform vec2  uRes;        // Canvas size in CSS pixels
uniform float uDpr;        // Buffer-to-CSS-pixel ratio
uniform float uR;          // Half the square side in pixels
uniform float uTime;
uniform float uAngle;      // Direction toward the cursor from the nearest perimeter point
uniform float uRestAngle;  // Idle light direction in radians (0 = top, clockwise)
uniform vec2  uAnchor;     // Perimeter point nearest the cursor, in pixels from the center
uniform float uIdleAngle;  // Direction toward the second virtual cursor
uniform vec2  uIdleAnchor; // Perimeter point nearest the virtual cursor
uniform float uIdleProx;   // Intensity of the second virtual cursor
uniform vec4  uIdleCursors[14]; // Additional points: position, angle, and intensity
uniform float uIdleBlend;  // Smooth appearance and fade of the idle animation
uniform float uProx;       // 0..1 cursor proximity
uniform float uInside;     // 1 when the cursor is inside the square
uniform float uLightTheme; // 1 for the light theme
uniform float uSigma;      // Light spot length along the perimeter in pixels
uniform float uSpread;     // Characteristic glow falloff radius in pixels
uniform float uGlow;
uniform float uIdle;       // Idle glow intensity
uniform float uSpectrum;
uniform float uShimmer;
uniform float uFade;       // Distance at which the glow becomes fully transparent
uniform float uN;          // Number of palette colors
uniform vec3  uColors[MAX_COLORS];

const float TAU = 6.2831853;

// Signed distance to a 2r-sided square centered at the origin.
float sdSquare(vec2 p, float r) {
  vec2 d = abs(p) - vec2(r);
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// Closed palette: linear interpolation between colors around the cycle.
vec3 palette(float t) {
  float x = t * uN;
  vec3 c = vec3(0.0);
  for (int i = 0; i < MAX_COLORS; i++) {
    if (float(i) >= uN) break;
    float d = abs(mod(x - float(i) + uN * 0.5, uN) - uN * 0.5);
    c += uColors[i] * max(0.0, 1.0 - d);
  }
  return c;
}

void main() {
  vec2 frag = gl_FragCoord.xy / uDpr;           // CSS pixels, origin at bottom-left
  vec2 p = frag - 0.5 * uRes;                   // Relative to center, Y-up
  vec2 q = p;
  float d = sdSquare(q, uR);

  // Outward normal toward the nearest side.
  vec2 e = vec2(0.75, 0.0);
  vec2 n = vec2(
    sdSquare(q + e.xy, uR) - sdSquare(q - e.xy, uR),
    sdSquare(q + e.yx, uR) - sdSquare(q - e.yx, uR)
  );
  n /= max(length(n), 1e-4);

  // Falloff profile from the border: a dense core and a very soft long tail.
  float dist = max(d, 0.0);
  float s = uSpread;
  float profile = 0.50 * exp(-dist / (s * 0.12))
                + 0.30 * exp(-dist / (s * 0.45))
                + 0.28 * exp(-dist / (s * 1.20))
                + 0.16 * exp(-dist / (s * 3.00));

  // At rest, the light accent moves along the perimeter with uAnchor.
  vec2 Lr = vec2(sin(uRestAngle), cos(uRestAngle));
  float litRest = mix(0.3, 1.0, smoothstep(-0.55, 0.95, dot(n, Lr)));
  vec2 da = p - uAnchor;
  float idleSpot = exp(-dot(da, da) / (2.0 * (uSigma * 0.55) * (uSigma * 0.55)));
  float idle = uIdle * uIdleBlend * (1.0 - uProx) * litRest * (0.35 + 0.65 * idleSpot);

  // Pointer mode: light exists only around the perimeter point nearest the cursor
  // and only on sides facing the cursor.
  vec2 Lp = vec2(sin(uAngle), cos(uAngle));
  float facing = smoothstep(-0.15, 0.9, dot(n, Lp));
  float spot = exp(-dot(da, da) / (2.0 * uSigma * uSigma));
  float local = uProx * mix(spot * facing, 0.38, uInside);

  vec2 idleDa = p - uIdleAnchor;
  vec2 idleDirection = vec2(sin(uIdleAngle), cos(uIdleAngle));
  float idleFacing = smoothstep(-0.15, 0.9, dot(n, idleDirection));
  float idleCursorSpot = exp(-dot(idleDa, idleDa) / (2.0 * uSigma * uSigma));
  float idleCursor = uIdleBlend * uIdleProx * idleCursorSpot * idleFacing;
  local += idleCursor;

  for (int i = 0; i < 14; i++) {
    vec4 cursor = uIdleCursors[i];
    vec2 cursorDa = p - cursor.xy;
    vec2 cursorDirection = vec2(sin(cursor.z), cos(cursor.z));
    float cursorFacing = smoothstep(-0.15, 0.9, dot(n, cursorDirection));
    float cursorSpot = exp(-dot(cursorDa, cursorDa) / (2.0 * uSigma * uSigma));
    local += uIdleBlend * cursor.w * cursorSpot * cursorFacing;
  }

  // Angle around the centroid, used for shimmer and spectral tint.
  float a = atan(q.x, q.y);
  float shimmer = 1.0 + uShimmer * mix(2.5, 5.0, uInside) * (
    0.6 * sin(a * 5.0 + uTime * 0.7) +
    0.4 * sin(a * 9.0 - uTime * 1.1)
  );

  float glow = profile * (idle + 1.6 * local) * uGlow;

  // Thin outline: barely visible at rest and brighter near the cursor.
  glow += exp(-abs(d) / 0.8) * (0.1 + 0.35 * idle + 0.9 * local) * uGlow;
  glow *= shimmer;

  // Fade the glow by distance from the shape. It reaches exactly zero at the canvas
  // edge, so the rectangular boundaries remain invisible.
  glow *= 1.0 - smoothstep(uFade * 0.25, uFade, dist);

  // White core; at the edge, the light slightly splits into a spectrum.
  float t = fract(a / TAU * 2.0 + 0.5 + dist / (s * 6.0) + uTime * 0.012);
  vec3 spec = mix(palette(t), vec3(1.0), 0.1);
  float fringe = smoothstep(0.0, 1.0, dist / (s * 1.6));
  float tint = clamp(uSpectrum * uProx * spot * (0.25 + 0.75 * fringe) * 1.2, 0.0, 1.0);
  vec3 col = mix(vec3(0.93, 0.95, 1.0), spec, tint);

  // Soft bloom-style saturation.
  vec3 c = 1.0 - exp(-col * glow * 1.8);

  // Opaque square surface with antialiased edges.
  float inside = 1.0 - smoothstep(-0.6, 0.6, d);
  c *= 1.0 - inside;

  // Dithering against banding in the wide gradient.
  float peak = max(c.r, max(c.g, c.b));
  float noise = (hash(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5) * (1.5 / 255.0);
  c = max(c + noise * smoothstep(0.0, 0.03, peak), 0.0);

  // Premultiplied alpha: the glow composites over the dark page background.
  float alpha = inside + (1.0 - inside) * max(c.r, max(c.g, c.b));
  vec3 outsideColor = mix(c, vec3(0.0), uLightTheme);
  vec3 surfaceColor = vec3(0.0);
  gl_FragColor = vec4(mix(outsideColor, surfaceColor, inside), alpha);
}