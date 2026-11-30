/**
 * Pure WebGL2 GLSL ES 3.00 fullscreen single-triangle renderer for the 26-second
 * Tang-Song Wuxia & Ink-Wash Landscape Story Prologue (zero external 3D deps),
 * with EMA adaptive resolution scaling and a graceful Canvas2D fallback.
 */

export interface PrologueRenderState {
  t: number;            // Canonical timeline seconds [0..26]
  realTime: number;     // Continuous wall seconds for subtle drift/dither
  ptrX: number;         // Smoothed pointer X [0..1]
  ptrY: number;         // Smoothed pointer Y [0..1]
  clickU: number;       // Last interactive tap U [0..1]
  clickV: number;       // Last interactive tap V [0..1]
  clickPulse: number;   // Decaying ripple energy [0..1]
  holdWeight: number;   // Co-breathing hold slow-time weight [0..1]
}

const VERT_SRC = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const FRAG_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 oColor;

uniform vec2 uRes;
uniform float uT;
uniform float uRealT;
uniform vec2 uPtr;
uniform vec2 uClick;
uniform float uClickPulse;
uniform float uHold;

const float PI = 3.14159265359;
const float GOLDEN_ANGLE = 2.399963229728653;

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 hash21(float p) {
  vec3 p3 = fract(vec3(p) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(
    mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  float a = 0.52;
  float s = 0.0;
  mat2 m = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    s += a * vnoise(p);
    p = m * p * 2.05 + vec2(1.7, 3.1);
    a *= 0.5;
  }
  return s;
}

float ridgedFbm(vec2 p) {
  float a = 0.54;
  float s = 0.0;
  mat2 m = mat2(0.82, 0.57, -0.57, 0.82);
  for (int i = 0; i < 3; i++) {
    float n = 1.0 - abs(vnoise(p) * 2.0 - 1.0);
    s += a * n * n;
    p = m * p * 2.12 + vec2(4.3, 1.9);
    a *= 0.5;
  }
  return s;
}

vec3 toLin(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}

vec3 toSrgb(vec3 c) {
  c = max(c, 0.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

// Blender AgX filmic tone mapper (from cinematic-webgl-craft) — outputs display sRGB [0..1]
vec3 agxDefaultContrastApprox(vec3 x) {
  vec3 x2 = x * x;
  vec3 x4 = x2 * x2;
  return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;
}

vec3 agx(vec3 val) {
  const mat3 agx_mat = mat3(
    0.842479062253094, 0.0423282422610123, 0.0423756549057051,
    0.0784335999999992, 0.878468636469772, 0.0784336,
    0.0792237451477643, 0.0791661274605434, 0.879142973793104
  );
  const mat3 agx_mat_inv = mat3(
    1.19687900512017, -0.0528968517574562, -0.0529716355144438,
    -0.0980208811401368, 1.15190312990417, -0.0980434501171241,
    -0.0990297440797205, -0.0989611768448433, 1.15107367264116
  );
  val = max(val, vec3(0.0));
  val = agx_mat * val;
  val = clamp(log2(max(val, vec3(1e-6))), -12.47393, 4.026069);
  val = (val - (-12.47393)) / (4.026069 - (-12.47393));
  val = agxDefaultContrastApprox(val);
  val = agx_mat_inv * val;
  return clamp(val, 0.0, 1.0);
}

// --- ACT 0 (0.0 - 5.8s): Xuan Paper & Capillary Pine-Soot Ink Bloom ---
vec3 evalActPaper(vec2 uv, float asp, float t, vec2 cam, float ripple) {
  vec2 q = (uv - 0.5) * vec2(asp, 1.0) + cam * 0.035;
  float fiber = fbm(q * vec2(22.0, 8.5) + 1.3);
  float fine = vnoise(q * 95.0);
  // Subtle laid-paper horizontal rib lines, fwidth antialiased
  float ribCoord = uv.y * 130.0;
  float rib = smoothstep(0.0, max(fwidth(ribCoord), 0.15) * 2.0, abs(fract(ribCoord) - 0.5));
  vec3 paper = toLin(vec3(0.935, 0.886, 0.792));
  paper *= 0.93 + 0.08 * fiber + 0.03 * fine;
  paper *= 0.985 + 0.015 * rib;

  // Antique scroll-edge warm patina vignette
  float vig = 1.0 - 0.22 * dot(q * 0.82, q * 0.82);
  paper *= clamp(vig, 0.68, 1.0);

  // Subtle ghost ink-mountain watermark along bottom of Xuan scroll from frame 0
  float ghostRidge = 0.22 + 0.10 * ridgedFbm(vec2(q.x * 1.15 + 1.4, 2.3)) + 0.05 * sin(q.x * 2.2);
  float ghostMask = smoothstep(ghostRidge + 0.04, ghostRidge - 0.03, uv.y) * smoothstep(0.0, 0.22, uv.y);
  paper = mix(paper, toLin(vec3(0.76, 0.72, 0.63)), ghostMask * 0.36);

  // Early off-center calligraphic ink drop in upper-right margin at t = 0.25s (keeps center paper & top-right skip pill clean)
  float drop1P = smoothstep(0.25, 2.20, t);
  float warp = (fbm(q * 4.8 + vec2(t * 0.08, -t * 0.06)) - 0.5) * 0.18
             + (vnoise(q * 16.0 + 3.0) - 0.5) * 0.04;
  vec2 drop1Pos = vec2(0.46 * min(asp, 1.32), 0.15);
  float d1 = length(q - drop1Pos) + warp;
  float r1 = mix(-0.04, 0.25, pow(drop1P, 0.78));
  float ink1 = smoothstep(0.055, -0.045, d1 - r1) * smoothstep(0.24, 0.55, t);

  // Second sweeping pine-soot wash blooming swiftly across headline & scroll from t = 1.92s (synchronized with inkMode flip at 2.05s)
  float drop2P = smoothstep(1.92, 3.85, t);
  float d2 = length(q * vec2(0.56, 1.0) - vec2(-0.02, -0.01)) + warp * 0.95;
  float r2 = mix(-0.06, 1.52, pow(drop2P, 0.56));
  float ink2 = smoothstep(0.065, -0.055, d2 - r2) * smoothstep(1.90, 2.12, t);

  // Sweeping lower dry-brush mist stroke entering gently along bottom margin at t = 0.45s
  float strokeU = clamp((q.x + 0.85) / 1.7, 0.0, 1.0);
  float strokeY = -0.34 + 0.04 * sin(strokeU * 4.2 + 0.7);
  float strokeDist = abs(q.y - strokeY) + (fiber - 0.5) * 0.045;
  float strokeMask = smoothstep(0.042, 0.008, strokeDist)
                   * smoothstep(smoothstep(0.45, 2.2, t) + 0.06, smoothstep(0.45, 2.2, t) - 0.06, strokeU)
                   * smoothstep(0.45, 0.9, t);

  float inkBody = clamp(max(max(ink1 * 0.88, ink2), strokeMask * 0.58), 0.0, 1.0);
  float wetRim1 = exp(-abs(d1 - r1) * 22.0) * smoothstep(0.32, 1.10, t) * (1.0 - smoothstep(2.6, 3.8, t));
  float wetRim2 = exp(-abs(d2 - r2) * 18.0) * smoothstep(1.92, 2.24, t) * (1.0 - smoothstep(4.3, 5.5, t));
  float wetRim = clamp(max(wetRim1, wetRim2), 0.0, 1.0);

  // Deep pine-soot black + mineral azurite inner capillary texture
  float washTex = fbm(q * 3.8 + vec2(0.4, -t * 0.05));
  vec3 inkCore = mix(vec3(0.008, 0.015, 0.022), vec3(0.024, 0.072, 0.082), washTex * 0.9);
  vec3 inkHalo = vec3(0.075, 0.13, 0.135);

  vec3 col = mix(paper, inkCore, inkBody * 0.97);
  col = mix(col, inkHalo * 0.6, wetRim * 0.5);

  // Interactive ink-water ripple ring
  if (ripple > 0.001) {
    col = mix(col, vec3(0.025, 0.085, 0.095), ripple * 0.52);
  }
  return col;
}

// --- ACT 1 (5.8 - 12.2s): Wuxia Blue-Green & Ink-Wash Mountain Scroll (Qianli Jiangshan) ---
float mountainRidge(float x, float seed, float freq, float amp, float baseH, float peakShift) {
  float n1 = ridgedFbm(vec2(x * freq + seed * 3.7, seed * 1.9));
  float n2 = vnoise(vec2(x * freq * 2.4 - seed * 1.1, seed * 4.2));
  // Monumental Chinese karst / Song-scroll asymmetric summit envelope
  float summitA = exp(-pow((x - peakShift) * 1.45, 2.0)) * 0.42;
  float summitB = exp(-pow((x + peakShift * 1.2 + 0.55) * 1.7, 2.0)) * 0.30;
  float valley = 1.0 - 0.32 * exp(-pow((x - 0.32) * 1.9, 2.0));
  return baseH + amp * (0.64 * n1 + 0.24 * n2 + summitA + summitB) * valley;
}

vec3 evalLandscape(vec2 uv, float asp, float t, float scrollOff, vec2 cam, float nightMix, float ripple) {
  vec2 p = uv + cam * vec2(0.020, 0.012);
  float waterLine = 0.29;
  bool inWater = p.y < waterLine;
  vec2 sampleUv = p;
  if (inWater) {
    float depth = clamp((waterLine - p.y) / waterLine, 0.0, 1.0);
    float wave = sin(p.y * 175.0 + t * 2.4 + vnoise(p * vec2(12.0, 32.0)) * 4.5) * 0.0042 * (0.2 + depth);
    sampleUv = vec2(p.x + wave, waterLine + (waterLine - p.y) * 1.06);
  }

  // Sky dome: warm antique-silk dawn -> dramatic wuxia obsidian-indigo night
  float skyY = clamp((sampleUv.y - waterLine) / (1.0 - waterLine), 0.0, 1.0);
  vec3 dawnHorizon = vec3(1.18, 0.72, 0.34);
  vec3 dawnMid     = vec3(0.46, 0.44, 0.34);
  vec3 dawnZenith  = vec3(0.055, 0.165, 0.205);
  vec3 nightHorizon = vec3(0.024, 0.068, 0.095);
  vec3 nightZenith  = vec3(0.003, 0.007, 0.015);
  vec3 dawnSky = mix(dawnHorizon, dawnMid, smoothstep(0.0, 0.42, skyY));
  dawnSky = mix(dawnSky, dawnZenith, smoothstep(0.32, 1.0, skyY));
  vec3 nightSky = mix(nightHorizon, nightZenith, pow(skyY, 0.58));
  vec3 skyCol = mix(dawnSky, nightSky, nightMix);

  // Moon / low golden sun disc + atmospheric halo (upper right breathing valley)
  vec2 sunPos = vec2(0.70 - cam.x * 0.045, 0.75 - cam.y * 0.025);
  vec2 sunVec = (sampleUv - sunPos) * vec2(asp, 1.0);
  float sunD = length(sunVec);
  float sunDisc = smoothstep(0.052, 0.042, sunD);
  float sunHalo = exp(-sunD * 5.2) * 0.72 + exp(-sunD * 1.7) * 0.24;
  vec3 sunTint = mix(vec3(2.25, 1.48, 0.72), vec3(1.15, 1.38, 1.65), nightMix);
  skyCol += sunTint * (sunHalo * 0.48 + sunDisc * 1.45);

  // Drifting high ink clouds
  float hiCloud = fbm(vec2(sampleUv.x * asp * 1.35 + t * 0.022 + scrollOff * 0.18, sampleUv.y * 3.6));
  vec3 cloudTint = mix(vec3(0.92, 0.74, 0.48), vec3(0.075, 0.145, 0.185), nightMix);
  skyCol = mix(skyCol, cloudTint, smoothstep(0.50, 0.84, hiCloud) * smoothstep(0.10, 0.72, skyY) * 0.34);

  // 6 parallax Blue-Green & Pine-Soot mountain layers (far -> near)
  vec3 col = skyCol;
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float depth01 = fi / 5.0; // 0 = far misty peak, 1 = foreground pine-soot ink crag
    float par = 0.05 + depth01 * 0.32;
    float mx = (sampleUv.x - 0.5) * asp + scrollOff * par + cam.x * par * 0.24;
    float baseH = mix(0.45, 0.21, depth01);
    float amp = mix(0.32, 0.19, depth01);
    float freq = mix(0.62, 1.18, depth01);
    float peakShift = mix(-0.42, 0.58, mod(fi * 0.618, 1.0));
    float ridge = mountainRidge(mx, fi * 1.7 + 0.9, freq, amp, baseH, peakShift);

    // Foreground framing cliffs on left/right corners for layer 5
    if (i == 5) {
      float sideFrame = smoothstep(0.45, 1.05, abs((sampleUv.x - 0.5) * asp));
      ridge += sideFrame * 0.15;
    }

    // Analytic edge softening for painted brush silhouette
    float mask = smoothstep(ridge + 0.007, ridge - 0.005, sampleUv.y);
    if (mask > 0.001) {
      float crest = clamp((ridge - sampleUv.y) / max(0.05, amp * 0.9), 0.0, 1.0);
      float inkGrain = fbm(vec2(mx * 5.0, sampleUv.y * 13.0 + fi));

      // Qianli Jiangshan mineral azurite / malachite + deep pine-soot cliffs
      vec3 mtnFar  = mix(vec3(0.075, 0.20, 0.235), vec3(0.015, 0.044, 0.062), nightMix);
      vec3 mtnMid  = mix(vec3(0.022, 0.145, 0.155), vec3(0.007, 0.032, 0.046), nightMix);
      vec3 mtnNear = mix(vec3(0.006, 0.016, 0.022), vec3(0.003, 0.006, 0.011), nightMix);
      vec3 mtnCol = mix(mtnFar, mtnMid, smoothstep(0.0, 0.58, depth01));
      mtnCol = mix(mtnCol, mtnNear, smoothstep(0.55, 1.0, depth01));

      // Mineral green / gold-ochre brushwork shading along sunlit upper ridges
      float rim = exp(-crest * 8.5) * (0.50 + 0.50 * inkGrain);
      vec3 rimCol = mix(vec3(1.05, 0.66, 0.24), vec3(0.14, 0.34, 0.42), nightMix);
      mtnCol += rimCol * rim * (0.48 + 0.34 * (1.0 - depth01));

      // Subtle mineral malachite mineral-glaze on mid slopes
      float glaze = smoothstep(0.08, 0.45, crest) * (1.0 - smoothstep(0.45, 0.85, crest)) * inkGrain;
      mtnCol += mix(vec3(0.02, 0.08, 0.06), vec3(0.005, 0.02, 0.025), nightMix) * glaze * (1.0 - depth01 * 0.7);

      // Ink-wash mist clinging to mountain valleys (softly dissolves lower ridges into cloud)
      float valleyMist = smoothstep(0.32, 0.94, crest) * (0.30 + 0.70 * fbm(vec2(mx * 2.0 - t * 0.045, sampleUv.y * 4.5 + fi)));
      vec3 mistCol = mix(vec3(0.56, 0.52, 0.40), vec3(0.032, 0.075, 0.105), nightMix);
      mtnCol = mix(mtnCol, mistCol, valleyMist * mix(0.62, 0.18, depth01));

      col = mix(col, mtnCol, mask);
    }

    // Volumetric silk cloud ribbon weaving between layers 2 and 4
    if (i == 2 || i == 4) {
      float bandY = mix(0.40, 0.33, float(i - 2) * 0.5);
      float cNoise = fbm(vec2(mx * 1.35 - t * (0.038 + 0.02 * depth01), sampleUv.y * 6.0 + fi));
      float band = exp(-pow((sampleUv.y - bandY) / 0.055, 2.0)) * smoothstep(0.40, 0.80, cNoise);
      vec3 ribbonCol = mix(vec3(0.74, 0.66, 0.50), vec3(0.048, 0.105, 0.135), nightMix);
      col = mix(col, ribbonCol, band * 0.36);
    }
  }

  // Serene river reflection + fine anisotropic horizontal shimmer ripples (zero blocky noise)
  if (inWater) {
    float depth = clamp((waterLine - p.y) / waterLine, 0.0, 1.0);
    vec3 waterTint = mix(vec3(0.012, 0.034, 0.040), vec3(0.004, 0.010, 0.016), nightMix);
    col = mix(col * mix(0.62, 0.28, depth), waterTint, depth * 0.42);

    // Fine horizontal water-ripple highlight streaks concentrated in sun/moon reflection column
    float wNoise = fbm(vec2(p.x * asp * 8.0 + sin(t * 0.7) * 0.25, p.y * 52.0 - t * 1.1));
    float rippleLine = pow(max(0.0, sin(p.y * 290.0 + wNoise * 9.0 - t * 2.4)), 14.0);
    float microBreak = smoothstep(0.32, 0.78, vnoise(vec2(p.x * asp * 18.0 + t * 0.4, p.y * 38.0)));
    float sunXBand = exp(-pow((p.x - sunPos.x) * 4.4, 2.0));
    float waterFade = smoothstep(0.0, 0.12, depth) * (1.0 - depth * 0.55);
    vec3 glintCol = mix(vec3(1.45, 0.96, 0.44), vec3(0.65, 0.95, 1.18), nightMix);
    col += glintCol * rippleLine * microBreak * (0.08 + 1.15 * sunXBand) * waterFade;

    // Soft mist seam right along the river shore
    float shoreMist = exp(-abs(p.y - waterLine) * 48.0);
    col = mix(col, mix(vec3(0.55, 0.50, 0.38), vec3(0.035, 0.075, 0.10), nightMix), shoreMist * 0.48);
  }

  if (ripple > 0.001) {
    vec3 ripCol = mix(vec3(1.15, 0.92, 0.52), vec3(0.45, 0.95, 0.92), nightMix);
    col += ripCol * ripple * 0.45;
  }
  return col;
}

// --- ACT 2 (12.2 - 18.8s): Wuxia Ink-Sword Rupture & Six Hero Lanterns ---
vec3 evalWuxiaOverlay(vec2 uv, float asp, float t, vec3 baseCol) {
  float localT = t - 12.2;
  if (localT <= 0.0) return baseCol;

  vec2 q = (uv - 0.5) * vec2(asp, 1.0);
  vec3 col = baseCol;

  // Sweeping calligraphic sword-qi slash across the dark mist (t = 12.2 .. 15.8)
  float slashP = clamp(localT / 1.10, 0.0, 1.0);
  float slashFade = smoothstep(0.0, 0.07, localT) * (1.0 - smoothstep(1.45, 3.6, localT));
  if (slashFade > 0.001) {
    float u = (q.x + 0.95) / 1.90;
    float arcY = mix(-0.14, 0.36, u) + 0.11 * sin(u * PI);
    float distY = abs(q.y - arcY);
    float px = max(fwidth(distY), 0.0015);

    float tipMask = smoothstep(slashP + 0.05, slashP - 0.08, u) * smoothstep(-0.08, 0.06, u);
    float brushNoise = fbm(vec2(u * 13.0 - localT * 2.8, q.y * 26.0));
    float taper = sin(clamp(u, 0.0, 1.0) * PI);
    float coreW = (0.0035 + 0.011 * taper) * (0.65 + 0.7 * brushNoise);

    // Razor luminous steel-gold core + dry-brush dark ink wake + cinnabar flame aura
    float core = smoothstep(coreW + px * 2.0, coreW * 0.22, distY) * tipMask * slashFade;
    float halo = exp(-distY / max(0.018, 0.062 * taper)) * (0.45 + 0.55 * brushNoise) * tipMask * slashFade;
    float inkWake = exp(-distY / 0.11) * smoothstep(0.35, 0.78, brushNoise) * tipMask * slashFade;

    col = mix(col, vec3(0.004, 0.006, 0.010), inkWake * 0.65);
    col += vec3(1.65, 0.42, 0.20) * halo * 0.68;
    col += vec3(3.4, 2.7, 1.65) * core * 1.25;
  }

  // Rising wuxia cinnabar & antique-gold embers (18 analytic sparks)
  float emberEnv = smoothstep(0.15, 0.9, localT) * (1.0 - smoothstep(5.4, 6.6, localT));
  if (emberEnv > 0.001) {
    for (int i = 0; i < 18; i++) {
      float fi = float(i);
      vec2 h = hash21(fi * 7.3 + 1.9);
      float life = fract(h.x + localT * (0.14 + 0.12 * h.y));
      vec2 ep = vec2(
        (h.y - 0.5) * asp * 1.25 + sin(localT * 1.4 + fi) * 0.06,
        mix(-0.48, 0.52, life)
      );
      float d = length(q - ep);
      float r = mix(0.0028, 0.007, hash11(fi * 3.1));
      float glow = exp(-d / r) * sin(life * PI) * emberEnv;
      vec3 eCol = mod(fi, 3.0) < 1.0 ? vec3(2.1, 0.52, 0.24) : vec3(1.9, 1.38, 0.58);
      col += eCol * glow * 0.55;
    }
  }

  // Six luminous jade-gold hero beacons igniting across the misty ridge (13.0 .. 18.2s)
  float sixOut = 1.0 - smoothstep(5.5, 6.5, localT);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float ignite = smoothstep(0.75 + fi * 0.82, 1.45 + fi * 0.82, localT) * sixOut;
    if (ignite <= 0.001) continue;
    float gx = mix(-0.56, 0.56, fi / 5.0) * min(asp, 1.55) * 0.72;
    float gy = 0.09 + 0.055 * sin(fi * 1.25 + 0.5);
    float d = length(q - vec2(gx, gy));
    float ring = exp(-abs(d - 0.042) * 78.0) * 0.65;
    float orb = exp(-d * 19.0) * 0.55 + exp(-d * 5.2) * 0.22;
    vec3 hTint = mod(fi, 2.0) < 0.5 ? vec3(1.65, 1.12, 0.44) : vec3(0.42, 1.12, 0.96);
    col += hTint * (orb + ring) * ignite * (0.85 + 0.15 * sin(uRealT * 2.2 + fi));
  }

  return col;
}

// --- ACT 3 (18.8 - 21.0s): Vertical Scroll-Spindle Breath Slit ---
vec3 evalBreathSlit(vec2 uv, float asp, float localT, vec3 prevCol) {
  float closeIn = smoothstep(0.0, 0.72, localT);
  float xDist = abs(uv.x - 0.5) * asp;
  float halfW = mix(asp * 0.65, 0.0036, closeIn);
  float px = max(fwidth(xDist), 0.001);
  float slitMask = smoothstep(halfW + px * 2.0, halfW - px, xDist);

  vec3 lacquer = toLin(vec3(0.063, 0.051, 0.075));
  float breathe = 0.76 + 0.24 * sin(localT * 3.2);
  float spindleGlow = exp(-xDist * 24.0) * smoothstep(0.32, 1.0, closeIn) * breathe;
  float spindleCore = exp(-xDist * 185.0) * smoothstep(0.42, 1.0, closeIn) * breathe;
  float verticalFade = smoothstep(0.06, 0.28, uv.y) * smoothstep(0.94, 0.72, uv.y);

  // Warm pre-dawn ignition bead right before 21.0s
  float beadP = smoothstep(1.68, 2.20, localT);
  float bead = exp(-length((uv - 0.5) * vec2(asp, 1.0)) * 9.5) * beadP;

  vec3 col = mix(lacquer, prevCol * (1.0 - closeIn * 0.68), slitMask);
  col += vec3(1.25, 0.78, 0.32) * spindleGlow * verticalFade * 0.42;
  col += vec3(2.4, 1.78, 1.02) * spindleCore * verticalFade * 0.95;
  col += vec3(3.2, 2.05, 0.96) * bead * 1.25;
  return col;
}

// --- ACT 4 (21.0 - 26.0s): Golden Dawn Mountain Silhouette, Cat's-Eye Bokeh & Seal Shockwave ---
vec3 evalDawnBokeh(vec2 uv, float asp, float localT, vec2 cam) {
  float openP = smoothstep(0.0, 0.95, localT);
  vec2 q = (uv - 0.5) * vec2(asp, 1.0) + cam * 0.025;

  // Dramatic Tang-Song obsidian-lacquer zenith -> deep cinnabar-gold sunrise horizon (high contrast for ivory typography)
  vec3 bgLow = vec3(0.010, 0.008, 0.015);
  vec3 bgMid = vec3(0.18, 0.062, 0.028);
  vec3 bgHi  = vec3(0.007, 0.009, 0.018);
  vec3 col = mix(bgLow, bgMid, smoothstep(0.08, 0.42, uv.y));
  col = mix(col, bgHi, smoothstep(0.42, 0.96, uv.y));

  // Anamorphic horizontal golden-cinnabar sunrise ribbon along the mountain pass
  float hBeam = exp(-abs(q.y + 0.05) * 9.0) * exp(-abs(q.x) * 1.15) * openP;
  float coreSun = exp(-length((q - vec2(0.0, -0.05)) * vec2(0.85, 1.25)) * 2.8) * openP;
  col += vec3(1.55, 0.68, 0.18) * hBeam * 0.55;
  col += vec3(1.95, 1.05, 0.34) * coreSun * 0.58;

  // Silhouetted Song-scroll distant peaks grounding the golden dawn (gives spatial scale & dark lower frame)
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float d01 = fi / 2.0;
    float mx = (uv.x - 0.5) * asp + cam.x * (0.04 + d01 * 0.08) + fi * 0.35;
    float ridge = mountainRidge(mx, 9.2 + fi * 2.1, mix(0.75, 1.25, d01), mix(0.22, 0.14, d01), mix(0.32, 0.16, d01), mix(-0.35, 0.42, d01));
    float mask = smoothstep(ridge + 0.006, ridge - 0.004, uv.y);
    float crest = clamp((ridge - uv.y) / 0.14, 0.0, 1.0);
    vec3 peakCol = mix(vec3(0.025, 0.022, 0.032), vec3(0.005, 0.005, 0.009), d01);
    float rimGold = exp(-crest * 11.0) * openP * (1.0 - d01 * 0.45);
    peakCol += vec3(1.65, 0.85, 0.28) * rimGold * 0.42;
    col = mix(col, peakCol, mask);
  }

  // 18 Golden-angle Vogel-disk cat's-eye optical bokeh orbs rising into the warm sky
  for (int i = 0; i < 18; i++) {
    float fi = float(i);
    float ang = fi * GOLDEN_ANGLE + localT * 0.055;
    float rDist = sqrt((fi + 0.5) / 18.0) * 0.76 * mix(0.25, 1.0, openP);
    vec2 center = vec2(cos(ang), sin(ang) * 0.58 + 0.04) * rDist;
    vec2 dv = q - center;
    float d = length(dv * vec2(1.0 + 0.14 * abs(center.x), 1.0));
    float rad = mix(0.020, 0.052, hash11(fi * 4.7 + 2.1)) * (0.78 + 0.22 * openP);
    float disc = smoothstep(rad + 0.006, rad - 0.005, d);
    float ring = smoothstep(0.009, 0.0, abs(d - rad * 0.86));
    float alpha = (disc * 0.18 + ring * 0.42) * openP * (0.65 + 0.35 * sin(localT * 1.4 + fi));
    vec3 bCol = mod(fi, 4.0) < 1.0 ? vec3(2.15, 0.48, 0.24) : vec3(2.25, 1.42, 0.50);
    col += bCol * alpha * 0.36;
  }

  // Vermilion-gold shockwave pulse synchronized with the「开卷」seal stamp at t = 21.65s (localT = 0.65s)
  float sealT = localT - 0.65;
  if (sealT > 0.0 && sealT < 2.4) {
    float u = sealT / 2.4;
    float waveR = mix(0.02, 0.98, 1.0 - pow(1.0 - u, 3.0));
    float wave = exp(-abs(length(q) - waveR) * 34.0) * (1.0 - u);
    col += vec3(2.5, 0.62, 0.26) * wave * 0.85;
  }

  // Curtain open mask from center spindle during first 0.55s
  float revealW = mix(0.004, asp * 0.8, smoothstep(0.0, 0.55, localT));
  float reveal = smoothstep(revealW + 0.06, revealW - 0.02, abs(uv.x - 0.5) * asp);
  vec3 lacquer = toLin(vec3(0.063, 0.051, 0.075));
  col = mix(lacquer, col, reveal);
  return col;
}

void main() {
  float asp = uRes.x / max(uRes.y, 1.0);
  float t = uT;

  // Dual-frequency incommensurate camera breathing + damped pointer parallax
  vec2 breath = vec2(sin(uRealT * 0.11) * 0.018, sin(uRealT * 0.083 + 1.0) * 0.011);
  vec2 cam = (uPtr - 0.5) * 0.75 + breath;

  // Interactive ink-water ripple ring
  float ripple = 0.0;
  if (uClickPulse > 0.002) {
    float rd = length((vUv - uClick) * vec2(asp, 1.0));
    float ringR = (1.0 - uClickPulse) * 0.42;
    ripple = exp(-abs(rd - ringR) * 52.0) * uClickPulse;
  }

  vec3 lin = vec3(0.0);
  float agxMix = 0.0;
  float halation = 0.0;

  if (t < 5.8) {
    vec3 paper = evalActPaper(vUv, asp, t, cam, ripple);
    float blendToMtn = smoothstep(4.5, 5.8, t);
    if (blendToMtn > 0.001) {
      vec3 mtn = evalLandscape(vUv, asp, t, 0.0, cam, 0.0, ripple);
      lin = mix(paper, mtn, blendToMtn);
    } else {
      lin = paper;
    }
    agxMix = blendToMtn;
    halation = blendToMtn * 0.16;
  } else if (t < 18.8) {
    float scrollOff = (t - 5.8) * 0.075;
    float nightMix = smoothstep(11.4, 13.0, t);
    lin = evalLandscape(vUv, asp, t, scrollOff, cam, nightMix, ripple);
    if (t >= 12.0) {
      lin = evalWuxiaOverlay(vUv, asp, t, lin);
    }
    agxMix = 1.0;
    halation = mix(0.18, 0.36, nightMix);
  } else if (t < 21.0) {
    float localT = t - 18.8;
    vec3 prev = vec3(0.0);
    if (localT < 0.78) {
      float scrollOff = (18.8 - 5.8) * 0.075;
      prev = evalWuxiaOverlay(vUv, asp, 18.79, evalLandscape(vUv, asp, 18.79, scrollOff, cam, 1.0, 0.0));
    }
    lin = evalBreathSlit(vUv, asp, localT, prev);
    agxMix = 1.0;
    halation = 0.32;
  } else {
    lin = evalDawnBokeh(vUv, asp, t - 21.0, cam);
    agxMix = 1.0;
    halation = 0.40;
  }

  // Co-breathing hold warmth aura
  if (uHold > 0.005) {
    float edgeGlow = pow(length((vUv - 0.5) * 1.45), 2.0);
    lin += vec3(0.32, 0.22, 0.10) * edgeGlow * uHold * 0.28;
  }

  // Subtle warm cinnabar/gold halation on bright linear HDR peaks
  float peak = max(max(lin.r, lin.g), lin.b);
  lin += vec3(0.42, 0.20, 0.10) * max(peak - 0.9, 0.0) * halation;

  // Single-gamma display output: Xuan paper uses exact sRGB; AgX is followed by Punchy look grading (contrast/saturation/gain)
  vec3 srgbPaper = toSrgb(clamp(lin, 0.0, 1.0));
  vec3 srgbAgx = agx(lin);
  srgbAgx = clamp((srgbAgx - 0.5) * 1.24 + 0.5, 0.0, 1.0);
  float agxLum = dot(srgbAgx, vec3(0.2126, 0.7152, 0.0722));
  srgbAgx = clamp(mix(vec3(agxLum), srgbAgx, 1.22), 0.0, 1.0);
  srgbAgx = clamp(srgbAgx * vec3(1.03, 1.00, 0.96) + vec3(0.002, 0.004, 0.008) * (1.0 - srgbAgx), 0.0, 1.0);
  vec3 srgb = mix(srgbPaper, srgbAgx, agxMix);

  // Subtle editorial vignette + end fade into Tang-Song obsidian lacquer
  float endFade = 1.0 - smoothstep(25.35, 26.0, t);
  vec2 vc = vUv - 0.5;
  float vig = 1.0 - 0.30 * dot(vc, vc) * mix(0.20, 1.0, agxMix);
  srgb *= clamp(vig, 0.58, 1.0);

  // Midtone-protected Xuan-paper/film grain + triangular-PDF temporal dithering (zero 8-bit banding)
  float luma = dot(srgb, vec3(0.2126, 0.7152, 0.0722));
  float midWeight = 4.0 * luma * (1.0 - luma);
  float grain = (hash12(gl_FragCoord.xy + fract(uRealT * 17.3) * 256.0) - 0.5) * 0.020 * midWeight;
  srgb += grain;

  float n1 = hash12(gl_FragCoord.xy + fract(uRealT * 13.7) * 191.0);
  float n2 = hash12(gl_FragCoord.xy + fract(uRealT * 29.1) * 313.0 + 17.0);
  float dither = (n1 + n2 - 1.0) / 255.0;
  vec3 finalCol = srgb + dither * step(srgb, vec3(0.9985));

  // Smooth fade to #100d13 lacquer at end of 26s prologue
  vec3 endLacquer = vec3(0.063, 0.051, 0.075);
  finalCol = mix(endLacquer, clamp(finalCol, 0.0, 1.0), endFade);
  oColor = vec4(finalCol, 1.0);
}`;

const QUALITY_STEPS = [1.0, 0.80, 0.64, 0.50, 0.42] as const;
const MAX_PIXEL_AREA = 1920 * 1080;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smooth01(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / Math.max(1e-5, e1 - e0));
  return t * t * (3 - 2 * t);
}

export class StoryPrologueRenderer {
  private readonly canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext | null = null;
  private ctx2d: CanvasRenderingContext2D | null = null;
  private program: WebGLProgram | null = null;
  private vao: WebGLVertexArrayObject | null = null;
  private uniforms: {
    res: WebGLUniformLocation | null;
    t: WebGLUniformLocation | null;
    realT: WebGLUniformLocation | null;
    ptr: WebGLUniformLocation | null;
    click: WebGLUniformLocation | null;
    clickPulse: WebGLUniformLocation | null;
    hold: WebGLUniformLocation | null;
  } | null = null;
  private qualityIdx = 0;
  private emaFrameMs = 16.6;
  private lastSampleAt = 0;
  private disposed = false;
  readonly mode: 'webgl2' | 'canvas2d';

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    if (this.initWebGL2()) {
      this.mode = 'webgl2';
    } else {
      this.ctx2d = canvas.getContext('2d');
      this.mode = 'canvas2d';
    }
    this.resize();
  }

  private initWebGL2(): boolean {
    try {
      const gl = this.canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
      });
      if (!gl) return false;
      const vs = gl.createShader(gl.VERTEX_SHADER);
      const fs = gl.createShader(gl.FRAGMENT_SHADER);
      if (!vs || !fs) return false;
      gl.shaderSource(vs, VERT_SRC);
      gl.compileShader(vs);
      if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) {
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        return false;
      }
      gl.shaderSource(fs, FRAG_SRC);
      gl.compileShader(fs);
      if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        return false;
      }
      const prog = gl.createProgram();
      if (!prog) return false;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.deleteProgram(prog);
        return false;
      }
      const vao = gl.createVertexArray();
      this.gl = gl;
      this.program = prog;
      this.vao = vao;
      this.uniforms = {
        res: gl.getUniformLocation(prog, 'uRes'),
        t: gl.getUniformLocation(prog, 'uT'),
        realT: gl.getUniformLocation(prog, 'uRealT'),
        ptr: gl.getUniformLocation(prog, 'uPtr'),
        click: gl.getUniformLocation(prog, 'uClick'),
        clickPulse: gl.getUniformLocation(prog, 'uClickPulse'),
        hold: gl.getUniformLocation(prog, 'uHold'),
      };
      return true;
    } catch {
      return false;
    }
  }

  resize(): void {
    if (this.disposed) return;
    const vw = Math.max(1, this.canvas.clientWidth || window.innerWidth || 1280);
    const vh = Math.max(1, this.canvas.clientHeight || window.innerHeight || 720);
    const maxDpr = vw < 820 ? 1.5 : 2.0;
    const baseDpr = Math.min(maxDpr, Math.max(1, window.devicePixelRatio || 1));
    const q = QUALITY_STEPS[this.qualityIdx];
    let pw = Math.max(2, Math.round(vw * baseDpr * q));
    let ph = Math.max(2, Math.round(vh * baseDpr * q));
    const area = pw * ph;
    if (area > MAX_PIXEL_AREA) {
      const shrink = Math.sqrt(MAX_PIXEL_AREA / area);
      pw = Math.max(2, Math.round(pw * shrink));
      ph = Math.max(2, Math.round(ph * shrink));
    }
    if (this.canvas.width !== pw || this.canvas.height !== ph) {
      this.canvas.width = pw;
      this.canvas.height = ph;
    }
    if (this.gl) {
      this.gl.viewport(0, 0, pw, ph);
    }
  }

  render(state: PrologueRenderState, nowMs: number): void {
    if (this.disposed) return;

    // Hysteresis EMA adaptive resolution for low-GPU / mobile smoothness
    if (this.lastSampleAt > 0) {
      const frameMs = Math.min(120, Math.max(4, nowMs - this.lastSampleAt));
      this.emaFrameMs = this.emaFrameMs * 0.84 + frameMs * 0.16;
      if (this.emaFrameMs > 28 && this.qualityIdx < QUALITY_STEPS.length - 1) {
        this.qualityIdx++;
        this.emaFrameMs = 18;
        this.resize();
      } else if (this.emaFrameMs < 13 && this.qualityIdx > 0) {
        this.qualityIdx--;
        this.emaFrameMs = 16;
        this.resize();
      }
    }
    this.lastSampleAt = nowMs;

    if (this.gl && this.program && this.uniforms) {
      const gl = this.gl;
      if (gl.isContextLost()) return;
      gl.useProgram(this.program);
      if (this.vao) gl.bindVertexArray(this.vao);
      gl.uniform2f(this.uniforms.res, this.canvas.width, this.canvas.height);
      gl.uniform1f(this.uniforms.t, state.t);
      gl.uniform1f(this.uniforms.realT, state.realTime);
      gl.uniform2f(this.uniforms.ptr, state.ptrX, state.ptrY);
      gl.uniform2f(this.uniforms.click, state.clickU, 1 - state.clickV);
      gl.uniform1f(this.uniforms.clickPulse, state.clickPulse);
      gl.uniform1f(this.uniforms.hold, state.holdWeight);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return;
    }

    if (this.ctx2d) {
      this.renderCanvas2D(this.ctx2d, state);
    }
  }

  private renderCanvas2D(ctx: CanvasRenderingContext2D, state: PrologueRenderState): void {
    const w = this.canvas.width;
    const h = this.canvas.height;
    const t = state.t;

    ctx.save();
    if (t < 5.8) {
      const paper = ctx.createRadialGradient(w * 0.5, h * 0.48, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      paper.addColorStop(0, '#f5ecd9');
      paper.addColorStop(1, '#dfd0b3');
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, w, h);
      // Early off-center ink drop in upper-right margin keeping center & skip pill readable on warm paper
      const drop1R = smooth01(0.25, 2.2, t) * Math.min(w, h) * 0.22;
      if (drop1R > 1) {
        const ink1 = ctx.createRadialGradient(w * 0.74, h * 0.35, 0, w * 0.74, h * 0.35, drop1R);
        ink1.addColorStop(0, 'rgba(18, 36, 42, 0.9)');
        ink1.addColorStop(1, 'rgba(32, 62, 68, 0)');
        ctx.fillStyle = ink1;
        ctx.beginPath();
        ctx.arc(w * 0.74, h * 0.35, drop1R, 0, Math.PI * 2);
        ctx.fill();
      }
      // Sweeping center pine-soot wash synchronized with inkMode flip at 2.05s
      const dropR = Math.pow(smooth01(1.92, 3.85, t), 0.56) * Math.hypot(w, h) * 0.72;
      if (dropR > 1) {
        const ink = ctx.createRadialGradient(w * 0.5, h * 0.48, 0, w * 0.5, h * 0.48, dropR);
        ink.addColorStop(0, 'rgba(14, 28, 34, 0.96)');
        ink.addColorStop(0.72, 'rgba(26, 54, 60, 0.84)');
        ink.addColorStop(1, 'rgba(26, 54, 60, 0)');
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.48, dropR, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (t < 18.8) {
      const night = smooth01(11.4, 13.0, t);
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, night > 0.5 ? '#0b151e' : '#1e4248');
      sky.addColorStop(0.68, night > 0.5 ? '#162d36' : '#d6b681');
      sky.addColorStop(1, '#101a20');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Moon / sun disc
      ctx.save();
      const sx = w * 0.7;
      const sy = h * 0.25;
      const sunGrad = ctx.createRadialGradient(sx, sy, 0, sx, sy, Math.min(w, h) * 0.16);
      sunGrad.addColorStop(0, night > 0.5 ? 'rgba(220,235,248,0.95)' : 'rgba(255,242,212,0.96)');
      sunGrad.addColorStop(0.3, night > 0.5 ? 'rgba(130,175,205,0.35)' : 'rgba(235,180,100,0.35)');
      sunGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(sx, sy, Math.min(w, h) * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Layered ink mountains
      const layers = [
        {y: 0.48, amp: 0.14, color: night > 0.5 ? '#12252e' : '#2e5c60'},
        {y: 0.56, amp: 0.12, color: night > 0.5 ? '#0d1b24' : '#1d4548'},
        {y: 0.65, amp: 0.09, color: '#0d181e'},
      ];
      layers.forEach((layer, idx) => {
        ctx.beginPath();
        ctx.moveTo(0, h);
        const shift = (t - 5.8) * (12 + idx * 14) + (state.ptrX - 0.5) * (18 + idx * 14);
        for (let x = 0; x <= w; x += Math.max(12, Math.floor(w / 48))) {
          const n = Math.sin((x + shift) * (0.005 + idx * 0.002) + idx * 1.9) * 0.6
                  + Math.sin((x + shift) * 0.013 + idx * 3.4) * 0.4;
          ctx.lineTo(x, h * (layer.y - layer.amp * (0.5 + 0.5 * n)));
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fillStyle = layer.color;
        ctx.fill();
      });

      // Sword slash in Act III
      if (t >= 12.2 && t <= 15.8) {
        const slashAlpha = smooth01(12.2, 12.5, t) * (1 - smooth01(13.6, 15.8, t));
        const p = clamp01((t - 12.2) / 1.0);
        ctx.save();
        ctx.globalAlpha = slashAlpha;
        ctx.strokeStyle = '#f6dfb0';
        ctx.lineWidth = Math.max(2, h * 0.007);
        ctx.beginPath();
        ctx.moveTo(w * 0.05, h * 0.66);
        ctx.quadraticCurveTo(w * 0.5, h * 0.42, w * (0.05 + 0.9 * p), h * (0.66 - 0.36 * p));
        ctx.stroke();
        ctx.restore();
      }

      // Six hero beacons in Act III
      if (t >= 13.0) {
        const localT = t - 12.2;
        const fadeOut = 1 - smooth01(5.5, 6.5, localT);
        for (let i = 0; i < 6; i++) {
          const ignite = smooth01(0.75 + i * 0.82, 1.45 + i * 0.82, localT) * fadeOut;
          if (ignite <= 0.01) continue;
          const bx = w * (0.16 + (i / 5) * 0.68);
          const by = h * (0.40 - 0.04 * Math.sin(i * 1.25 + 0.5));
          const rad = Math.min(w, h) * 0.045;
          ctx.save();
          ctx.globalAlpha = ignite * 0.8;
          ctx.strokeStyle = i % 2 === 0 ? '#f0c470' : '#78d8cc';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(bx, by, rad, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
    } else if (t < 21.0) {
      ctx.fillStyle = '#100d13';
      ctx.fillRect(0, 0, w, h);
      const slit = ctx.createLinearGradient(w * 0.48, 0, w * 0.52, 0);
      slit.addColorStop(0, 'rgba(216,180,108,0)');
      slit.addColorStop(0.5, 'rgba(245,222,176,0.85)');
      slit.addColorStop(1, 'rgba(216,180,108,0)');
      ctx.fillStyle = slit;
      ctx.fillRect(w * 0.48, h * 0.14, w * 0.04, h * 0.72);
    } else {
      const localT = t - 21.0;
      const openP = smooth01(0, 0.95, localT);
      const dawn = ctx.createRadialGradient(w * 0.5, h * 0.56, 0, w * 0.5, h * 0.52, Math.max(w, h) * 0.72);
      dawn.addColorStop(0, '#c87e34');
      dawn.addColorStop(0.36, '#3d1f18');
      dawn.addColorStop(1, '#100d13');
      ctx.fillStyle = dawn;
      ctx.fillRect(0, 0, w, h);

      // Silhouette dawn mountains
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += Math.max(12, Math.floor(w / 48))) {
        const n = Math.sin(x * 0.008 + 1.4) * 0.6 + Math.sin(x * 0.019 + 0.5) * 0.4;
        ctx.lineTo(x, h * (0.72 - 0.08 * (0.5 + 0.5 * n)));
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = '#120d15';
      ctx.fill();

      // Golden bokeh orbs + seal shockwave
      for (let i = 0; i < 12; i++) {
        const ang = i * 2.39996 + localT * 0.05;
        const rDist = Math.sqrt((i + 0.5) / 12) * Math.min(w, h) * 0.42 * openP;
        const cx = w * 0.5 + Math.cos(ang) * rDist * 1.3;
        const cy = h * 0.48 + Math.sin(ang) * rDist * 0.7;
        const br = Math.min(w, h) * (0.02 + (i % 3) * 0.012);
        ctx.save();
        ctx.globalAlpha = 0.25 * openP;
        ctx.strokeStyle = i % 4 === 0 ? '#e65a3c' : '#f3c66e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, br, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      const sealT = localT - 0.65;
      if (sealT > 0 && sealT < 2.2) {
        const u = sealT / 2.2;
        const wr = Math.max(w, h) * 0.55 * (1 - Math.pow(1 - u, 3));
        ctx.save();
        ctx.globalAlpha = (1 - u) * 0.7;
        ctx.strokeStyle = '#e85b3a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, wr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Interactive ink/water ripple ring in Canvas2D
    if (state.clickPulse > 0.01) {
      const r = (1 - state.clickPulse) * Math.min(w, h) * 0.35;
      ctx.save();
      ctx.globalAlpha = state.clickPulse * 0.6;
      ctx.strokeStyle = t < 2.05 ? '#1f444c' : '#f2d08b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(state.clickU * w, state.clickV * h, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // End fade to lacquer
    const endFade = smooth01(25.35, 26.0, t);
    if (endFade > 0.001) {
      ctx.fillStyle = `rgba(16, 13, 19, ${endFade})`;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    if (this.gl) {
      if (this.vao) this.gl.deleteVertexArray(this.vao);
      if (this.program) this.gl.deleteProgram(this.program);
      this.gl = null;
    }
    this.program = null;
    this.vao = null;
    this.uniforms = null;
    this.ctx2d = null;
  }
}
