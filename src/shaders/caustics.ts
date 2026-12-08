/**
 * Golden caustic shimmer backdrop.
 * The vertex shader writes straight to clip space, so the quad always fills
 * the screen behind the jewel, whatever the camera does.
 */
export const causticVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

export const causticFragment = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec2 uMouse;       // -1..1
  uniform vec2 uResolution;  // pixels
  uniform float uIntensity;
  uniform vec3 uBase;        // velvet obsidian
  uniform vec3 uGold;        // brushed champagne
  varying vec2 vUv;

  // Interference of drifting light filaments, like sun through water in a gold bowl.
  float causticField(vec2 p, float t) {
    vec2 q = p;
    float acc = 0.0;
    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      q += 0.32 * vec2(
        sin(q.y * 1.9 + t * 0.55 + fi * 1.3),
        cos(q.x * 1.6 - t * 0.47 + fi * 2.1)
      );
      float line = abs(sin(q.x * 2.3 + q.y * 1.7 + t * 0.25 + fi));
      acc += 0.06 / (0.06 + line);
    }
    return acc * 0.25;
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(41.31, 289.17))) * 43758.5453);
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 uv = vUv;
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * 2.4;

    float t = uTime * 0.6;
    p += uMouse * 0.12;

    float c = causticField(p, t);
    c = pow(c, 2.6);

    // Soft key-light pool that follows the cursor.
    vec2 m = uMouse * vec2(aspect, 1.0) * 0.45;
    float pool = exp(-2.2 * dot((uv - 0.5) * vec2(aspect, 1.0) * 2.0 - m, (uv - 0.5) * vec2(aspect, 1.0) * 2.0 - m));

    // Vignette keeps the edges in deep velvet.
    float vig = smoothstep(1.35, 0.15, length((uv - 0.5) * vec2(aspect * 0.9, 1.0) * 1.6));

    vec3 col = uBase;
    col += uGold * c * 0.22 * uIntensity * vig;
    col += uGold * pool * 0.07 * uIntensity;

    // Film grain so the gradient never bands.
    col += (hash(uv * uResolution + uTime) - 0.5) * 0.012;

    gl_FragColor = vec4(col, 1.0);
  }
`;
