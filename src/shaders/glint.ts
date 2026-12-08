/** Cursor-reactive metallic glint sweep for product cards (raw WebGL1). */
export const glintVertex = /* glsl */ `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

export const glintFragment = /* glsl */ `
  precision mediump float;

  uniform vec2 uMouse;      // 0..1 in card space
  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uStrength;  // 0..1 hover fade
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    vec2 uv = vUv;
    uv.y = 1.0 - uv.y;
    float aspect = uResolution.x / max(uResolution.y, 1.0);

    // A diagonal band whose centre tracks the cursor.
    vec2 dir = normalize(vec2(1.0, -0.62));
    vec2 p = (uv - uMouse) * vec2(aspect, 1.0);
    float d = dot(p, dir);

    // Gaussian falloff (x*x, never pow() on a negative base, which is undefined in GLSL).
    float dc = d * 9.0;
    float dh = d * 3.2;
    float core = exp(-dc * dc);
    float halo = exp(-dh * dh) * 0.22;

    // Brushed-metal streaks running along the band.
    float along = dot(p, vec2(-dir.y, dir.x));
    float streak = 0.75 + 0.25 * sin(along * 140.0 + hash(vec2(floor(along * 140.0), 1.0)) * 6.28);

    // Tiny specular sparkles near the cursor.
    vec2 cell = floor(uv * uResolution / 6.0);
    float sparkle = step(0.985, hash(cell + floor(uTime * 6.0)));
    float near = exp(-8.0 * length(p));

    float light = (core * streak + halo) + sparkle * near * 0.9;
    vec3 champagne = vec3(0.98, 0.90, 0.66);
    vec3 white = vec3(1.0, 0.99, 0.96);
    vec3 col = mix(champagne, white, core);

    float alpha = clamp(light * uStrength * 0.5, 0.0, 1.0);
    gl_FragColor = vec4(col * alpha, alpha);
  }
`;
