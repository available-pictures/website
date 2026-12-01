import React from "react";

import {
  clamp,
  createResources,
  lerpAngle,
  nearestOnSquare,
  packColors,
  pointOnSquare,
  smoothstep,
} from "../lib";
import {
  COMPACT_GLOW_SCALE,
  COMPACT_VIEWPORT_QUERY,
  CROSSFADE,
  DEG,
  GLOW_SPOT_RADIUS_SCALE,
  IDLE_CURSOR_INTENSITIES,
  IDLE_CURSOR_OFFSETS,
  POINTER_GLOW_FLOOR,
  POINTER_GLOW_TAIL,
  SPECTRUM,
  type Config,
  type LogoProps,
} from "../model";
import { StaticFrame } from "./StaticFrame";

/**
 * Renders a responsive WebGL logo with a cursor-reactive glow.
 *
 * @param props - Logo geometry, palette, and glow configuration.
 * @returns The logo markup, including an SSR-safe static first frame.
 */
export function Logo({
  size = 270,
  initialLightTheme = false,
  spread = (size * 44) / 270,
  effectRadius = (size * 280) / (270 * GLOW_SPOT_RADIUS_SCALE),
  glowIntensity = 0.9,
  idleGlow = 0.22,
  spectrum = 0.25,
  colors = SPECTRUM,
  shimmer = 0.08,
  restAngle = 180,
  className,
  style,
}: LogoProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const scheduleRef = React.useRef<(() => void) | null>(null);

  const [supported, setSupported] = React.useState(true);
  const [ready, setReady] = React.useState(false);
  const [lightTheme, setLightTheme] = React.useState(initialLightTheme);
  const [compactViewport, setCompactViewport] = React.useState(false);

  const height = size;
  const responsiveScale = compactViewport ? COMPACT_GLOW_SCALE : 1;
  const responsiveSpread = spread * responsiveScale;
  const responsiveEffectRadius = effectRadius * responsiveScale;
  const pad = Math.round(responsiveSpread * 5);
  const packed = React.useMemo(() => packColors(colors), [colors]);

  const configRef = React.useRef<Config>(null as unknown as Config);
  const config = React.useMemo<Config>(
    () => ({
      size,
      height,
      pad,
      spread: responsiveSpread,
      effectRadius: responsiveEffectRadius,
      glowIntensity,
      idleGlow,
      spectrum,
      shimmer,
      restAngle,
      colorData: packed.data,
      colorCount: packed.count,
    }),
    [
      size,
      height,
      pad,
      responsiveSpread,
      responsiveEffectRadius,
      glowIntensity,
      idleGlow,
      spectrum,
      shimmer,
      restAngle,
      packed,
    ],
  );

  React.useEffect(() => {
    configRef.current = config;
  }, [config]);

  React.useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;

    if (!container || !canvas) {
      return;
    }

    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      powerPreference: "low-power",
    });

    if (!gl) {
      queueMicrotask(() => {
        if (canvas.isConnected) {
          setSupported(false);
        }
      });
      return;
    }

    let resources = createResources(gl);

    if (!resources) {
      queueMicrotask(() => {
        if (canvas.isConnected) {
          setSupported(false);
        }
      });
      return;
    }

    const initial = configRef.current;

    const state = {
      pointerX: 0,
      pointerY: 0,
      hasPointer: false,

      prox: 0,
      inside: 0,
      anchorX: 0,
      anchorY: initial.height / 2,
      angle: initial.restAngle,
      idleProgress: 0,
      idleOrbit: 0,
      wasInteracting: false,
      idleAnchorX: 0,
      idleAnchorY: initial.height / 2,
      idleAngle: initial.restAngle,
      idleBlend: 1,

      dirty: false,
      lastTime: 0,
    };

    const startTime = performance.now();
    const idlePhase = Math.random() * Math.PI * 2;
    const idlePhaseOffset = 0.12 + Math.random() * 0.28;
    const idleCursorData = new Float32Array(IDLE_CURSOR_OFFSETS.length * 4);

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = reducedQuery.matches;
    let visible = true;
    let notifiedReady = false;
    let rafId = 0;
    let touchEndTimeout = 0;
    let touchSelectionActive = false;
    let isLightTheme = document.documentElement.classList.contains("light");

    const isNearGlow = (x: number, y: number) => {
      const rect = container.getBoundingClientRect();
      const scale = rect.width > 0 ? rect.width / configRef.current.size : 1;
      const margin = configRef.current.pad * scale;

      return (
        x >= rect.left - margin &&
        x <= rect.right + margin &&
        y >= rect.top - margin &&
        y <= rect.bottom + margin
      );
    };

    const isBlockingOverlay = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        return false;
      }

      if (target.closest('[aria-modal="true"], dialog[open]')) {
        return true;
      }

      const presentation = target.closest('[role="presentation"]');
      if (!presentation) {
        return false;
      }

      const rect = presentation.getBoundingClientRect();
      return rect.width >= window.innerWidth * 0.8 && rect.height >= window.innerHeight * 0.8;
    };

    const updatePointer = (event: PointerEvent) => {
      window.clearTimeout(touchEndTimeout);
      touchEndTimeout = 0;

      if (isBlockingOverlay(event.target)) {
        touchSelectionActive = false;
        state.hasPointer = false;
        state.dirty = true;
        schedule();
        return;
      }

      state.pointerX = event.clientX;
      state.pointerY = event.clientY;
      state.hasPointer = true;
      state.dirty = true;
      schedule();
    };

    const frame = (now: number) => {
      rafId = 0;

      if (!resources || !visible || document.hidden) {
        return;
      }

      const cfg = configRef.current;
      const rect = container.getBoundingClientRect();
      const scale = rect.width > 0 ? rect.width / cfg.size : 1;
      const sceneSize = cfg.size * scale;
      const sceneHeight = cfg.height * scale;
      const scenePad = cfg.pad * scale;
      const sceneSpread = cfg.spread * scale;
      const sceneEffectRadius = cfg.effectRadius * scale;
      const sceneGlowRadius = sceneEffectRadius * GLOW_SPOT_RADIUS_SCALE;

      /* Size the buffer for the current device pixel ratio. */
      const dprRaw = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = sceneSize + scenePad * 2;
      const cssH = sceneHeight + scenePad * 2;
      const bufW = Math.round(cssW * dprRaw);
      const bufH = Math.round(cssH * dprRaw);

      if (canvas.width !== bufW || canvas.height !== bufH) {
        canvas.width = bufW;
        canvas.height = bufH;
        gl.viewport(0, 0, bufW, bufH);
      }

      const dt = state.lastTime > 0 ? Math.min((now - state.lastTime) / 1000, 0.064) : 1 / 60;
      state.lastTime = now;
      /* Animation targets. At rest, the light travels clockwise around the perimeter. */
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      let targetProx = 0;
      let pointerProx = 0;
      let targetX = state.anchorX;
      let targetY = state.anchorY;
      let targetAngle = state.angle;
      let targetInside = 0;
      let interacting = false;
      let idleCursorProx = 0;
      let idleCursorX = state.idleAnchorX;
      let idleCursorY = state.idleAnchorY;
      let idleCursorAngle = state.idleAngle;
      idleCursorData.fill(0);

      if (state.hasPointer) {
        const x = state.pointerX - cx;
        const y = -(state.pointerY - cy);

        const near = nearestOnSquare(x, y, sceneSize, sceneHeight);

        targetX = near.x;
        targetY = near.y;
        const distanceRatio = near.distance / sceneEffectRadius;
        const baseProximity = smoothstep(clamp(1 - distanceRatio, 0, 1));
        const edgeFade = smoothstep(
          clamp((1 + POINTER_GLOW_TAIL - distanceRatio) / POINTER_GLOW_TAIL, 0, 1),
        );
        targetProx = Math.max(baseProximity, POINTER_GLOW_FLOOR * edgeFade);
        pointerProx = targetProx;
        interacting = distanceRatio < 1 + POINTER_GLOW_TAIL;
        targetInside = near.inside ? 1 : 0;

        // Point the light from the perimeter toward the cursor. At the border,
        // extend the accent from the square center toward the exterior.
        let dx = x - near.x;
        let dy = y - near.y;

        if (near.distance < 0.5) {
          dx = near.x;
          dy = near.y;
        }

        targetAngle = (Math.atan2(dx, dy) / DEG + 360) % 360;
      }

      if (state.wasInteracting && !interacting && cfg.idleGlow > 0) {
        const x = state.pointerX - cx;
        const y = -(state.pointerY - cy);
        const exitAnchor = nearestOnSquare(x, y, sceneSize, sceneHeight);
        const exitOrbit = Math.atan2(exitAnchor.x, exitAnchor.y);
        state.idleOrbit = exitOrbit - idlePhase;
      }
      state.wasInteracting = interacting;

      if (!reduced && cfg.idleGlow > 0 && !interacting) {
        state.idleProgress = (state.idleProgress + dt / 12) % 1;
        state.idleOrbit += dt * 0.34;
      }

      if (cfg.idleGlow > 0) {
        const orbitRadius = (sceneSize * Math.SQRT2) / 2 + Math.max(sceneSpread * 0.7, 18 * scale);
        const primaryOrbit = idlePhase + state.idleOrbit;
        const findIdleCursor = (orbit: number) => {
          const cursorX = Math.sin(orbit) * orbitRadius;
          const cursorY = Math.cos(orbit) * orbitRadius;
          const near = nearestOnSquare(cursorX, cursorY, sceneSize, sceneHeight);
          let dx = cursorX - near.x;
          let dy = cursorY - near.y;

          if (near.distance < 0.5) {
            dx = near.x;
            dy = near.y;
          }

          return {
            x: near.x,
            y: near.y,
            angle: (Math.atan2(dx, dy) / DEG + 360) % 360,
            proximity: smoothstep(clamp(1 - near.distance / sceneGlowRadius, 0, 1)),
          };
        };

        const primaryCursor = findIdleCursor(primaryOrbit - idlePhaseOffset / 2);
        const secondaryCursor = findIdleCursor(primaryOrbit + idlePhaseOffset / 2);

        idleCursorX = secondaryCursor.x;
        idleCursorY = secondaryCursor.y;
        idleCursorAngle = secondaryCursor.angle;
        idleCursorProx = secondaryCursor.proximity * 0.16;
        IDLE_CURSOR_OFFSETS.forEach((offset, index) => {
          const cursor = findIdleCursor(primaryOrbit + offset);
          const dataOffset = index * 4;

          idleCursorData[dataOffset] = cursor.x;
          idleCursorData[dataOffset + 1] = cursor.y;
          idleCursorData[dataOffset + 2] = cursor.angle * DEG;
          idleCursorData[dataOffset + 3] = cursor.proximity * IDLE_CURSOR_INTENSITIES[index];
        });

        if (!interacting) {
          targetX = primaryCursor.x;
          targetY = primaryCursor.y;
          targetAngle = primaryCursor.angle;
          targetProx = primaryCursor.proximity * 0.28;
        }
      } else if (!interacting) {
        const idleAnchor = pointOnSquare(state.idleProgress, sceneSize, sceneHeight);
        targetX = idleAnchor.x;
        targetY = idleAnchor.y;
      }

      /*
       * Frame-rate-independent exponential smoothing.
       * The light rises quickly and fades slowly like an afterglow.
       */
      const kProx = 1 - Math.exp(-dt * (targetProx > state.prox ? 7 : 3));
      const kPos = 1 - Math.exp(-dt * 14);
      const kAngle = 1 - Math.exp(-dt * 10);
      const kInside = 1 - Math.exp(-dt * 6);
      const targetIdleBlend = 1 - smoothstep(clamp(pointerProx / POINTER_GLOW_FLOOR, 0, 1));
      const kIdleBlend = 1 - Math.exp(-dt * 3.5);

      state.prox += (targetProx - state.prox) * kProx;
      state.inside += (targetInside - state.inside) * kInside;
      state.idleBlend += (targetIdleBlend - state.idleBlend) * kIdleBlend;
      state.anchorX += (targetX - state.anchorX) * kPos;
      state.anchorY += (targetY - state.anchorY) * kPos;
      state.angle = lerpAngle(state.angle, targetAngle, kAngle);
      state.idleAnchorX += (idleCursorX - state.idleAnchorX) * kPos;
      state.idleAnchorY += (idleCursorY - state.idleAnchorY) * kPos;
      state.idleAngle = lerpAngle(state.idleAngle, idleCursorAngle, kAngle);

      if (Math.abs(targetProx - state.prox) < 0.001) {
        state.prox = targetProx;
      }
      if (Math.abs(targetInside - state.inside) < 0.001) {
        state.inside = targetInside;
      }
      if (Math.abs(targetIdleBlend - state.idleBlend) < 0.001) {
        state.idleBlend = targetIdleBlend;
      }

      if (Math.hypot(targetX - state.anchorX, targetY - state.anchorY) < 0.05) {
        state.anchorX = targetX;
        state.anchorY = targetY;
      }

      const angleDelta = Math.abs(((targetAngle - state.angle + 540) % 360) - 180);

      if (angleDelta < 0.05) {
        state.angle = targetAngle;
      }

      /* Rendering. */
      const { loc } = resources;
      const time = reduced ? 0 : (now - startTime) / 1000;

      gl.uniform2f(loc.uRes, cssW, cssH);
      gl.uniform1f(loc.uDpr, bufW / cssW);
      gl.uniform1f(loc.uR, sceneSize / 2);
      gl.uniform1f(loc.uTime, time);
      gl.uniform1f(loc.uAngle, state.angle * DEG);
      gl.uniform1f(loc.uRestAngle, (cfg.restAngle + state.idleProgress * 360) * DEG);
      gl.uniform2f(loc.uAnchor, state.anchorX, state.anchorY);
      gl.uniform1f(loc.uIdleAngle, state.idleAngle * DEG);
      gl.uniform2f(loc.uIdleAnchor, state.idleAnchorX, state.idleAnchorY);
      gl.uniform1f(loc.uIdleProx, idleCursorProx);
      gl.uniform4fv(loc.uIdleCursors, idleCursorData);
      gl.uniform1f(loc.uIdleBlend, state.idleBlend);
      gl.uniform1f(loc.uProx, state.prox);
      gl.uniform1f(loc.uInside, state.inside);
      gl.uniform1f(loc.uLightTheme, isLightTheme ? 1 : 0);
      gl.uniform1f(loc.uSigma, Math.max(sceneGlowRadius * 0.36, 8 * scale));
      gl.uniform1f(loc.uSpread, Math.max(sceneSpread, scale));
      gl.uniform1f(loc.uGlow, cfg.glowIntensity);
      gl.uniform1f(loc.uIdle, cfg.idleGlow);
      gl.uniform1f(loc.uSpectrum, cfg.spectrum);
      gl.uniform1f(loc.uShimmer, cfg.shimmer);
      gl.uniform1f(loc.uFade, Math.max(scenePad, scale));
      gl.uniform1f(loc.uN, cfg.colorCount);
      gl.uniform3fv(loc.uColors, cfg.colorData);

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // The first frame is ready: fade the WebGL scene over the SSR fallback.
      if (!notifiedReady) {
        notifiedReady = true;
        setReady(true);
      }

      const settled =
        !state.dirty &&
        state.prox === targetProx &&
        state.inside === targetInside &&
        state.idleBlend === targetIdleBlend &&
        state.anchorX === targetX &&
        state.anchorY === targetY &&
        state.angle === targetAngle;

      state.dirty = false;

      const animated =
        !reduced &&
        ((cfg.idleGlow > 0 && !interacting) ||
          (cfg.shimmer > 0 && (state.prox > 0 || targetProx > 0)));

      if (animated || !settled) {
        rafId = requestAnimationFrame(frame);
      }
    };

    const schedule = () => {
      if (rafId || !resources) {
        return;
      }

      state.lastTime = 0;
      rafId = requestAnimationFrame(frame);
    };

    scheduleRef.current = schedule;

    const handlePointerLeave = () => {
      window.clearTimeout(touchEndTimeout);
      touchEndTimeout = 0;
      state.hasPointer = false;
      state.dirty = true;
      schedule();
    };

    const handlePointerEnd = (event: PointerEvent) => {
      if (event.pointerType === "mouse") {
        return;
      }

      if (event.type === "pointercancel") {
        touchSelectionActive = false;
        handlePointerLeave();
        return;
      }

      window.clearTimeout(touchEndTimeout);
      touchEndTimeout = window.setTimeout(() => {
        touchSelectionActive = false;
        handlePointerLeave();
      }, 350);
    };

    const handlePointerMove = (event: PointerEvent) => updatePointer(event);
    const handlePointerDown = (event: PointerEvent) => {
      touchSelectionActive =
        event.pointerType !== "mouse" && isNearGlow(event.clientX, event.clientY);
      updatePointer(event);
    };
    const handleContextMenu = (event: MouseEvent) => {
      if (touchSelectionActive && isNearGlow(event.clientX, event.clientY)) {
        event.preventDefault();
      }
    };
    const handleSelectStart = (event: Event) => {
      if (touchSelectionActive && isNearGlow(state.pointerX, state.pointerY)) {
        event.preventDefault();
      }
    };

    const handleViewportChange = () => {
      state.dirty = true;
      schedule();
    };

    const handleVisibility = () => {
      if (!document.hidden) {
        schedule();
      }
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      reduced = event.matches;
      state.dirty = true;
      schedule();
    };

    const overlayObserver = new MutationObserver(() => {
      if (!state.hasPointer) {
        return;
      }

      const element = document.elementFromPoint(state.pointerX, state.pointerY);
      if (isBlockingOverlay(element)) {
        handlePointerLeave();
      }
    });

    const themeObserver = new MutationObserver(() => {
      isLightTheme = document.documentElement.classList.contains("light");
      setLightTheme(isLightTheme);
      state.dirty = true;
      schedule();
    });

    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    overlayObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["role", "aria-modal", "open"],
      childList: true,
      subtree: true,
    });

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      resources = null;

      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handleContextRestored = () => {
      resources = createResources(gl);
      state.dirty = true;
      schedule();
    };

    // The glow extends beyond the container, so reserve extra observation area.
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          schedule();
        }
      },
      { rootMargin: "240px" },
    );
    const resizeObserver = new ResizeObserver(() => schedule());

    observer.observe(container);
    resizeObserver.observe(container);

    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", handlePointerEnd, { passive: true });
    window.addEventListener("pointercancel", handlePointerEnd, { passive: true });
    window.addEventListener("contextmenu", handleContextMenu, true);
    window.addEventListener("selectstart", handleSelectStart, true);
    window.addEventListener("scroll", handleViewportChange, { passive: true, capture: true });
    window.addEventListener("resize", handleViewportChange, { passive: true });
    window.addEventListener("blur", handlePointerLeave);
    document.addEventListener("pointerleave", handlePointerLeave);
    document.addEventListener("visibilitychange", handleVisibility);
    reducedQuery.addEventListener("change", handleMotionChange);
    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);

    schedule();

    return () => {
      scheduleRef.current = null;
      observer.disconnect();
      resizeObserver.disconnect();
      overlayObserver.disconnect();
      themeObserver.disconnect();

      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerEnd);
      window.removeEventListener("pointercancel", handlePointerEnd);
      window.removeEventListener("contextmenu", handleContextMenu, true);
      window.removeEventListener("selectstart", handleSelectStart, true);
      window.removeEventListener("scroll", handleViewportChange, true);
      window.removeEventListener("resize", handleViewportChange);
      window.removeEventListener("blur", handlePointerLeave);
      document.removeEventListener("pointerleave", handlePointerLeave);
      document.removeEventListener("visibilitychange", handleVisibility);
      reducedQuery.removeEventListener("change", handleMotionChange);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);

      if (rafId) {
        cancelAnimationFrame(rafId);
      }
      window.clearTimeout(touchEndTimeout);

      if (resources) {
        gl.deleteBuffer(resources.buffer);
        gl.deleteProgram(resources.program);
      }
    };
  }, []);

  React.useEffect(() => {
    const media = window.matchMedia(COMPACT_VIEWPORT_QUERY);
    const updateViewport = () => setCompactViewport(media.matches);

    updateViewport();
    media.addEventListener("change", updateViewport);

    return () => media.removeEventListener("change", updateViewport);
  }, []);

  // The idle animation loop is stopped, so redraw explicitly when props change.
  React.useEffect(() => {
    scheduleRef.current?.();
  }, [
    size,
    responsiveSpread,
    responsiveEffectRadius,
    glowIntensity,
    idleGlow,
    spectrum,
    shimmer,
    restAngle,
    packed,
  ]);

  const containerStyle: React.CSSProperties = {
    position: "relative",
    width: "100%",
    minWidth: 128,
    maxWidth: `min(${size}px, calc(100vw - 2rem), 50vh)`,
    aspectRatio: "1 / 1",
    userSelect: "none",
    WebkitUserSelect: "none",
    WebkitTouchCallout: "none",
    ...style,
  };

  return (
    <div ref={containerRef} className={className} style={containerStyle}>
      {/* Static first frame: included in SSR markup and retained as a WebGL fallback. */}
      <StaticFrame
        size={size}
        height={height}
        pad={pad}
        spread={responsiveSpread}
        idleGlow={idleGlow}
        restAngle={restAngle}
        lightTheme={lightTheme}
        style={{ opacity: ready ? 0 : 1, transition: CROSSFADE }}
      />

      {supported && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{
            position: "absolute",
            left: `${(-pad / size) * 100}%`,
            top: `${(-pad / height) * 100}%`,
            width: `${((size + pad * 2) / size) * 100}%`,
            height: `${((height + pad * 2) / height) * 100}%`,
            pointerEvents: "none",
            opacity: ready ? 1 : 0,
            transition: CROSSFADE,
          }}
        />
      )}
    </div>
  );
}

/** Default export for the cursor-reactive branding logo. */
export default Logo;
