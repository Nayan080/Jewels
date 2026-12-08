"use client";

export const fullscreenVertex = /* glsl */ `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export interface FullscreenProgram {
  gl: WebGLRenderingContext;
  canvas: HTMLCanvasElement;
  uniform: (name: string) => WebGLUniformLocation | null;
  draw: () => void;
  dispose: () => void;
}

/**
 * Creates a canvas inside `host` with a single full-screen fragment shader.
 * The canvas is created imperatively so every mount owns a fresh context
 * (safe with React StrictMode's mount/unmount/mount cycle).
 */
export function createFullscreenProgram(
  host: HTMLElement,
  fragment: string,
  options: WebGLContextAttributes = {},
): FullscreenProgram | null {
  const canvas = document.createElement("canvas");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  host.appendChild(canvas);
  const gl = canvas.getContext("webgl", { antialias: false, depth: false, stencil: false, ...options });
  if (!gl) {
    canvas.remove();
    return null;
  }
  const vs = compile(gl, gl.VERTEX_SHADER, fullscreenVertex);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragment);
  const program = vs && fs ? gl.createProgram() : null;
  if (!vs || !fs || !program) {
    canvas.remove();
    return null;
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    canvas.remove();
    return null;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, "aPosition");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  return {
    gl,
    canvas,
    uniform: (name) => gl.getUniformLocation(program, name),
    draw: () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4),
    dispose: () => {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    },
  };
}

/** Resize a canvas to its CSS box times `scale`; returns true if it changed. */
export function fitCanvas(canvas: HTMLCanvasElement, scale: number) {
  const w = Math.max(1, Math.round(canvas.clientWidth * scale));
  const h = Math.max(1, Math.round(canvas.clientHeight * scale));
  if (canvas.width === w && canvas.height === h) return false;
  canvas.width = w;
  canvas.height = h;
  return true;
}
