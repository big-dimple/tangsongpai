/**
 * Lightweight single-pass WebGL2 GLSL ES 3.00 renderer (Blender AgX + warm halation +
 * triangular temporal dithering, front-to-back early-out ray/layer composition) for the
 * 26-second Tang-Song Wuxia & Ink-Wash Landscape Story Prologue, with automatic
 * `webglcontextlost` recovery, EMA adaptive resolution scaling, and Canvas2D fallback.
 */

export interface PrologueRipple {
  u: number;
  v: number;
  age: number;
}

export interface PrologueRenderState {
  t: number;            // Canonical timeline seconds [0..26]
  realTime: number;     // Continuous wall seconds for subtle drift/dither
  ptrX: number;         // Smoothed pointer X [0..1]
  ptrY: number;         // Smoothed pointer Y [0..1]
  clickU: number;       // Last interactive tap U [0..1]
  clickV: number;       // Last interactive tap V [0..1]
  clickPulse: number;   // Decaying ripple energy [0..1]
  holdWeight: number;   // Co-breathing hold slow-time weight [0..1]
  ripples?: readonly PrologueRipple[];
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
uniform vec3 uRipples[3];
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

float fbm2(vec2 p) {
  float a = 0.55;
  float s = a * vnoise(p);
  p = mat2(0.80, 0.60, -0.60, 0.80) * p * 2.04 + vec2(1.7, 3.1);
  return s + 0.45 * vnoise(p);
}

float fbm3(vec2 p) {
  float a = 0.52;
  float s = 0.0;
  mat2 m = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    s += a * vnoise(p);
    p = m * p * 2.04 + vec2(1.7, 3.1);
    a *= 0.5;
  }
  return s;
}

float ridgedFbm3(vec2 p) {
  float a = 0.54;
  float s = 0.0;
  mat2 m = mat2(0.82, 0.57, -0.57, 0.82);
  for (int i = 0; i < 3; i++) {
    float v = vnoise(p) * 2.0 - 1.0;
    float n = 1.0 - sqrt(v * v + 0.032);
    s += a * n * n;
    p = m * p * 2.08 + vec2(4.3, 1.9);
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

float sdBox(vec2 p, vec2 b) {
  vec2 d = abs(p) - b;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}

vec2 rot2(vec2 p, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec2(c * p.x - s * p.y, s * p.x + c * p.y);
}

float evalMultiRipples(vec2 uv, float asp) {
  float sum = 0.0;
  for (int i = 0; i < 3; i++) {
    float p = uRipples[i].z;
    if (p <= 0.002) continue;
    float rd = length((uv - uRipples[i].xy) * vec2(asp, 1.0));
    float ring1 = (1.0 - p) * 0.44;
    float ring2 = max(0.0, (0.85 - p) * 0.34);
    float w1 = exp(-abs(rd - ring1) * 56.0);
    float w2 = exp(-abs(rd - ring2) * 68.0) * 0.55;
    sum += (w1 + w2) * p;
  }
  return min(sum, 1.5);
}

// --- ACT 0 (0.0 - 5.8s): Xuan-Paper Handscroll, Silk Brocade Borders & Calligraphic Wet Ink ---
vec3 evalActPaper(vec2 uv, float asp, float t, vec2 cam, float ripple) {
  vec2 q = (uv - 0.5) * vec2(asp, 1.0) + cam * 0.032;
  float fiber = fbm3(q * vec2(22.0, 9.0) + 1.3);
  float fine = vnoise(q * 96.0);

  // Laid-paper bamboo-screen horizontal ribs
  float ribCoord = uv.y * 135.0;
  float rib = smoothstep(0.0, max(fwidth(ribCoord), 0.15) * 2.0, abs(fract(ribCoord) - 0.5));
  vec3 paper = toLin(vec3(0.935, 0.884, 0.788));
  paper *= 0.93 + 0.08 * fiber + 0.03 * fine;
  paper *= 0.985 + 0.015 * rib;

  // Antique scroll-edge warm patina vignette
  paper *= clamp(1.0 - 0.20 * dot(q * 0.80, q * 0.80), 0.68, 1.0);

  // Ghost ink-mountain horizon watermark along lower half from frame 0
  float ghostRidge = 0.24 + 0.10 * ridgedFbm3(vec2(q.x * 1.15 + 1.4, 2.3)) + 0.045 * sin(q.x * 2.1);
  float ghostMask = smoothstep(ghostRidge + 0.04, ghostRidge - 0.03, uv.y) * smoothstep(0.07, 0.24, uv.y);
  paper = mix(paper, toLin(vec3(0.75, 0.70, 0.61)), ghostMask * 0.36);

  // Antique top & bottom silk-brocade scroll borders with gold hairlines
  float borderDist = min(uv.y, 1.0 - uv.y);
  float pxY = max(fwidth(uv.y), 0.0015);
  float inSilk = 1.0 - smoothstep(0.064 - pxY, 0.064 + pxY, borderDist);
  if (inSilk > 0.001) {
    float weave = abs(fract((uv.x * asp + uv.y) * 26.0) - 0.5) + abs(fract((uv.x * asp - uv.y) * 26.0) - 0.5);
    vec3 silkCol = toLin(vec3(0.22, 0.29, 0.28)) * (0.90 + 0.14 * smoothstep(0.45, 0.65, weave));
    paper = mix(paper, silkCol, inSilk * 0.92);
  }
  paper = mix(paper, toLin(vec3(0.78, 0.62, 0.34)), exp(-abs(borderDist - 0.065) * 320.0) * 0.85);

  // Calligraphic dry-brush sweep (0.20s - 2.25s) positioned cleanly below dark headline
  float sweepP = smoothstep(0.20, 2.05, t);
  float sweepFade = smoothstep(0.18, 0.42, t);
  vec2 bUv = vec2((q.x + 0.85 * min(asp, 1.5)) / max(0.5, 1.7 * min(asp, 1.5)), q.y);
  float curveY = -0.27 + 0.14 * smoothstep(0.05, 0.95, bUv.x) + 0.028 * sin(bUv.x * 5.2);
  float brushDist = abs(q.y - curveY) + (fbm2(q * 8.5 + 2.1) - 0.5) * 0.034 + (vnoise(q * 32.0) - 0.5) * 0.012;
  float bristle = smoothstep(0.32, 0.72, vnoise(vec2(bUv.x * 16.0, (q.y - curveY) * 115.0)));
  float strokeW = (0.016 + 0.036 * sin(clamp(bUv.x, 0.0, 1.0) * PI)) * (0.60 + 0.60 * bristle);
  float brushMask = smoothstep(strokeW + 0.008, strokeW * 0.22, brushDist)
                  * smoothstep(sweepP + 0.04, sweepP - 0.06, bUv.x)
                  * smoothstep(-0.04, 0.06, bUv.x)
                  * sweepFade;

  // Anisotropic capillary pine-soot wash blooming across scroll from t = 1.92s
  float drop2P = smoothstep(1.92, 4.05, t);
  float warp = (fbm3(q * 5.0 + vec2(t * 0.06, -t * 0.04)) - 0.5) * 0.18
             + (vnoise(q * 26.0 + 3.0) - 0.5) * 0.030;
  float d2 = length(q * vec2(0.54, 1.02) - vec2(-0.02, -0.02)) + warp;
  float r2 = mix(-0.08, 1.62, pow(drop2P, 0.56));
  float ink2 = smoothstep(0.026, -0.020, d2 - r2) * smoothstep(1.90, 2.12, t);

  float inkBody = clamp(max(brushMask * 0.90, ink2), 0.0, 1.0);
  float wetRim = exp(-abs(d2 - r2) * 24.0) * smoothstep(1.92, 2.28, t) * (1.0 - smoothstep(4.2, 5.4, t));

  float washTex = fbm3(q * 4.0 + vec2(0.4, -t * 0.05));
  vec3 inkCore = mix(vec3(0.006, 0.012, 0.018), vec3(0.024, 0.082, 0.090), washTex * 0.95);
  vec3 col = mix(paper, inkCore, inkBody * 0.97);
  col = mix(col, vec3(0.065, 0.145, 0.155) * 0.65, wetRim * 0.55);

  float prePeak = smoothstep(4.2, 5.7, t);
  if (prePeak > 0.001) {
    float pRidge = 0.42 + 0.12 * ridgedFbm3(vec2(q.x * 1.4, 3.1));
    float pMask = smoothstep(pRidge + 0.04, pRidge - 0.03, uv.y) * prePeak;
    col = mix(col, vec3(0.03, 0.09, 0.10), pMask * 0.45);
  }

  if (ripple > 0.001) {
    col = mix(col, vec3(0.025, 0.09, 0.105), clamp(ripple, 0.0, 1.0) * 0.55);
  }
  return col;
}

// --- ACT 1 (5.8 - 12.2s): Qianli Jiangshan Blue-Green & Ink-Wash Mountain Scroll ---
float mountainRidge(float x, float seed, float freq, float amp, float baseH, float peakShift) {
  float n1 = ridgedFbm3(vec2(x * freq + seed * 3.7, seed * 1.9));
  float n2 = vnoise(vec2(x * freq * 2.5 - seed * 1.1, seed * 4.2));
  float summitA = exp(-pow((x - peakShift) * 1.45, 2.0)) * 0.44;
  float summitB = exp(-pow((x + peakShift * 1.15 + 0.52) * 1.7, 2.0)) * 0.30;
  float valley = 1.0 - 0.30 * exp(-pow((x - 0.30) * 1.85, 2.0));
  return baseH + amp * (0.62 * n1 + 0.24 * n2 + summitA + summitB) * valley;
}

float tangPavilionMask(vec2 p, vec2 origin, float s) {
  vec2 q = (p - origin) / s;
  if (abs(q.x) > 1.05 || q.y < -0.45 || q.y > 1.28) return 0.0;
  float px = 0.032;
  float plinthT = clamp((q.y + 0.42) / 0.42, 0.0, 1.0);
  float plinthW = mix(0.62, 0.48, plinthT);
  float plinth = step(abs(q.x), plinthW) * smoothstep(-0.44, -0.36, q.y) * smoothstep(0.03, -0.02, q.y);
  float bayY = smoothstep(-0.02, 0.03, q.y) * smoothstep(0.40, 0.34, q.y);
  float outerPillars = smoothstep(0.068, 0.044, abs(abs(q.x) - 0.34));
  float innerPillars = smoothstep(0.052, 0.030, abs(abs(q.x) - 0.14));
  float lintel = step(abs(q.x), 0.46) * smoothstep(0.32, 0.35, q.y) * smoothstep(0.42, 0.39, q.y);
  float m = max(plinth, max(max(outerPillars, innerPillars) * bayY, lintel));
  float eave1Y = 0.36 + 0.16 * pow(abs(q.x) / 0.96, 2.0);
  float eave1 = step(abs(q.x), 0.96) * smoothstep(eave1Y - px, eave1Y + px, q.y) * smoothstep(eave1Y + 0.13, eave1Y + 0.06, q.y);
  m = max(m, eave1);
  float upperBay = smoothstep(0.42, 0.47, q.y) * smoothstep(0.70, 0.65, q.y);
  float upperPillars = smoothstep(0.056, 0.034, abs(abs(q.x) - 0.22));
  float upperCore = step(abs(q.x), 0.28) * smoothstep(0.62, 0.66, q.y) * smoothstep(0.72, 0.68, q.y);
  m = max(m, max(upperPillars * upperBay, upperCore));
  float roofW = max(0.022, 0.72 * (1.0 - clamp((q.y - 0.66) / 0.36, 0.0, 1.0)));
  float roofRise = 0.13 * pow(abs(q.x) / 0.72, 2.0);
  float roof = step(abs(q.x), roofW) * smoothstep(0.64 + roofRise, 0.70 + roofRise, q.y) * smoothstep(1.04, 0.96, q.y);
  float spire = smoothstep(0.042 * (1.0 - clamp((q.y - 0.98) / 0.26, 0.0, 1.0)) + 0.008, 0.0, abs(q.x))
              * smoothstep(0.96, 1.01, q.y) * smoothstep(1.25, 1.21, q.y);
  return clamp(max(max(m, roof), spire), 0.0, 1.0);
}

vec3 evalFloatingCards(vec2 uv, float asp, float t, float nightMix, vec3 baseCol) {
  float cardEnv = smoothstep(10.05, 10.65, t) * (1.0 - smoothstep(12.02, 12.22, t));
  if (cardEnv <= 0.001) return baseCol;

  vec2 q = (uv - 0.5) * vec2(asp, 1.0);
  vec3 col = baseCol;
  float lift = (1.0 - smoothstep(10.05, 10.9, t)) * 0.085;

  for (int i = 0; i < 3; i++) {
    float fi = float(i) - 1.0;
    vec2 center = vec2(fi * 0.125, 0.135 - lift + 0.010 * sin(t * 2.1 + fi * 1.7) - abs(fi) * 0.014);
    vec2 cp = rot2(q - center, fi * -0.18);
    vec2 halfSize = vec2(0.050, 0.076);
    float d = sdBox(cp, halfSize);
    float px = max(fwidth(d), 0.0014);

    col *= 1.0 - exp(-max(d, 0.0) * 55.0) * 0.42 * cardEnv;
    float cardFill = 1.0 - smoothstep(-px, px, d);
    vec3 cardFace = mix(toLin(vec3(0.84, 0.77, 0.63)), toLin(vec3(0.70, 0.63, 0.50)), 0.25 * nightMix);
    cardFace *= 0.92 + 0.14 * fbm2(cp * 36.0 + fi * 3.1);

    float outerEdge = exp(-abs(d) * 320.0);
    float innerFrame = exp(-abs(sdBox(cp, halfSize - vec2(0.0085, 0.0105))) * 340.0);
    cardFace = mix(cardFace, vec3(0.05, 0.04, 0.05), outerEdge * 0.75);
    cardFace += vec3(0.76, 0.56, 0.22) * innerFrame * 0.58;

    float diamond = exp(-abs(abs(cp.x) + abs(cp.y) - 0.015) * 260.0);
    float suitCore = smoothstep(0.011, 0.006, abs(cp.x) + abs(cp.y));
    vec2 cornerP = abs(cp) - (halfSize - vec2(0.014, 0.018));
    float cornerPip = smoothstep(0.0055, 0.0025, length(cornerP));
    vec3 markCol = (i == 1) ? vec3(0.82, 0.18, 0.12) : vec3(0.08, 0.13, 0.18);
    cardFace = mix(cardFace, markCol, clamp(suitCore + cornerPip + diamond * 0.45, 0.0, 1.0));

    col = mix(col, cardFace, cardFill * cardEnv * 0.96);
    col += vec3(1.18, 0.84, 0.34) * exp(-max(d, 0.0) * 85.0) * 0.32 * cardEnv;
  }
  return col;
}

vec3 evalLandscape(vec2 uv, float asp, float t, float scrollOff, vec2 cam, float nightMix, float ripple) {
  vec2 p = uv + cam * vec2(0.022, 0.013);
  float waterLine = 0.295;
  bool inWater = p.y < waterLine;
  vec2 sampleUv = p;
  if (inWater) {
    float depth = clamp((waterLine - p.y) / waterLine, 0.0, 1.0);
    float wavePhase = p.y * 195.0 + 14.0 / (depth + 0.08);
    float wave = sin(wavePhase - t * 2.5 + vnoise(vec2(p.x * asp * 7.0, depth * 12.0)) * 1.8) * 0.0032 * (0.22 + 0.78 * depth);
    sampleUv = vec2(p.x + wave, waterLine + (waterLine - p.y) * 1.07);
  }

  // Sky dome: warm Song-silk dawn -> deep wuxia obsidian-indigo night
  float skyY = clamp((sampleUv.y - waterLine) / (1.0 - waterLine), 0.0, 1.0);
  vec3 dawnSky = mix(vec3(1.20, 0.74, 0.34), vec3(0.42, 0.45, 0.36), smoothstep(0.0, 0.42, skyY));
  dawnSky = mix(dawnSky, vec3(0.052, 0.160, 0.200), smoothstep(0.32, 1.0, skyY));
  vec3 nightSky = mix(vec3(0.026, 0.072, 0.098), vec3(0.003, 0.007, 0.015), pow(skyY, 0.58));
  vec3 skyCol = mix(dawnSky, nightSky, nightMix);

  // Moon / golden sun disc + soft exponential bloom halo
  vec2 sunPos = vec2(0.71 - cam.x * 0.045, 0.76 - cam.y * 0.025);
  float sunD = length((sampleUv - sunPos) * vec2(asp, 1.0));
  float sunDisc = smoothstep(0.050, 0.041, sunD);
  float sunHalo = exp(-sunD * 5.0) * 0.82 + exp(-sunD * 1.65) * 0.28;
  vec3 sunTint = mix(vec3(2.35, 1.54, 0.74), vec3(1.20, 1.44, 1.72), nightMix);
  skyCol += sunTint * (sunHalo * 0.52 + sunDisc * 1.55);

  // Flock of 7 wild geese gliding across upper sky during Act II
  float geeseFade = smoothstep(5.9, 6.8, t) * (1.0 - smoothstep(10.8, 12.2, t));
  if (geeseFade > 0.01 && !inWater) {
    vec2 flockBase = vec2(0.24 + (t - 5.8) * 0.042, 0.74 + 0.02 * sin(t * 0.6));
    for (int g = 0; g < 7; g++) {
      float fg = float(g);
      float row = abs(fg - 3.0);
      vec2 gPos = flockBase + vec2(-row * 0.024, (fg - 3.0) * 0.012);
      vec2 gp = (sampleUv - gPos) * vec2(asp, 1.0);
      float flap = sin(uRealT * 5.6 + fg * 0.9) * 0.0035;
      float wingY = abs(gp.x) * 0.48 + flap * (1.0 - exp(-abs(gp.x) * 180.0));
      float dBird = length(vec2(max(0.0, abs(gp.x) - 0.011), gp.y - wingY));
      float bird = exp(-dBird * 520.0) * geeseFade;
      skyCol = mix(skyCol, vec3(0.012, 0.020, 0.028), clamp(bird, 0.0, 1.0) * 0.85);
    }
  }

  // Drifting high ink clouds partially veiling moon & sky
  float hiCloud = fbm3(vec2(sampleUv.x * asp * 1.35 + t * 0.024 + scrollOff * 0.18, sampleUv.y * 3.6));
  vec3 cloudTint = mix(vec3(0.92, 0.74, 0.48), vec3(0.072, 0.142, 0.180), nightMix);
  skyCol = mix(skyCol, cloudTint, smoothstep(0.49, 0.84, hiCloud) * smoothstep(0.10, 0.74, skyY) * 0.36);

  // Front-to-back 5-layer Blue-Green & Pine-Soot mountain scroll with early-out occlusion
  vec3 mtnAccum = vec3(0.0);
  float mtnAlpha = 0.0;
  vec3 mtnFar  = mix(vec3(0.075, 0.205, 0.240), vec3(0.015, 0.046, 0.065), nightMix);
  vec3 mtnMid  = mix(vec3(0.020, 0.155, 0.158), vec3(0.007, 0.034, 0.048), nightMix);
  vec3 mtnNear = mix(vec3(0.006, 0.015, 0.021), vec3(0.003, 0.006, 0.011), nightMix);

  for (int i = 4; i >= 0; i--) {
    if (mtnAlpha > 0.985) break;
    float fi = float(i);
    float depth01 = fi / 4.0;
    float par = 0.055 + depth01 * 0.34;
    float mx = (sampleUv.x - 0.5) * asp + scrollOff * par + cam.x * par * 0.24;
    float baseH = mix(0.45, 0.20, depth01);
    float amp = mix(0.31, 0.19, depth01);
    float freq = mix(0.60, 1.22, depth01);
    float peakShift = mix(-0.44, 0.56, mod(fi * 0.618, 1.0));
    float ridge = mountainRidge(mx, fi * 1.9 + 0.9, freq, amp, baseH, peakShift);
    if (i == 4) {
      ridge += smoothstep(0.46, 1.06, abs((sampleUv.x - 0.5) * asp)) * 0.17;
    }

    // Silk cloud ribbon at mid range
    if (i == 2) {
      float cNoise = fbm2(vec2(mx * 1.35 - t * 0.048, sampleUv.y * 5.8 + 2.0));
      float band = exp(-pow((sampleUv.y - 0.38) / 0.055, 2.0)) * smoothstep(0.40, 0.80, cNoise);
      vec3 ribbonCol = mix(vec3(0.76, 0.68, 0.52), vec3(0.048, 0.105, 0.135), nightMix);
      float ra = band * 0.36;
      mtnAccum += (1.0 - mtnAlpha) * ribbonCol * ra;
      mtnAlpha += (1.0 - mtnAlpha) * ra;
    }

    // Tang Flying-Eave Pavilion perched on layer 3 left ridge shoulder
    if (i == 3) {
      float pavX = -0.46;
      float pavY = mountainRidge(pavX, fi * 1.9 + 0.9, freq, amp, baseH, peakShift) - 0.012;
      float pav = tangPavilionMask(vec2(mx, sampleUv.y), vec2(pavX, pavY), 0.072);
      float win = exp(-length((vec2(mx, sampleUv.y) - vec2(pavX, pavY + 0.014)) * vec2(1.0, 1.4)) * 185.0);
      if (win > 0.004 || pav > 0.01) {
        mtnAccum += (1.0 - mtnAlpha) * vec3(2.2, 1.35, 0.48) * win * 0.76;
        vec3 pavCol = mix(vec3(0.012, 0.020, 0.026), vec3(0.005, 0.008, 0.014), nightMix);
        float pa = pav * 0.95;
        mtnAccum += (1.0 - mtnAlpha) * pavCol * pa;
        mtnAlpha += (1.0 - mtnAlpha) * pa;
      }
    }

    float mask = smoothstep(ridge + 0.006, ridge - 0.005, sampleUv.y);
    if (mask > 0.005) {
      float ridgeNext = mountainRidge(mx + 0.012, fi * 1.9 + 0.9, freq, amp, baseH, peakShift);
      float slope = clamp((ridgeNext - ridge) / 0.012, -1.8, 1.8);
      float crest = clamp((ridge - sampleUv.y) / max(0.05, amp * 0.9), 0.0, 1.0);
      float axeTex = fbm2(vec2(mx * 6.0 + sampleUv.y * 4.0, sampleUv.y * 12.0 + fi));
      float litFacet = smoothstep(-0.75, 0.85, slope + (axeTex - 0.5) * 0.65) * (1.0 - crest * 0.68);

      vec3 mtnCol = mix(mtnFar, mtnMid, smoothstep(0.0, 0.56, depth01));
      mtnCol = mix(mtnCol, mtnNear, smoothstep(0.55, 1.0, depth01));

      vec3 slopeLit = mix(vec3(0.048, 0.22, 0.175), vec3(0.016, 0.058, 0.078), nightMix);
      mtnCol = mix(mtnCol * 0.80, mtnCol + slopeLit * (0.38 + 0.52 * axeTex), litFacet * (1.0 - depth01 * 0.58));

      float rim = exp(-crest * 8.5) * (0.45 + 0.55 * axeTex) * (0.55 + 0.45 * litFacet);
      vec3 rimCol = mix(vec3(1.12, 0.70, 0.26), vec3(0.16, 0.38, 0.46), nightMix);
      mtnCol += rimCol * rim * (0.50 + 0.34 * (1.0 - depth01));

      if (i == 3) {
        float wfX = mx - 0.24;
        float wfW = 0.014 + 0.010 * (1.0 - smoothstep(0.28, 0.44, sampleUv.y));
        float wfStreak = fbm2(vec2(wfX * 90.0, sampleUv.y * 16.0 + t * 2.4));
        float wfMask = exp(-pow(wfX / wfW, 2.0)) * smoothstep(0.28, 0.33, sampleUv.y) * smoothstep(ridge - 0.015, ridge - 0.06, sampleUv.y);
        mtnCol = mix(mtnCol, mix(vec3(1.05, 0.96, 0.82), vec3(0.36, 0.60, 0.72), nightMix), wfMask * (0.52 + 0.48 * wfStreak));
      }

      float valleyMist = smoothstep(0.30, 0.94, crest) * (0.38 + 0.62 * axeTex);
      vec3 mistCol = mix(vec3(0.56, 0.52, 0.40), vec3(0.032, 0.075, 0.105), nightMix);
      mtnCol = mix(mtnCol, mistCol, valleyMist * mix(0.65, 0.22, depth01));

      mtnAccum += (1.0 - mtnAlpha) * mtnCol * mask;
      mtnAlpha += (1.0 - mtnAlpha) * mask;
    }
  }

  vec3 col = mtnAccum + (1.0 - mtnAlpha) * skyCol;

  // Foreground gnarled pine silhouettes framing left/right dark crags
  if (!inWater) {
    float edgeX = abs(sampleUv.x - 0.5) * asp;
    float pineReach = smoothstep(0.56 * asp, 0.36 * asp, edgeX);
    if (pineReach < 0.995) {
      float bough1 = exp(-pow((sampleUv.y - (0.40 + 0.055 * sin(edgeX * 8.0))) / 0.036, 2.0));
      float bough2 = exp(-pow((sampleUv.y - (0.49 + 0.045 * cos(edgeX * 10.0))) / 0.028, 2.0));
      float trunk = exp(-pow((edgeX - 0.46 * asp) / 0.016, 2.0)) * smoothstep(0.50, 0.31, sampleUv.y);
      float needles = smoothstep(0.38, 0.70, fbm2(vec2(sampleUv.x * asp * 22.0, sampleUv.y * 32.0)));
      float pineMask = (1.0 - pineReach) * clamp((bough1 + bough2) * needles + trunk * 0.9, 0.0, 1.0);
      col = mix(col, vec3(0.003, 0.006, 0.010), pineMask * 0.90);
    }
  }

  // Bianliang river embankment lanterns (7.6s - 12.2s)
  float lanternEnv = smoothstep(7.6, 8.6, t) * (1.0 - smoothstep(11.9, 12.25, t));
  if (lanternEnv > 0.005) {
    for (int k = 0; k < 7; k++) {
      float fk = float(k);
      float lx = 0.18 + fk * 0.095 + 0.02 * sin(fk * 2.3);
      float ly = waterLine + 0.012 + 0.006 * sin(fk * 1.9);
      float flicker = 0.82 + 0.18 * sin(uRealT * (3.1 + fk * 0.4) + fk * 2.1);
      float ld = length((sampleUv - vec2(lx, ly)) * vec2(asp, 1.0));
      col += vec3(2.2, 1.25, 0.42) * (exp(-ld * 185.0) * 1.3 + exp(-ld * 36.0) * 0.34) * flicker * lanternEnv;
    }
  }

  // Lone Black-Canopy Skiff gliding across the river (7.2s - 12.2s)
  float skiffEnv = smoothstep(7.0, 7.9, t) * (1.0 - smoothstep(11.9, 12.25, t));
  if (skiffEnv > 0.005 && inWater) {
    float boatX = 0.30 + (t - 7.0) * 0.042;
    float boatY = 0.215 + 0.0025 * sin(t * 2.2);
    vec2 bp = (p - vec2(boatX, boatY)) * vec2(asp, 1.0);
    float hull = step(abs(bp.x), 0.044) * smoothstep(-0.008, -0.002, bp.y) * smoothstep(0.007 - abs(bp.x) * 0.12, 0.001, bp.y);
    float canopy = step(abs(bp.x + 0.004), 0.018) * smoothstep(0.001, 0.005, bp.y) * smoothstep(0.020, 0.012, bp.y);
    col = mix(col, vec3(0.003, 0.005, 0.009), clamp(max(hull, canopy), 0.0, 1.0) * skiffEnv * 0.94);
    col += vec3(2.3, 1.35, 0.46) * exp(-length(bp - vec2(0.032, 0.008)) * 210.0) * skiffEnv;
    float wake = exp(-abs(abs(bp.y + 0.005) - max(0.0, -bp.x + 0.02) * 0.16) * 260.0)
               * step(bp.x, 0.02) * smoothstep(-0.18, -0.01, bp.x) * skiffEnv;
    col += vec3(0.52, 0.68, 0.72) * wake * 0.28;
  }

  // Horizontal perspective-foreshortened river reflection & shimmer ripples
  if (inWater) {
    float depth = clamp((waterLine - p.y) / waterLine, 0.0, 1.0);
    vec3 waterTint = mix(vec3(0.012, 0.034, 0.040), vec3(0.004, 0.010, 0.016), nightMix);
    col = mix(col * mix(0.62, 0.28, depth), waterTint, depth * 0.42);

    float ripPhase = depth * 92.0 + 16.0 / (depth + 0.07) - t * 2.4;
    float wNoise = fbm2(vec2(p.x * asp * 5.5 + sin(t * 0.6) * 0.2, depth * 22.0 - t * 0.7));
    float rippleLine = pow(max(0.0, sin(ripPhase + wNoise * 2.1)), 14.0);
    float microBreak = smoothstep(0.30, 0.76, vnoise(vec2(p.x * asp * 14.0 + t * 0.35, depth * 28.0)));
    float sunXBand = exp(-pow((p.x - sunPos.x) * 4.4, 2.0));
    float waterFade = smoothstep(0.0, 0.10, depth) * (1.0 - depth * 0.52);
    vec3 glintCol = mix(vec3(1.48, 0.98, 0.45), vec3(0.68, 0.96, 1.22), nightMix);
    col += glintCol * rippleLine * microBreak * (0.08 + 1.18 * sunXBand) * waterFade;

    float shoreMist = exp(-abs(p.y - waterLine) * 26.0);
    col = mix(col, mix(vec3(0.55, 0.50, 0.38), vec3(0.035, 0.075, 0.10), nightMix), shoreMist * 0.62);
  }

  // Jiangnan diagonal ink-rain streaks (8.4s - 11.8s)
  float rainEnv = smoothstep(8.4, 9.1, t) * (1.0 - smoothstep(11.3, 12.0, t));
  if (rainEnv > 0.01) {
    vec2 rUv = vec2(p.x * asp + p.y * 0.22, p.y - t * 2.15);
    float colId = floor(rUv.x * 260.0);
    float lineDist = abs(fract(rUv.x * 260.0) - 0.5);
    float streakMask = smoothstep(0.085, 0.015, lineDist);
    float dropWindow = smoothstep(0.66, 0.92, vnoise(vec2(colId * 1.7, rUv.y * 1.6 + hash11(colId) * 9.0)));
    col += vec3(0.42, 0.52, 0.58) * streakMask * dropWindow * rainEnv * 0.20;
  }

  col = evalFloatingCards(uv, asp, t, nightMix, col);

  if (ripple > 0.001) {
    col += mix(vec3(1.18, 0.94, 0.54), vec3(0.46, 0.96, 0.92), nightMix) * ripple * 0.48;
  }
  return col;
}

// --- ACT 2 (12.2 - 18.8s): Double-Stroke Wuxia Sword Cleave & Six-Hero Constellation Backdrop ---
vec3 evalWuxiaOverlay(vec2 uv, float asp, float t, vec3 baseCol) {
  float localT = t - 12.2;
  if (localT <= 0.0) return baseCol;

  vec2 q = (uv - 0.5) * vec2(asp, 1.0);
  vec3 col = baseCol;

  // Double-stroke calligraphic sword-qi cleave (12.2 - 15.6s)
  float slashP = clamp(localT / 1.05, 0.0, 1.0);
  float slashFade = smoothstep(0.0, 0.06, localT) * (1.0 - smoothstep(1.45, 3.4, localT));
  if (slashFade > 0.001) {
    float u = (q.x + 0.95) / 1.90;
    float arcY = mix(-0.16, 0.37, u) + 0.12 * sin(u * PI);
    float distY = abs(q.y - arcY);
    float px = max(fwidth(distY), 0.0015);
    float tipMask = smoothstep(slashP + 0.05, slashP - 0.08, u) * smoothstep(-0.08, 0.06, u);
    float brushNoise = fbm2(vec2(u * 14.0 - localT * 2.8, q.y * 28.0));
    float taper = sin(clamp(u, 0.0, 1.0) * PI);
    float coreW = (0.0032 + 0.011 * taper) * (0.65 + 0.7 * brushNoise);

    float core = smoothstep(coreW + px * 2.0, coreW * 0.20, distY) * tipMask * slashFade;
    float halo = exp(-distY / max(0.018, 0.062 * taper)) * (0.45 + 0.55 * brushNoise) * tipMask * slashFade;
    float inkWake = exp(-distY / 0.115) * smoothstep(0.32, 0.78, brushNoise) * tipMask * slashFade;

    float slash2P = clamp((localT - 0.16) / 0.95, 0.0, 1.0);
    float arc2Y = mix(0.24, -0.10, u) - 0.06 * sin(u * PI);
    float dist2Y = abs(q.y - arc2Y);
    float tip2 = smoothstep(1.0 - slash2P - 0.05, 1.0 - slash2P + 0.08, u) * smoothstep(1.06, 0.90, u);
    float core2 = exp(-dist2Y / 0.012) * tip2 * slashFade * 0.55;

    col = mix(col, vec3(0.003, 0.005, 0.009), inkWake * 0.68);
    col += vec3(1.75, 0.44, 0.20) * halo * 0.72;
    col += vec3(3.8, 3.0, 1.85) * (core * 1.35 + core2);
  }

  // 12 swirling cinnabar / antique-gold / celadon-jade embers
  float emberEnv = smoothstep(0.15, 0.85, localT) * (1.0 - smoothstep(5.4, 6.6, localT));
  if (emberEnv > 0.001) {
    for (int i = 0; i < 12; i++) {
      float fi = float(i);
      vec2 h = hash21(fi * 7.3 + 1.9);
      float life = fract(h.x + localT * (0.14 + 0.12 * h.y));
      vec2 ep = vec2(
        (h.y - 0.5) * asp * 1.28 + sin(localT * 1.5 + fi) * 0.075,
        mix(-0.48, 0.52, life)
      );
      float d = length(q - ep);
      float r = mix(0.0030, 0.0072, hash11(fi * 3.1));
      float glow = exp(-d / r) * sin(life * PI) * emberEnv;
      vec3 eCol = mod(fi, 3.0) < 1.0
        ? vec3(2.2, 0.52, 0.24)
        : (mod(fi, 3.0) < 2.0 ? vec3(2.0, 1.44, 0.60) : vec3(0.45, 1.25, 1.05));
      col += eCol * glow * 0.56;
    }
  }

  // Six-hero golden silk constellation arc & mineral auras behind portrait plaques
  float sixOut = 1.0 - smoothstep(5.5, 6.5, localT);
  float litProgress = clamp((localT - 0.75) / 4.4, 0.0, 1.0);
  if (litProgress > 0.001 && sixOut > 0.001) {
    float spanX = min(asp, 1.55) * 0.72 * 0.56;
    float arcLineY = 0.155 + 0.035 * cos((q.x / max(0.1, spanX)) * 1.3);
    float dArc = abs(q.y - arcLineY);
    float arcProg = smoothstep(-spanX, mix(-spanX, spanX, litProgress), q.x) * step(abs(q.x), spanX);
    col += vec3(1.55, 1.12, 0.48) * exp(-dArc * 240.0) * arcProg * sixOut * 0.42;
  }

  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float ignite = smoothstep(0.75 + fi * 0.82, 1.45 + fi * 0.82, localT) * sixOut;
    if (ignite <= 0.001) continue;
    float gx = mix(-0.56, 0.56, fi / 5.0) * min(asp, 1.55) * 0.72;
    float gy = 0.155 + 0.035 * cos((fi / 5.0 * 2.0 - 1.0) * 1.3);
    float d = length(q - vec2(gx, gy));
    float ring = exp(-abs(d - 0.048) * 76.0) * 0.55;
    float orb = exp(-d * 17.0) * 0.48 + exp(-d * 4.8) * 0.22;
    vec3 hTint = vec3(1.75, 0.72, 0.34);
    if (i == 1) hTint = vec3(0.44, 1.28, 1.05);
    else if (i == 2) hTint = vec3(1.92, 0.56, 0.46);
    else if (i == 3) hTint = vec3(2.05, 1.52, 0.58);
    else if (i == 4) hTint = vec3(0.46, 1.32, 1.02);
    else if (i == 5) hTint = vec3(1.85, 0.52, 0.32);
    col += hTint * (orb + ring) * ignite * (0.85 + 0.15 * sin(uRealT * 2.2 + fi));
  }

  return col;
}

// --- ACT 3 (18.8 - 21.0s): Silk-Mounted Scroll Rollers Closing Directly to Golden Slit ---
vec3 evalBreathSlit(vec2 uv, float asp, float localT) {
  float closeIn = smoothstep(0.0, 0.78, localT);
  float xDist = abs(uv.x - 0.5) * asp;
  float halfW = mix(asp * 0.65, 0.0038, closeIn);
  float px = max(fwidth(xDist), 0.001);
  float slitMask = smoothstep(halfW + px * 2.0, halfW - px, xDist);

  vec2 bCoord = vec2((uv.x - 0.5) * asp, uv.y) * 24.0;
  float brocade = abs(fract(bCoord.x + bCoord.y) - 0.5) + abs(fract(bCoord.x - bCoord.y) - 0.5);
  vec3 lacquer = toLin(vec3(0.068, 0.054, 0.080)) * (0.90 + 0.14 * smoothstep(0.48, 0.68, brocade));

  float yVert = exp(-abs(uv.y - 0.5) * 2.3);
  vec3 slitInterior = mix(vec3(0.012, 0.022, 0.032), vec3(1.95, 1.26, 0.44), (1.0 - smoothstep(0.0, 0.04, xDist)) * yVert * (0.45 + 0.55 * closeIn));
  float rollerEdge = exp(-abs(xDist - halfW) * 145.0) * yVert;
  vec3 edgeCol = vec3(2.35, 1.62, 0.66) * rollerEdge * (0.72 + 0.28 * sin(uRealT * 3.4));
  float breath = 1.0 + 0.30 * smoothstep(0.95, 2.2, localT);

  vec3 col = mix(lacquer, slitInterior, slitMask);
  col += edgeCol * breath;
  return col;
}

// --- ACT 4 (21.0 - 26.0s): Golden Dawn Scroll Unroll, Sunbeams, Bokeh & Seal Shockwave ---
vec3 evalDawnBokeh(vec2 uv, float asp, float localT, vec2 cam) {
  vec2 q = (uv - 0.5) * vec2(asp, 1.0) + cam * vec2(0.024, 0.015);
  float openP = smoothstep(0.0, 0.92, localT);

  vec3 bgLo = toLin(vec3(0.042, 0.028, 0.034));
  vec3 bgMid = toLin(vec3(0.32, 0.18, 0.12));
  vec3 bgHi = toLin(vec3(0.068, 0.112, 0.132));
  vec3 col = mix(bgLo, bgMid, smoothstep(0.06, 0.52, uv.y));
  col = mix(col, bgHi, smoothstep(0.44, 0.96, uv.y));

  float hBeam = exp(-abs(q.y + 0.04) * 8.5) * exp(-abs(q.x) * 1.1) * openP;
  float coreSun = exp(-length((q - vec2(0.0, -0.04)) * vec2(0.85, 1.25)) * 2.6) * openP;
  col += vec3(1.65, 0.72, 0.18) * hBeam * 0.58;
  col += vec3(2.2, 1.18, 0.36) * coreSun * 0.64;

  vec2 rayDelta = q - vec2(0.0, -0.04);
  float rayAng = atan(rayDelta.y, rayDelta.x);
  float rayPattern = smoothstep(0.15, 0.95, sin(rayAng * 9.0 + localT * 0.18) * 0.5 + 0.5)
                   * smoothstep(0.1, 0.85, cos(rayAng * 5.0 - localT * 0.12) * 0.5 + 0.5);
  float rayMask = exp(-length(rayDelta) * 1.65) * smoothstep(-0.08, 0.25, rayDelta.y) * openP;
  col += vec3(1.75, 0.92, 0.32) * rayPattern * rayMask * 0.36;

  // Silhouetted Song-scroll gold-rimmed peaks
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float d01 = fi / 2.0;
    float mx = (uv.x - 0.5) * asp + cam.x * (0.04 + d01 * 0.08) + fi * 0.35;
    float ridge = mountainRidge(mx, 9.2 + fi * 2.1, mix(0.75, 1.25, d01), mix(0.22, 0.14, d01), mix(0.33, 0.17, d01), mix(-0.35, 0.42, d01));
    float mask = smoothstep(ridge + 0.006, ridge - 0.004, uv.y);
    float crest = clamp((ridge - uv.y) / 0.14, 0.0, 1.0);
    vec3 peakCol = mix(vec3(0.025, 0.020, 0.030), vec3(0.005, 0.005, 0.009), d01);
    peakCol += vec3(1.85, 0.96, 0.30) * exp(-crest * 10.5) * openP * (1.0 - d01 * 0.42) * 0.48;
    col = mix(col, peakCol, mask);
  }

  // Shimmering dawn river reflection below y = 0.155
  if (uv.y < 0.155) {
    float rDepth = clamp((0.155 - uv.y) / 0.155, 0.0, 1.0);
    float rPhase = rDepth * 58.0 + 11.0 / (rDepth + 0.08) - localT * 2.2;
    float rNoise = vnoise(vec2(q.x * 8.5 + sin(localT * 0.5) * 0.15, rDepth * 18.0 - localT * 0.6));
    float rRipple = pow(max(0.0, sin(rPhase + rNoise * 1.9)), 12.0);
    float rBreak = smoothstep(0.28, 0.76, vnoise(vec2(q.x * 16.0 + localT * 0.3, rDepth * 24.0)));
    float rFade = smoothstep(0.0, 0.10, rDepth) * (1.0 - rDepth * 0.52);
    float rBand = exp(-pow(q.x * 3.8, 2.0));
    col += vec3(1.75, 1.05, 0.36) * rRipple * rBreak * (0.14 + 0.86 * rBand) * rFade * openP * 0.55;
  }

  // 12 Golden-angle feathered optical bokeh orbs
  for (int i = 0; i < 12; i++) {
    float fi = float(i);
    float ang = fi * GOLDEN_ANGLE + localT * 0.055;
    float rDist = sqrt((fi + 0.5) / 12.0) * 0.76 * mix(0.25, 1.0, openP);
    vec2 center = vec2(cos(ang), sin(ang) * 0.58 + 0.04) * rDist;
    float d = length((q - center) * vec2(1.0 + 0.14 * abs(center.x), 1.0));
    float rad = mix(0.024, 0.056, hash11(fi * 4.7 + 2.1)) * (0.78 + 0.22 * openP);
    float disc = smoothstep(rad + 0.014, rad * 0.25, d);
    float ring = smoothstep(0.016, 0.0, abs(d - rad * 0.82));
    float alpha = (disc * 0.30 + ring * 0.22) * openP * (0.65 + 0.35 * sin(localT * 1.4 + fi));
    vec3 bCol = mod(fi, 4.0) < 1.0 ? vec3(2.25, 0.50, 0.24) : vec3(2.35, 1.48, 0.52);
    col += bCol * alpha * 0.40;
  }

  // Dual-ring vermilion-gold shockwave synchronized with seal stamp at t = 21.65s
  float sealT = localT - 0.65;
  if (sealT > 0.0 && sealT < 2.5) {
    float u = sealT / 2.5;
    float waveR = mix(0.02, 1.02, 1.0 - pow(1.0 - u, 3.0));
    float waveR2 = mix(0.01, 0.72, 1.0 - pow(1.0 - u, 2.5));
    float wave = exp(-abs(length(q) - waveR) * 34.0) * (1.0 - u);
    float wave2 = exp(-abs(length(q) - waveR2) * 44.0) * (1.0 - u) * 0.65;
    col += vec3(2.65, 0.66, 0.26) * wave * 0.90;
    col += vec3(2.45, 1.65, 0.55) * wave2 * 0.75;
  }

  float revealW = mix(0.004, asp * 0.8, smoothstep(0.0, 0.68, localT));
  float xAbs = abs(uv.x - 0.5) * asp;
  float reveal = smoothstep(revealW + 0.05, revealW - 0.02, xAbs);
  col = mix(toLin(vec3(0.068, 0.054, 0.080)), col, reveal);
  col += vec3(1.85, 1.25, 0.48) * exp(-abs(xAbs - revealW) * 110.0) * (1.0 - smoothstep(0.55, 0.75, localT)) * 0.65;
  return col;
}

vec3 agxDefaultContrastApprox(vec3 x) {
  vec3 x2 = x * x;
  vec3 x4 = x2 * x2;
  return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;
}

vec3 agxLinear(vec3 val) {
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
  val = agx_mat * max(val, vec3(0.0));
  val = clamp(log2(max(val, vec3(1e-6))), -12.47393, 4.026069);
  val = (val - (-12.47393)) / (4.026069 - (-12.47393));
  val = agx_mat_inv * agxDefaultContrastApprox(val);
  return pow(max(val, vec3(0.0)), vec3(2.2));
}

void main() {
  float asp = uRes.x / max(uRes.y, 1.0);
  float t = uT;

  vec2 shake = vec2(0.0);
  float dtSword = t - 12.22;
  if (dtSword > 0.0 && dtSword < 0.55) {
    shake += vec2(sin(dtSword * 46.0), cos(dtSword * 39.0)) * exp(-dtSword * 9.5) * 0.014;
  }
  float dtSeal = t - 21.65;
  if (dtSeal > 0.0 && dtSeal < 0.60) {
    shake += vec2(sin(dtSeal * 40.0), cos(dtSeal * 52.0)) * exp(-dtSeal * 8.5) * 0.016;
  }

  vec2 breath = vec2(sin(uRealT * 0.11) * 0.018, sin(uRealT * 0.083 + 1.0) * 0.011);
  vec2 cam = (uPtr - 0.5) * 0.75 + breath + shake;
  float ripple = evalMultiRipples(vUv, asp);

  vec3 lin = vec3(0.0);
  float agxMix = 0.0;
  float halation = 0.0;

  if (t < 5.8) {
    vec3 paper = evalActPaper(vUv, asp, t, cam, ripple);
    float blendToMtn = smoothstep(4.45, 5.8, t);
    if (blendToMtn > 0.001) {
      lin = mix(paper, evalLandscape(vUv, asp, t, 0.0, cam, 0.0, ripple), blendToMtn);
    } else {
      lin = paper;
    }
    agxMix = blendToMtn;
    halation = blendToMtn * 0.18;
  } else if (t < 18.8) {
    float scrollOff = (t - 5.8) * 0.075;
    float nightMix = smoothstep(11.3, 13.0, t);
    lin = evalLandscape(vUv, asp, t, scrollOff, cam, nightMix, ripple);
    if (t >= 12.0) lin = evalWuxiaOverlay(vUv, asp, t, lin);
    agxMix = 1.0;
    halation = mix(0.20, 0.38, nightMix);
  } else if (t < 21.0) {
    lin = evalBreathSlit(vUv, asp, t - 18.8);
    agxMix = 1.0;
    halation = 0.34;
  } else {
    lin = evalDawnBokeh(vUv, asp, t - 21.0, cam);
    agxMix = 1.0;
    halation = 0.42;
  }

  if (uHold > 0.005) {
    lin += vec3(0.34, 0.24, 0.11) * pow(length((vUv - 0.5) * 1.45), 2.0) * uHold * 0.28;
  }

  // Analytic warm halation + Blender AgX tone curve + midtone grain + triangular dithering
  float peak = max(max(lin.r, lin.g), lin.b);
  lin += vec3(0.42, 0.20, 0.10) * max(peak - 0.9, 0.0) * halation;

  vec3 srgbPaper = toSrgb(clamp(lin, 0.0, 1.0));
  vec3 srgbAgx = toSrgb(agxLinear(lin));
  srgbAgx = clamp((srgbAgx - 0.5) * 1.24 + 0.5, 0.0, 1.0);
  float agxLum = dot(srgbAgx, vec3(0.2126, 0.7152, 0.0722));
  srgbAgx = clamp(mix(vec3(agxLum), srgbAgx, 1.22), 0.0, 1.0);
  srgbAgx = clamp(srgbAgx * vec3(1.03, 1.00, 0.96) + vec3(0.002, 0.004, 0.008) * (1.0 - srgbAgx), 0.0, 1.0);
  vec3 srgb = mix(srgbPaper, srgbAgx, agxMix);

  vec2 vc = vUv - 0.5;
  srgb *= clamp(1.0 - 0.30 * dot(vc, vc) * mix(0.20, 1.0, agxMix), 0.58, 1.0);

  float luma = dot(srgb, vec3(0.2126, 0.7152, 0.0722));
  float midWeight = 4.0 * luma * (1.0 - luma);
  srgb += (hash12(gl_FragCoord.xy + fract(uRealT * 17.3) * 256.0) - 0.5) * 0.016 * midWeight;

  float n1 = hash12(gl_FragCoord.xy + fract(uRealT * 13.7) * 191.0);
  float n2 = hash12(gl_FragCoord.xy + fract(uRealT * 29.1) * 313.0 + 17.0);
  float dither = (n1 + n2 - 1.0) / 255.0;
  vec3 finalCol = clamp(srgb + dither * step(srgb, vec3(0.9985)), 0.0, 1.0);

  float endFade = 1.0 - smoothstep(25.35, 26.0, t);
  oColor = vec4(mix(vec3(0.063, 0.051, 0.075), finalCol, endFade), 1.0);
}`;

const QUALITY_STEPS = [1.0, 0.82, 0.66, 0.52] as const;
const MAX_PIXEL_AREA = 1280 * 720;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smooth01(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / Math.max(1e-5, e1 - e0));
  return t * t * (3 - 2 * t);
}

interface SceneUniforms {
  res: WebGLUniformLocation | null;
  t: WebGLUniformLocation | null;
  realT: WebGLUniformLocation | null;
  ptr: WebGLUniformLocation | null;
  ripples: WebGLUniformLocation | null;
  hold: WebGLUniformLocation | null;
}

export class StoryPrologueRenderer {
  private readonly canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext | null = null;
  private ctx2d: CanvasRenderingContext2D | null = null;
  private vao: WebGLVertexArrayObject | null = null;
  private prog: WebGLProgram | null = null;
  private uniforms: SceneUniforms | null = null;
  private readonly rippleScratch = new Float32Array(9);
  private qualityIdx = 0;
  private emaFrameMs = 16.6;
  private lastSampleAt = 0;
  private disposed = false;
  readonly mode: 'webgl2' | 'canvas2d';

  private readonly onContextLost = (e: Event): void => {
    e.preventDefault();
    this.releaseGL();
    if (!this.disposed) {
      this.ctx2d = this.canvas.getContext('2d');
    }
  };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.canvas.addEventListener('webglcontextlost', this.onContextLost);
    if (this.initWebGL2()) {
      this.mode = 'webgl2';
    } else {
      this.ctx2d = canvas.getContext('2d');
      this.mode = 'canvas2d';
    }
    this.resize();
  }

  private releaseGL(): void {
    const gl = this.gl;
    if (gl) {
      if (this.vao) gl.deleteVertexArray(this.vao);
      if (this.prog) gl.deleteProgram(this.prog);
    }
    this.gl = null;
    this.prog = null;
    this.uniforms = null;
    this.vao = null;
  }

  private initWebGL2(): boolean {
    try {
      const gl = this.canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'default',
        preserveDrawingBuffer: false,
      });
      if (!gl) return false;

      const vs = gl.createShader(gl.VERTEX_SHADER);
      const fs = gl.createShader(gl.FRAGMENT_SHADER);
      if (!vs || !fs) {
        if (vs) gl.deleteShader(vs);
        if (fs) gl.deleteShader(fs);
        return false;
      }

      gl.shaderSource(vs, VERT_SRC);
      gl.compileShader(vs);
      gl.shaderSource(fs, FRAG_SRC);
      gl.compileShader(fs);
      if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS) || !gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
        console.warn('[StoryPrologueRenderer] Shader compile failed:', gl.getShaderInfoLog(fs) || gl.getShaderInfoLog(vs));
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        return false;
      }

      const prog = gl.createProgram();
      if (!prog) {
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        return false;
      }
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.warn('[StoryPrologueRenderer] Program link failed:', gl.getProgramInfoLog(prog));
        gl.deleteProgram(prog);
        return false;
      }

      this.gl = gl;
      this.vao = gl.createVertexArray();
      this.prog = prog;
      this.uniforms = {
        res: gl.getUniformLocation(prog, 'uRes'),
        t: gl.getUniformLocation(prog, 'uT'),
        realT: gl.getUniformLocation(prog, 'uRealT'),
        ptr: gl.getUniformLocation(prog, 'uPtr'),
        ripples: gl.getUniformLocation(prog, 'uRipples[0]'),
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
    const maxDpr = vw < 820 ? 1.25 : 1.5;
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

  private packRipples(state: PrologueRenderState): void {
    this.rippleScratch.fill(0);
    if (state.ripples && state.ripples.length > 0) {
      const n = Math.min(3, state.ripples.length);
      for (let i = 0; i < n; i++) {
        const r = state.ripples[i];
        const pulse = clamp01(1 - r.age / 1.35);
        this.rippleScratch[i * 3] = r.u;
        this.rippleScratch[i * 3 + 1] = 1 - r.v;
        this.rippleScratch[i * 3 + 2] = pulse;
      }
    } else if (state.clickPulse > 0.001) {
      this.rippleScratch[0] = state.clickU;
      this.rippleScratch[1] = 1 - state.clickV;
      this.rippleScratch[2] = state.clickPulse;
    }
  }

  render(state: PrologueRenderState, nowMs: number): void {
    if (this.disposed) return;

    if (this.lastSampleAt > 0) {
      const frameMs = Math.min(120, Math.max(4, nowMs - this.lastSampleAt));
      this.emaFrameMs = this.emaFrameMs * 0.84 + frameMs * 0.16;
      if (this.emaFrameMs > 24 && this.qualityIdx < QUALITY_STEPS.length - 1) {
        this.qualityIdx++;
        this.emaFrameMs = 17;
        this.resize();
      } else if (this.emaFrameMs < 12 && this.qualityIdx > 0) {
        this.qualityIdx--;
        this.emaFrameMs = 15;
        this.resize();
      }
    }
    this.lastSampleAt = nowMs;

    if (this.gl && this.prog && this.uniforms) {
      const gl = this.gl;
      if (gl.isContextLost()) {
        this.releaseGL();
        this.ctx2d = this.canvas.getContext('2d');
      } else {
        this.packRipples(state);
        if (this.vao) gl.bindVertexArray(this.vao);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, this.canvas.width, this.canvas.height);
        gl.useProgram(this.prog);
        gl.uniform2f(this.uniforms.res, this.canvas.width, this.canvas.height);
        gl.uniform1f(this.uniforms.t, state.t);
        gl.uniform1f(this.uniforms.realT, state.realTime);
        gl.uniform2f(this.uniforms.ptr, state.ptrX, state.ptrY);
        gl.uniform3fv(this.uniforms.ripples, this.rippleScratch);
        gl.uniform1f(this.uniforms.hold, state.holdWeight);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        return;
      }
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

      ctx.fillStyle = '#334543';
      ctx.fillRect(0, 0, w, h * 0.065);
      ctx.fillRect(0, h * 0.935, w, h * 0.065);
      ctx.fillStyle = '#c59d56';
      ctx.fillRect(0, h * 0.065, w, 1.5);
      ctx.fillRect(0, h * 0.935, w, 1.5);

      const sweepP = smooth01(0.2, 2.05, t);
      if (sweepP > 0.01) {
        ctx.save();
        ctx.strokeStyle = 'rgba(20, 42, 48, 0.86)';
        ctx.lineWidth = Math.max(8, h * 0.032);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(w * 0.14, h * 0.64);
        ctx.quadraticCurveTo(w * 0.5, h * 0.56, w * (0.14 + 0.72 * sweepP), h * (0.64 - 0.12 * sweepP));
        ctx.stroke();
        ctx.restore();
      }

      const dropR = Math.pow(smooth01(1.92, 4.05, t), 0.56) * Math.hypot(w, h) * 0.74;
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
      const night = smooth01(11.3, 13.0, t);
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, night > 0.5 ? '#0b151e' : '#1e4248');
      sky.addColorStop(0.68, night > 0.5 ? '#162d36' : '#d6b681');
      sky.addColorStop(1, '#101a20');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      const sx = w * 0.71;
      const sy = h * 0.24;
      const sunGrad = ctx.createRadialGradient(sx, sy, 0, sx, sy, Math.min(w, h) * 0.16);
      sunGrad.addColorStop(0, night > 0.5 ? 'rgba(220,235,248,0.95)' : 'rgba(255,242,212,0.96)');
      sunGrad.addColorStop(0.3, night > 0.5 ? 'rgba(130,175,205,0.35)' : 'rgba(235,180,100,0.35)');
      sunGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(sx, sy, Math.min(w, h) * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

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

      if (t >= 7.2 && t <= 12.2) {
        const bx = w * (0.3 + (t - 7.0) * 0.042);
        const by = h * 0.785;
        ctx.fillStyle = '#080c12';
        ctx.beginPath();
        ctx.ellipse(bx, by, w * 0.032, h * 0.01, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(246, 186, 86, 0.9)';
        ctx.beginPath();
        ctx.arc(bx + w * 0.025, by - h * 0.012, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      if (t >= 10.05 && t < 12.22) {
        const cardA = smooth01(10.05, 10.65, t) * (1 - smooth01(12.02, 12.22, t));
        for (let i = 0; i < 3; i++) {
          ctx.save();
          ctx.globalAlpha = cardA * 0.92;
          ctx.translate(w * (0.5 + (i - 1) * 0.085), h * 0.36);
          ctx.rotate((i - 1) * 0.18);
          ctx.fillStyle = '#f5ebd6';
          ctx.strokeStyle = '#e0b96e';
          ctx.lineWidth = 2;
          ctx.fillRect(-w * 0.025, -h * 0.065, w * 0.05, h * 0.13);
          ctx.strokeRect(-w * 0.025, -h * 0.065, w * 0.05, h * 0.13);
          ctx.restore();
        }
      }

      if (t >= 12.2 && t <= 15.6) {
        const slashAlpha = smooth01(12.2, 12.5, t) * (1 - smooth01(13.6, 15.6, t));
        const p = clamp01((t - 12.2) / 1.0);
        ctx.save();
        ctx.globalAlpha = slashAlpha;
        ctx.strokeStyle = '#f6dfb0';
        ctx.lineWidth = Math.max(2, h * 0.008);
        ctx.beginPath();
        ctx.moveTo(w * 0.05, h * 0.66);
        ctx.quadraticCurveTo(w * 0.5, h * 0.42, w * (0.05 + 0.9 * p), h * (0.66 - 0.36 * p));
        ctx.stroke();
        ctx.restore();
      }
    } else if (t < 21.0) {
      const localT = t - 18.8;
      const closeIn = smooth01(0, 0.78, localT);
      ctx.fillStyle = '#110d14';
      ctx.fillRect(0, 0, w, h);
      const slitW = Math.max(4, w * (1 - closeIn * 0.99));
      const slit = ctx.createLinearGradient(w * 0.5 - slitW * 0.5, 0, w * 0.5 + slitW * 0.5, 0);
      slit.addColorStop(0, 'rgba(216,180,108,0)');
      slit.addColorStop(0.5, 'rgba(245,222,176,0.9)');
      slit.addColorStop(1, 'rgba(216,180,108,0)');
      ctx.fillStyle = slit;
      ctx.fillRect(w * 0.5 - Math.max(16, slitW * 0.5), h * 0.12, Math.max(32, slitW), h * 0.76);
    } else {
      const localT = t - 21.0;
      const openP = smooth01(0, 0.92, localT);
      const dawn = ctx.createRadialGradient(w * 0.5, h * 0.54, 0, w * 0.5, h * 0.52, Math.max(w, h) * 0.72);
      dawn.addColorStop(0, '#c87e34');
      dawn.addColorStop(0.36, '#3d1f18');
      dawn.addColorStop(1, '#100d13');
      ctx.fillStyle = dawn;
      ctx.fillRect(0, 0, w, h);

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
    this.canvas.removeEventListener('webglcontextlost', this.onContextLost);
    this.releaseGL();
    this.ctx2d = null;
  }
}
