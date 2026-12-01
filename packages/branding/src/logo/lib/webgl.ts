import { FRAGMENT, UNIFORMS, VERTEX } from "./shaders";

import type { UniformName } from "./shaders";

/** WebGL resources required to render the cursor glow. */
export interface GLResources {
  program: WebGLProgram;
  buffer: WebGLBuffer | null;
  loc: Record<UniformName, WebGLUniformLocation | null>;
}

/**
 * Compiles a WebGL shader source and reports shader errors to the console.
 *
 * @param gl - Active WebGL rendering context.
 * @param type - Shader type, such as `gl.VERTEX_SHADER`.
 * @param source - GLSL source text.
 * @returns The compiled shader, or null when compilation fails.
 */
export function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) {
    return null;
  }

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error("[Logo] shader error:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }

  return shader;
}

/**
 * Creates the shader program, geometry buffer, and uniform locations.
 *
 * @param gl - Active WebGL rendering context.
 * @returns Ready-to-use resources, or null when setup fails.
 */
export function createResources(gl: WebGLRenderingContext): GLResources | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();

  if (!vs || !fs || !program) {
    return null;
  }

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error("[Logo] link error:", gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }

  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

  const aPos = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  gl.clearColor(0, 0, 0, 0);

  const loc = {} as Record<UniformName, WebGLUniformLocation | null>;
  for (const name of UNIFORMS) {
    loc[name] = gl.getUniformLocation(program, name);
  }

  return { program, buffer, loc };
}
