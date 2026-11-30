/**
 * Zero-asset 48 kHz procedural Chinese Wuxia & Ink-Wash Landscape WebAudio DSP soundstage
 * for the 26-second Story & Era Prologue.
 *
 * Distilled from `cinematic-webgl-craft` (`audio-dsp-core.js` & `audio-foley-and-beds.js`):
 * - Deterministic xorshift32 PRNG & Chamberlin State Variable Filter (SVF)
 * - Fractional-delay Karplus-Strong silk-string guqin with 绰/注 pitch glides & 3-band paulownia box body
 * - Expressive bamboo Dongxiao synthesis with embouchure chiff, breath noise & delayed vibrato
 * - Three crossfading bowed-string/erhu PADsynth beds (D-Gong -> B-Yu tension -> Silence -> D-Gong dawn)
 * - Continuous mountain-wind & river-water ambient bed with pointer-coupled breath modulation
 * - Ceremonial Tang 建鼓 war-drum ostinato & six hero-specific acoustic flourishes (zero ascending scale plinks)
 * - 2.15s procedural Silk-Pavilion stereo convolution IR + mastering DynamicsCompressor & soft tanh ceiling
 */

const TAU = Math.PI * 2;
const clamp = (v: number, lo = 0, hi = 1): number => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const smoothstep = (e0: number, e1: number, x: number): number => {
  const t = clamp((x - e0) / Math.max(1e-5, e1 - e0));
  return t * t * (3 - 2 * t);
};

// Warm mid-low D-Gong pentatonic palette (宫 D, 商 E, 角 F#, 徵 A, 羽 B) for interactive water/guqin response
const INTERACTIVE_GUQIN_HZ = [
  146.83, // D3
  164.81, // E3
  185.0,  // F#3
  220.0,  // A3
  246.94, // B3
  293.66, // D4
] as const;

export function xorshift32(seed: number): () => number {
  let s = (Math.imul(seed | 0, 2654435761) >>> 0) || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s >>>= 0;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

export class ChamberlinSVF {
  private a = 0;
  private b = 0;
  lp = 0;
  bp = 0;
  hp = 0;
  private k = 1;
  private a1 = 0;
  private a2 = 0;
  private a3 = 0;

  constructor(freq = 0, q = 0.7, private readonly sr = 48000) {
    if (freq > 0) this.set(freq, q);
  }

  set(freq: number, q = 0.7): void {
    const g = Math.tan((Math.PI * Math.min(Math.max(10, freq), this.sr * 0.44)) / this.sr);
    this.k = 1 / Math.max(0.08, q);
    this.a1 = 1 / (1 + g * (g + this.k));
    this.a2 = g * this.a1;
    this.a3 = g * this.a2;
  }

  run(x: number): number {
    const v3 = x - this.b;
    const v1 = this.a1 * this.a + this.a2 * v3;
    const v2 = this.b + this.a2 * this.a + this.a3 * v3;
    this.a = 2 * v1 - this.a;
    this.b = 2 * v2 - this.b;
    this.lp = v2;
    this.bp = v1 * this.k;
    this.hp = x - this.k * v1 - v2;
    return v2;
  }
}

function addModal(
  buf: Float32Array,
  freq: number,
  amp: number,
  decay60Sec: number,
  {at = 0, ph = 0, atk = 0.003, sr = 48000} = {},
): void {
  if (freq > sr * 0.42 || freq < 12) return;
  let idx = Math.floor(at * sr);
  const len = buf.length;
  const decay = Math.exp(-6.91 / (Math.max(0.015, decay60Sec) * sr));
  const w = (TAU * freq) / sr;
  const cosR = Math.cos(w) * decay;
  const sinR = Math.sin(w) * decay;
  let s = amp * Math.sin(ph);
  let c = amp * Math.cos(ph);
  const atkSamples = Math.max(1, atk * sr);
  const end = Math.min(len, idx + Math.ceil(decay60Sec * sr * 1.4));
  for (let m = 0; idx < end; idx++, m++) {
    if (idx >= 0) {
      buf[idx] += m < atkSamples ? s * (0.5 - 0.5 * Math.cos((Math.PI * m) / atkSamples)) : s;
    }
    const ns = s * cosR + c * sinR;
    c = c * cosR - s * sinR;
    s = ns;
  }
}

function addSweep(
  buf: Float32Array,
  at: number,
  dur: number,
  freqFn: (u: number) => number,
  envFn: (u: number) => number,
  sr = 48000,
): void {
  const start = Math.floor(at * sr);
  const count = Math.floor(dur * sr);
  let phase = 0;
  for (let i = 0; i < count && start + i < buf.length; i++) {
    const u = i / Math.max(1, count);
    if (start + i >= 0) buf[start + i] += Math.sin(phase) * envFn(u);
    phase += (TAU * freqFn(u)) / sr;
  }
}

function addFilteredNoise(
  buf: Float32Array,
  rng: () => number,
  at: number,
  dur: number,
  mode: 'lp' | 'bp' | 'hp',
  freqFn: (u: number) => number,
  q: number,
  envFn: (u: number) => number,
  sr = 48000,
): void {
  const svf = new ChamberlinSVF(0, q, sr);
  const start = Math.floor(at * sr);
  const count = Math.floor(dur * sr);
  for (let i = 0; i < count && start + i < buf.length; i++) {
    const u = i / Math.max(1, count);
    if ((i & 15) === 0) svf.set(freqFn(u), q);
    svf.run(rng() * 2 - 1);
    if (start + i >= 0) buf[start + i] += svf[mode] * envFn(u);
  }
}

/**
 * Micro-grain Xuan-paper & bristle burst filtered through a 3-band BP bank + 8.2 kHz LP.
 */
export function addGrainBurst(
  buf: Float32Array,
  rng: () => number,
  at: number,
  dur: number,
  grainCount: number,
  posFn: (r: number) => number,
  gain: number,
  fMin = 1500,
  fMax = 6500,
  sr = 48000,
): void {
  const tmpLen = Math.ceil(dur * sr) + Math.ceil(0.04 * sr);
  const tmp = new Float32Array(tmpLen);
  for (let k = 0; k < grainCount; k++) {
    const pos = Math.floor(clamp(posFn(rng())) * dur * sr);
    const amp = Math.pow(rng(), 3.0) * (rng() < 0.5 ? -1 : 1);
    const grainLen = 6 + Math.floor(rng() * rng() * 140);
    for (let j = 0; j < grainLen && pos + j < tmp.length; j++) {
      tmp[pos + j] += amp * (rng() * 2 - 1) * (1 - j / grainLen);
    }
  }
  const f1 = new SVF3Wrap(lerp(fMin, fMax, 0.12), 1.2, sr);
  const f2 = new SVF3Wrap(lerp(fMin, fMax, 0.45), 1.4, sr);
  const f3 = new SVF3Wrap(fMax, 1.0, sr);
  const lpOut = new SVF3Wrap(8200, 0.6, sr);
  const start = Math.floor(at * sr);
  for (let i = 0; i < tmp.length && start + i < buf.length; i++) {
    if (start + i < 0) continue;
    const x = tmp[i];
    f1.run(x);
    f2.run(x);
    f3.run(x);
    buf[start + i] += gain * lpOut.run(f1.bp * 0.9 + f2.bp * 0.8 + f3.bp * 0.45);
  }
}

class SVF3Wrap extends ChamberlinSVF {}

/**
 * Genuine fractional-delay Karplus-Strong plucked silk-string guqin note with 绰/注 pitch glide,
 * subtle finger-on-silk friction transient, and 3-band paulownia wooden soundbox resonance.
 */
export function synthKarplusGuqinNote(
  chL: Float32Array,
  chR: Float32Array,
  rng: () => number,
  freqStart: number,
  freqEnd: number,
  at: number,
  dur: number,
  gain: number,
  pan = 0,
  sr = 48000,
  opts: {
    dampCoeff?: number;
    decay60Sec?: number;
    glideStart?: number;
    glideEnd?: number;
    vibDepth?: number;
    warmLpHz?: number;
  } = {},
): void {
  const fLo = Math.max(42, Math.min(freqStart, freqEnd));
  const cap = Math.ceil(sr / fLo) + 24;
  const ring = new Float32Array(cap);

  // Soft silk-string excitation: low-passed pink-like noise + pluck-position comb notch (0.18)
  let lp = 0;
  for (let i = 0; i < cap; i++) {
    lp += (rng() * 2 - 1 - lp) * 0.28;
    ring[i] = lp;
  }
  const nInit = Math.max(8, Math.floor(sr / Math.max(42, freqStart)));
  const combOffset = Math.max(2, Math.floor(nInit * 0.18));
  const orig = ring.slice();
  for (let i = 0; i < cap; i++) {
    ring[i] = orig[i] - 0.82 * orig[(i + combOffset) % cap];
  }

  const count = Math.max(1, Math.floor(dur * sr));
  const mono = new Float32Array(count);
  const dampCoeff = clamp(opts.dampCoeff ?? 0.48, 0.2, 0.72);
  const decay60 = Math.max(0.35, opts.decay60Sec ?? Math.max(1.2, dur * 0.92));
  const glideStart = opts.glideStart ?? 0.04;
  const glideEnd = opts.glideEnd ?? 0.36;
  const vibDepth = opts.vibDepth ?? 0.0032;

  let writeIdx = 0;
  let dampState = 0;
  for (let i = 0; i < count; i++) {
    const u = i / count;
    const glide = smoothstep(glideStart, glideEnd, u);
    const vib = smoothstep(0.32, 0.72, u) * Math.sin((TAU * 4.5 * i) / sr) * vibDepth;
    const freq = Math.max(42, lerp(freqStart, freqEnd, glide) * (1 + vib));
    const d = clamp(sr / freq - 0.5, 4, cap - 4);
    let readPos = writeIdx - d;
    if (readPos < 0) readPos += cap;
    const idx0 = Math.floor(readPos) % cap;
    const idx1 = (idx0 + 1) % cap;
    const frac = readPos - Math.floor(readPos);
    const s = ring[idx0] + (ring[idx1] - ring[idx0]) * frac;

    dampState = s * (1 - dampCoeff) + dampState * dampCoeff;
    const loopDecay = Math.min(0.9985, Math.exp(-6.91 / Math.max(8, decay60 * freq)));
    ring[writeIdx] = dampState * loopDecay;
    writeIdx = (writeIdx + 1) % cap;

    const atkEnv = Math.min(1, i / (0.009 * sr));
    const tailEnv = u > 0.86 ? smoothstep(1, 0.86, u) : 1;
    mono[i] = s * atkEnv * tailEnv;
  }

  // Subtle finger-on-silk brush transient at onset
  addFilteredNoise(
    mono,
    rng,
    0,
    Math.min(0.055, dur * 0.25),
    'bp',
    u => lerp(freqStart * 2.4, freqStart * 1.2, u),
    2.2,
    u => Math.exp(-u * 8) * 0.14,
    sr,
  );

  // 3-band paulownia wooden soundbox resonance + warm low-pass rolloff (zero metallic ring)
  const boxLo = new ChamberlinSVF(145, 1.8, sr);
  const boxMid = new ChamberlinSVF(285, 2.0, sr);
  const boxHi = new ChamberlinSVF(520, 1.4, sr);
  const warmLp = new ChamberlinSVF(opts.warmLpHz ?? 1550, 0.65, sr);

  const start = Math.floor(at * sr);
  const p01 = clamp(pan * 0.5 + 0.5);
  const gL = gain * Math.cos(p01 * Math.PI * 0.5);
  const gR = gain * Math.sin(p01 * Math.PI * 0.5);
  const cross = 0.16 * gain;

  for (let i = 0; i < count; i++) {
    const dst = start + i;
    if (dst < 0 || dst >= chL.length) continue;
    const raw = mono[i];
    boxLo.run(raw);
    boxMid.run(raw);
    boxHi.run(raw);
    const shaped = warmLp.run(raw * 0.62 + boxLo.bp * 0.55 + boxMid.bp * 0.48 + boxHi.bp * 0.24);
    chL[dst] += shaped * gL + (i > 18 ? mono[i - 18] * cross * 0.35 : 0);
    chR[dst] += shaped * gR - (i > 29 ? mono[i - 29] * cross * 0.35 : 0);
  }
}

/**
 * Warm bamboo Dongxiao note: mellow fundamental + subtle 2nd/3rd wood harmonics,
 * pitch-tracked breath turbulence, soft embouchure chiff onset, and expressive vibrato.
 */
function synthXiaoNote(
  chL: Float32Array,
  chR: Float32Array,
  rng: () => number,
  freqStart: number,
  freqEnd: number,
  at: number,
  dur: number,
  gain: number,
  pan = 0,
  sr = 48000,
): void {
  const count = Math.max(1, Math.floor(dur * sr));
  const mono = new Float32Array(count);
  const freqAt = (u: number): number => {
    const slide = smoothstep(0.0, 0.16, u);
    const vibEnv = smoothstep(0.22, 0.55, u) * (1 - smoothstep(0.84, 1.0, u));
    const vib = Math.sin(u * dur * TAU * 5.1) * 0.0085 * vibEnv;
    return lerp(freqStart, freqEnd, slide) * (1 + vib);
  };
  const envAt = (u: number): number => smoothstep(0.0, 0.14, u) * (1 - smoothstep(0.76, 1.0, u));

  addSweep(mono, 0, dur, freqAt, u => envAt(u) * 0.62, sr);
  addSweep(mono, 0, dur, u => freqAt(u) * 2.0, u => envAt(u) * 0.14, sr);
  addSweep(mono, 0, dur, u => freqAt(u) * 3.0, u => envAt(u) * 0.045, sr);
  addFilteredNoise(mono, rng, 0, dur, 'bp', freqAt, 8.5, u => envAt(u) * 0.28, sr);
  // Soft bamboo embouchure chiff
  addFilteredNoise(
    mono,
    rng,
    0,
    Math.min(0.065, dur * 0.3),
    'bp',
    u => freqStart * lerp(2.2, 1.5, u),
    2.6,
    u => Math.sin(u * Math.PI) * 0.24,
    sr,
  );

  const warmLp = new ChamberlinSVF(2200, 0.6, sr);
  const start = Math.floor(at * sr);
  const p01 = clamp(pan * 0.5 + 0.5);
  const gL = gain * Math.cos(p01 * Math.PI * 0.5);
  const gR = gain * Math.sin(p01 * Math.PI * 0.5);
  for (let i = 0; i < count; i++) {
    const dst = start + i;
    if (dst < 0 || dst >= chL.length) continue;
    const y = warmLp.run(mono[i]);
    chL[dst] += y * gL;
    chR[dst] += y * gR;
  }
}

function normalizeStereo(
  channels: [Float32Array, Float32Array],
  peak = 0.85,
  sr = 48000,
  fadeSec = 0.008,
): [Float32Array, Float32Array] {
  let maxAbs = 0;
  for (const ch of channels) {
    let xPrev = 0;
    let yPrev = 0;
    const pole = 1 - (TAU * 18) / sr;
    for (let i = 0; i < ch.length; i++) {
      const x = ch[i];
      yPrev = x - xPrev + pole * yPrev;
      xPrev = x;
      ch[i] = yPrev;
    }
    const fadeSamples = Math.min(ch.length, Math.floor(fadeSec * sr));
    for (let i = 0; i < fadeSamples; i++) {
      ch[ch.length - 1 - i] *= i / Math.max(1, fadeSamples);
    }
    for (let i = 0; i < ch.length; i++) {
      const a = Math.abs(ch[i]);
      if (a > maxAbs) maxAbs = a;
    }
  }
  const scale = maxAbs > 1e-6 ? peak / maxAbs : 0;
  for (const ch of channels) {
    for (let i = 0; i < ch.length; i++) ch[i] *= scale;
  }
  return channels;
}

function toAudioBuffer(ctx: AudioContext, channels: [Float32Array, Float32Array], sr: number): AudioBuffer {
  const buf = ctx.createBuffer(2, channels[0].length, sr);
  buf.getChannelData(0).set(channels[0]);
  buf.getChannelData(1).set(channels[1]);
  return buf;
}

/** Pure DSP preview generator for unit verification of guqin/xiao/drum timbre & warmth. */
export function buildGuqinWaveguideSamples(freq = 146.83, dur = 1.6, sr = 48000): [Float32Array, Float32Array] {
  const len = Math.ceil(dur * sr);
  const L = new Float32Array(len);
  const R = new Float32Array(len);
  const rng = xorshift32(Math.round(freq * 97));
  synthKarplusGuqinNote(L, R, rng, freq, freq * 1.12246, 0.01, dur - 0.02, 0.85, -0.1, sr);
  return normalizeStereo([L, R], 0.82, sr);
}

/** Pure DSP phrase preview (Act I guqin + Act II xiao + Act III war-drum) for deterministic verification. */
export function synthesizeProloguePhrasePreview(sr = 48000): {
  guqin: [Float32Array, Float32Array];
  xiao: [Float32Array, Float32Array];
  drum: [Float32Array, Float32Array];
  paper: [Float32Array, Float32Array];
} {
  return {
    guqin: buildGuqinPhraseRaw(sr),
    xiao: buildXiaoLandscapeRaw(sr),
    drum: buildWarDrumPulseRaw(sr),
    paper: buildScrollUnrollRaw(sr),
  };
}

function buildSilkHallIR(ctx: AudioContext): AudioBuffer {
  const sr = ctx.sampleRate || 48000;
  const dur = 2.15;
  const len = Math.ceil(dur * sr);
  const L = new Float32Array(len);
  const R = new Float32Array(len);
  const rngL = xorshift32(618);
  const rngR = xorshift32(1127);
  const svfL = new ChamberlinSVF(1950, 0.68, sr);
  const svfR = new ChamberlinSVF(1820, 0.68, sr);
  const taps = [0.011, 0.019, 0.031, 0.047, 0.067, 0.089, 0.107, 0.118];
  for (let k = 0; k < taps.length; k++) {
    const idx = Math.floor(taps[k] * sr);
    const amp = 0.28 * Math.pow(0.76, k);
    if (idx < len) {
      L[idx] += amp * (k % 2 === 0 ? 1 : 0.7);
      R[idx] += amp * (k % 2 === 1 ? 1 : 0.7);
    }
  }
  for (let i = 0; i < len; i++) {
    const u = i / len;
    const env = Math.exp(-u * 4.6) * smoothstep(0, 0.014, u);
    L[i] += svfL.run(rngL() * 2 - 1) * env * 0.44;
    R[i] += svfR.run(rngR() * 2 - 1) * env * 0.44;
  }
  return toAudioBuffer(ctx, normalizeStereo([L, R], 0.5, sr, 0.08), sr);
}

/**
 * Seamless stereo bowed-string / erhu-formant PADsynth loop locked to integer cycle counts.
 */
function buildBowedPadLoop(
  ctx: AudioContext,
  seed: number,
  notes: readonly {hz: number; gain: number}[],
  formantGain = 0.55,
): AudioBuffer {
  const sr = ctx.sampleRate || 48000;
  const dur = 4.0;
  const len = Math.floor(dur * sr);
  const L = new Float32Array(len);
  const R = new Float32Array(len);
  const rng = xorshift32(seed);

  for (const note of notes) {
    const harmonics: readonly [number, number][] = [
      [1, 1.0],
      [2, 0.36 * formantGain],
      [3, 0.16 * formantGain],
    ];
    for (const [hMul, hAmp] of harmonics) {
      const freq = note.hz * hMul;
      if (freq > 1400) continue;
      // Bowed-string body formant shaping around 280 / 540 / 1080 Hz
      const formant =
        0.55 +
        0.55 * Math.exp(-Math.pow((freq - 280) / 140, 2)) +
        0.38 * Math.exp(-Math.pow((freq - 540) / 210, 2)) +
        0.18 * Math.exp(-Math.pow((freq - 1080) / 340, 2));
      const baseCycles = Math.round(freq * dur);
      for (let k = -2; k <= 2; k++) {
        const cycles = Math.max(1, baseCycles + k);
        const weight = Math.exp(-(k * k) / 3.4) * note.gain * hAmp * formant * 0.22;
        const phL = rng() * TAU;
        // Mono-bass phase lock below 150 Hz for grounded weight
        const phR = freq < 150 ? phL : phL + (rng() - 0.5) * 1.45;
        const w = (TAU * cycles) / len;
        const cosW = Math.cos(w);
        const sinW = Math.sin(w);
        let sL = Math.sin(phL) * weight;
        let cL = Math.cos(phL) * weight;
        let sR = Math.sin(phR) * weight;
        let cR = Math.cos(phR) * weight;
        for (let i = 0; i < len; i++) {
          L[i] += sL;
          R[i] += sR;
          const nSL = sL * cosW + cL * sinW;
          cL = cL * cosW - sL * sinW;
          sL = nSL;
          const nSR = sR * cosW + cR * sinW;
          cR = cR * cosW - sR * sinW;
          sR = nSR;
        }
      }
    }
  }
  return toAudioBuffer(ctx, normalizeStereo([L, R], 0.54, sr, 0), sr);
}

/**
 * Seamless 4.5s mountain-valley breeze + soft river water ambient loop.
 */
function buildWindRiverLoop(ctx: AudioContext): AudioBuffer {
  const sr = ctx.sampleRate || 48000;
  const dur = 4.5;
  const len = Math.floor(dur * sr);
  const L = new Float32Array(len);
  const R = new Float32Array(len);
  const rngL = xorshift32(755);
  const rngR = xorshift32(907);

  const windL = new ChamberlinSVF(260, 0.85, sr);
  const windR = new ChamberlinSVF(240, 0.85, sr);
  const waterL = new ChamberlinSVF(620, 1.3, sr);
  const waterR = new ChamberlinSVF(680, 1.3, sr);

  for (let i = 0; i < len; i++) {
    const u = i / len;
    const swell = 0.65 + 0.35 * Math.sin(u * TAU);
    const shimmer = 0.65 + 0.35 * Math.sin(u * TAU * 3 + 0.8);
    if ((i & 31) === 0) {
      windL.set(220 + 95 * swell, 0.85);
      windR.set(205 + 90 * swell, 0.85);
      waterL.set(540 + 240 * shimmer, 1.25);
      waterR.set(590 + 220 * shimmer, 1.25);
    }
    const nL = rngL() * 2 - 1;
    const nR = rngR() * 2 - 1;
    windL.run(nL);
    windR.run(nR);
    waterL.run(nL);
    waterR.run(nR);
    L[i] = windL.lp * 0.58 * swell + waterL.bp * 0.22 * shimmer;
    R[i] = windR.lp * 0.58 * swell + waterR.bp * 0.22 * shimmer;
  }
  // Crossfade loop seam cleanly
  const xfade = Math.floor(0.25 * sr);
  for (let i = 0; i < xfade; i++) {
    const a = i / xfade;
    const wA = Math.sin(a * Math.PI * 0.5);
    const wB = Math.cos(a * Math.PI * 0.5);
    const srcIdx = len - xfade + i;
    L[i] = L[i] * wA + L[srcIdx] * wB;
    R[i] = R[i] * wA + R[srcIdx] * wB;
  }
  return toAudioBuffer(ctx, normalizeStereo([L, R], 0.42, sr, 0), sr);
}

function buildScrollUnrollRaw(sr = 48000): [Float32Array, Float32Array] {
  const len = Math.ceil(1.1 * sr);
  const L = new Float32Array(len);
  const R = new Float32Array(len);
  const rngL = xorshift32(618);
  const rngR = xorshift32(619);
  addGrainBurst(L, rngL, 0.01, 0.68, 280, r => Math.pow(r, 1.3), 0.72, 1600, 5600, sr);
  addGrainBurst(R, rngR, 0.025, 0.68, 280, r => Math.pow(r, 1.3), 0.72, 1500, 5400, sr);
  // Soft rosewood scroll roller thump
  addModal(L, 155, 0.26, 0.14, {at: 0.015, atk: 0.004, sr});
  addModal(R, 160, 0.24, 0.14, {at: 0.018, atk: 0.004, ph: 0.4, sr});
  return normalizeStereo([L, R], 0.72, sr);
}

/** 2.2s gentle mountain-pass breeze + soft silk-scroll air swell for Act II valley reveal. */
function buildValleyRevealBuffer(ctx: AudioContext): AudioBuffer {
  const sr = ctx.sampleRate || 48000;
  const dur = 2.2;
  const len = Math.ceil(dur * sr);
  const L = new Float32Array(len);
  const R = new Float32Array(len);
  const rngL = xorshift32(5801);
  const rngR = xorshift32(5802);

  addFilteredNoise(
    L,
    rngL,
    0.0,
    dur,
    'bp',
    u => lerp(240, 760, Math.sin(u * Math.PI * 0.82)),
    0.95,
    u => Math.sin(u * Math.PI) * Math.exp(-u * 0.55) * 0.62,
    sr,
  );
  addFilteredNoise(
    R,
    rngR,
    0.04,
    dur - 0.04,
    'bp',
    u => lerp(270, 720, Math.sin(u * Math.PI * 0.82)),
    0.95,
    u => Math.sin(u * Math.PI) * Math.exp(-u * 0.55) * 0.62,
    sr,
  );
  addGrainBurst(L, rngL, 0.05, 0.85, 220, r => Math.sin(r * Math.PI), 0.34, 1200, 3600, sr);
  addGrainBurst(R, rngR, 0.08, 0.85, 220, r => Math.sin(r * Math.PI), 0.34, 1150, 3450, sr);
  return toAudioBuffer(ctx, normalizeStereo([L, R], 0.58, sr), sr);
}

function buildBrushInkBuffer(ctx: AudioContext): AudioBuffer {
  const sr = ctx.sampleRate || 48000;
  const len = Math.ceil(1.4 * sr);
  const L = new Float32Array(len);
  const R = new Float32Array(len);
  const rngL = xorshift32(713);
  const rngR = xorshift32(714);
  // Low organic ink droplet (no high ping)
  addSweep(
    L,
    0.02,
    0.28,
    u => lerp(290, 132, Math.pow(u, 0.55)),
    u => Math.sin(Math.min(1, u * 6) * Math.PI * 0.5) * Math.exp(-u * 6.2) * 0.45,
    sr,
  );
  addSweep(
    R,
    0.024,
    0.28,
    u => lerp(285, 136, Math.pow(u, 0.55)),
    u => Math.sin(Math.min(1, u * 6) * Math.PI * 0.5) * Math.exp(-u * 6.2) * 0.45,
    sr,
  );
  // Velvety wet goat-hair brush sweep across Xuan paper grain
  addFilteredNoise(
    L,
    rngL,
    0.04,
    0.85,
    'bp',
    u => (u < 0.35 ? lerp(640, 1320, u / 0.35) : lerp(1320, 480, (u - 0.35) / 0.65)),
    1.8,
    u => Math.sin(u * Math.PI) * Math.exp(-u * 2.1) * 0.42,
    sr,
  );
  addFilteredNoise(
    R,
    rngR,
    0.06,
    0.85,
    'bp',
    u => (u < 0.35 ? lerp(610, 1260, u / 0.35) : lerp(1260, 450, (u - 0.35) / 0.65)),
    1.8,
    u => Math.sin(u * Math.PI) * Math.exp(-u * 2.1) * 0.42,
    sr,
  );
  addGrainBurst(L, rngL, 0.08, 0.6, 120, r => r, 0.25, 1400, 4200, sr);
  addGrainBurst(R, rngR, 0.1, 0.6, 120, r => r, 0.25, 1400, 4200, sr);
  return toAudioBuffer(ctx, normalizeStereo([L, R], 0.72, sr), sr);
}

function buildInkFloodBuffer(ctx: AudioContext): AudioBuffer {
  const sr = ctx.sampleRate || 48000;
  const len = Math.ceil(1.8 * sr);
  const L = new Float32Array(len);
  const R = new Float32Array(len);
  const rngL = xorshift32(755);
  const rngR = xorshift32(756);
  // Deep capillary pine-soot wash swell
  addFilteredNoise(
    L,
    rngL,
    0,
    1.65,
    'lp',
    u => (u < 0.32 ? lerp(120, 480, u / 0.32) : lerp(480, 160, (u - 0.32) / 0.68)),
    0.7,
    u => Math.sin(Math.pow(u, 0.6) * Math.PI) * 0.62,
    sr,
  );
  addFilteredNoise(
    R,
    rngR,
    0.02,
    1.65,
    'lp',
    u => (u < 0.32 ? lerp(125, 460, u / 0.32) : lerp(460, 155, (u - 0.32) / 0.68)),
    0.7,
    u => Math.sin(Math.pow(u, 0.6) * Math.PI) * 0.62,
    sr,
  );
  addSweep(
    L,
    0.04,
    1.2,
    u => lerp(74, 55, u),
    u => Math.sin(Math.min(1, u * 4) * Math.PI * 0.5) * Math.exp(-u * 2.8) * 0.42,
    sr,
  );
  addSweep(
    R,
    0.04,
    1.2,
    u => lerp(74, 55, u),
    u => Math.sin(Math.min(1, u * 4) * Math.PI * 0.5) * Math.exp(-u * 2.8) * 0.42,
    sr,
  );
  return toAudioBuffer(ctx, normalizeStereo([L, R], 0.74, sr), sr);
}

function buildGuqinPhraseRaw(sr = 48000): [Float32Array, Float32Array] {
  const len = Math.ceil(4.4 * sr);
  const L = new Float32Array(len);
  const R = new Float32Array(len);
  const rng = xorshift32(901);
  // Meditative Act I guqin phrase: open D3 -> warm A3 -> expressive 绰 slide A3->B3 -> tender A3 settle
  synthKarplusGuqinNote(L, R, rng, 146.83, 146.83, 0.02, 2.2, 0.75, -0.25, sr, {decay60Sec: 2.3});
  synthKarplusGuqinNote(L, R, rng, 220.0, 220.0, 0.72, 1.9, 0.64, 0.15, sr, {decay60Sec: 1.9});
  synthKarplusGuqinNote(L, R, rng, 220.0, 246.94, 1.55, 2.1, 0.78, -0.08, sr, {
    glideStart: 0.08,
    glideEnd: 0.34,
    decay60Sec: 2.2,
  });
  synthKarplusGuqinNote(L, R, rng, 220.0, 220.0, 2.85, 1.5, 0.52, 0.12, sr, {decay60Sec: 1.7});
  return normalizeStereo([L, R], 0.8, sr);
}

function buildXiaoLandscapeRaw(sr = 48000): [Float32Array, Float32Array] {
  const len = Math.ceil(5.2 * sr);
  const L = new Float32Array(len);
  const R = new Float32Array(len);
  const rng = xorshift32(1070);
  // Expressive Tang-Song Dongxiao melody: A4 -> B4 -> D5 -> B4 -> A4 -> F#4 -> E4 -> D4
  synthXiaoNote(L, R, rng, 415.3, 440.0, 0.04, 1.15, 0.56, -0.18, sr);
  synthXiaoNote(L, R, rng, 440.0, 493.88, 1.05, 0.92, 0.62, -0.06, sr);
  synthXiaoNote(L, R, rng, 523.25, 587.33, 1.85, 1.25, 0.68, 0.12, sr);
  synthXiaoNote(L, R, rng, 493.88, 440.0, 2.95, 0.88, 0.52, 0.04, sr);
  synthXiaoNote(L, R, rng, 369.99, 329.63, 3.68, 0.82, 0.48, -0.1, sr);
  synthXiaoNote(L, R, rng, 329.63, 293.66, 4.35, 0.82, 0.42, 0.0, sr);
  return normalizeStereo([L, R], 0.68, sr);
}

function buildRiverRainBuffer(ctx: AudioContext): AudioBuffer {
  const sr = ctx.sampleRate || 48000;
  const len = Math.ceil(3.2 * sr);
  const L = new Float32Array(len);
  const R = new Float32Array(len);
  const rngL = xorshift32(1088);
  const rngR = xorshift32(1089);
  addFilteredNoise(
    L,
    rngL,
    0.0,
    3.0,
    'bp',
    u => lerp(950, 2200, Math.sin(u * Math.PI)),
    1.1,
    u => Math.sin(u * Math.PI) * 0.34,
    sr,
  );
  addFilteredNoise(
    R,
    rngR,
    0.08,
    3.0,
    'bp',
    u => lerp(1020, 2100, Math.sin(u * Math.PI)),
    1.1,
    u => Math.sin(u * Math.PI) * 0.34,
    sr,
  );
  // Subtle bamboo-leaf rain drops (soft warm low-mid pops)
  for (let k = 0; k < 6; k++) {
    const at = 0.25 + k * 0.42 + rngL() * 0.18;
    const f = 320 + rngL() * 190;
    const target = k % 2 === 0 ? L : R;
    addSweep(
      target,
      at,
      0.16,
      u => f * (1 + 0.55 * u * u),
      u => Math.sin(Math.min(1, u * 8) * Math.PI * 0.5) * Math.exp(-u * 6.5) * 0.22,
      sr,
    );
  }
  return toAudioBuffer(ctx, normalizeStereo([L, R], 0.58, sr), sr);
}

function buildGuqinQuestionBuffer(ctx: AudioContext): AudioBuffer {
  const sr = ctx.sampleRate || 48000;
  const len = Math.ceil(3.4 * sr);
  const L = new Float32Array(len);
  const R = new Float32Array(len);
  const rng = xorshift32(1102);
  // Grounded D2 open string + unresolved E3 -> F#3 -> A3 绰 slide
  synthKarplusGuqinNote(L, R, rng, 73.42, 73.42, 0.02, 2.8, 0.62, 0.0, sr, {
    decay60Sec: 2.7,
    warmLpHz: 1100,
  });
  synthKarplusGuqinNote(L, R, rng, 164.81, 185.0, 0.14, 1.5, 0.68, -0.18, sr, {
    glideStart: 0.06,
    glideEnd: 0.28,
  });
  synthKarplusGuqinNote(L, R, rng, 185.0, 220.0, 1.05, 2.2, 0.78, 0.18, sr, {
    glideStart: 0.12,
    glideEnd: 0.42,
    decay60Sec: 2.3,
  });
  return toAudioBuffer(ctx, normalizeStereo([L, R], 0.78, sr), sr);
}

function buildSwordCleaveBuffer(ctx: AudioContext): AudioBuffer {
  const sr = ctx.sampleRate || 48000;
  const len = Math.ceil(2.0 * sr);
  const L = new Float32Array(len);
  const R = new Float32Array(len);
  const rngL = xorshift32(1162);
  const rngR = xorshift32(1207);

  // Scabbard draw rasp (0..0.24s)
  addFilteredNoise(
    L,
    rngL,
    0.0,
    0.26,
    'bp',
    u => lerp(1400, 2900, u),
    3.4,
    u => Math.sin(u * Math.PI) * 0.36,
    sr,
  );
  // Sweeping stereo aerodynamic wind shear (L -> R)
  addFilteredNoise(
    L,
    rngL,
    0.06,
    0.78,
    'bp',
    u => (u < 0.34 ? lerp(240, 2100, u / 0.34) : lerp(2100, 390, (u - 0.34) / 0.66)),
    2.1,
    u => Math.pow(Math.sin(clamp(u) * Math.PI), 0.7) * (1.2 - u * 0.65) * 0.78,
    sr,
  );
  addFilteredNoise(
    R,
    rngR,
    0.12,
    0.82,
    'bp',
    u => (u < 0.32 ? lerp(260, 2250, u / 0.32) : lerp(2250, 360, (u - 0.32) / 0.68)),
    2.1,
    u => Math.pow(Math.sin(clamp(u) * Math.PI), 0.7) * (0.45 + u * 0.75) * 0.78,
    sr,
  );
  // Deep sub-impact thump + dark forged-steel body resonance (no shrill metallic high ping)
  addSweep(
    L,
    0.18,
    0.55,
    u => 36 + 56 * Math.exp(-u * 9),
    u => Math.sin(Math.min(1, u * 24) * Math.PI * 0.5) * Math.exp(-u * 4.5) * 0.75,
    sr,
  );
  addSweep(
    R,
    0.18,
    0.55,
    u => 36 + 56 * Math.exp(-u * 9),
    u => Math.sin(Math.min(1, u * 24) * Math.PI * 0.5) * Math.exp(-u * 4.5) * 0.75,
    sr,
  );
  addModal(L, 587.33, 0.24, 1.3, {at: 0.18, atk: 0.01, sr});
  addModal(R, 589.1, 0.24, 1.35, {at: 0.19, atk: 0.01, ph: 0.55, sr});
  addModal(L, 880.0, 0.11, 0.85, {at: 0.19, atk: 0.008, sr});
  addModal(R, 1174.66, 0.06, 0.55, {at: 0.2, atk: 0.008, sr});
  return toAudioBuffer(ctx, normalizeStereo([L, R], 0.86, sr), sr);
}

function addTangDrumHit(
  L: Float32Array,
  R: Float32Array,
  rng: () => number,
  at: number,
  gain: number,
  pan = 0,
  sr = 48000,
): void {
  const p01 = clamp(pan * 0.5 + 0.5);
  const gL = gain * Math.cos(p01 * Math.PI * 0.5);
  const gR = gain * Math.sin(p01 * Math.PI * 0.5);
  addSweep(
    L,
    at,
    0.42,
    u => 44 + 74 * Math.exp(-u * 10),
    u => Math.sin(Math.min(1, u * 28) * Math.PI * 0.5) * Math.exp(-u * 5.8) * gL,
    sr,
  );
  addSweep(
    R,
    at,
    0.42,
    u => 44 + 74 * Math.exp(-u * 10),
    u => Math.sin(Math.min(1, u * 28) * Math.PI * 0.5) * Math.exp(-u * 5.8) * gR,
    sr,
  );
  addModal(L, 146, 0.24 * gL, 0.18, {at, atk: 0.002, sr});
  addModal(R, 149, 0.24 * gR, 0.18, {at, atk: 0.002, ph: 0.35, sr});
  addFilteredNoise(L, rng, at, 0.06, 'lp', () => 780, 0.85, u => Math.exp(-u * 12) * 0.32 * gL, sr);
  addFilteredNoise(R, rng, at, 0.06, 'lp', () => 780, 0.85, u => Math.exp(-u * 12) * 0.32 * gR, sr);
}

function addWoodClapper(L: Float32Array, R: Float32Array, rng: () => number, at: number, gain: number, pan = 0, sr = 48000): void {
  const p01 = clamp(pan * 0.5 + 0.5);
  const gL = gain * Math.cos(p01 * Math.PI * 0.5);
  const gR = gain * Math.sin(p01 * Math.PI * 0.5);
  addModal(L, 760, 0.42 * gL, 0.055, {at, atk: 0.001, sr});
  addModal(R, 772, 0.42 * gR, 0.055, {at, atk: 0.001, ph: 0.2, sr});
  addModal(L, 1340, 0.22 * gL, 0.035, {at, atk: 0.001, sr});
  addModal(R, 1355, 0.22 * gR, 0.035, {at, atk: 0.001, sr});
  addFilteredNoise(L, rng, at, 0.018, 'bp', () => 1650, 1.2, u => Math.exp(-u * 10) * 0.4 * gL, sr);
  addFilteredNoise(R, rng, at, 0.018, 'bp', () => 1650, 1.2, u => Math.exp(-u * 10) * 0.4 * gR, sr);
}

function buildWarDrumPulseRaw(sr = 48000): [Float32Array, Float32Array] {
  const len = Math.ceil(5.6 * sr);
  const L = new Float32Array(len);
  const R = new Float32Array(len);
  const rng = xorshift32(1285);
  // Ceremonial Tang 建鼓 ostinato synced to the 6 hero entries (12.85s -> 18.45s)
  const beats = [0.15, 1.0, 1.85, 2.7, 3.55, 4.4];
  for (let i = 0; i < beats.length; i++) {
    const t = beats[i];
    addTangDrumHit(L, R, rng, t, 0.72 + i * 0.04, (i - 2.5) * 0.14, sr);
    addTangDrumHit(L, R, rng, t + 0.42, 0.34, 0, sr);
    addWoodClapper(L, R, rng, t + 0.21, 0.26, i % 2 === 0 ? -0.3 : 0.3, sr);
    addWoodClapper(L, R, rng, t + 0.63, 0.22, i % 2 === 0 ? 0.3 : -0.3, sr);
  }
  // Quiet rising roll leading into Act IV breath silence
  for (let k = 0; k < 5; k++) {
    addTangDrumHit(L, R, rng, 4.82 + k * 0.11, 0.22 + k * 0.08, 0, sr);
  }
  return normalizeStereo([L, R], 0.82, sr, 0.08);
}

function buildHeroFlourishBuffer(ctx: AudioContext, id: string): AudioBuffer {
  const sr = ctx.sampleRate || 48000;
  const len = Math.ceil(1.6 * sr);
  const L = new Float32Array(len);
  const R = new Float32Array(len);
  const rng = xorshift32(id.split('').reduce((acc, c) => acc * 31 + c.charCodeAt(0), 17));

  switch (id) {
    case 'touye':
      // 秦琼: low spear-wind whoosh + muffled iron-drum double-beat
      addFilteredNoise(L, rng, 0, 0.42, 'bp', u => lerp(240, 1200, Math.sin(u * Math.PI)), 1.9, u => Math.sin(u * Math.PI) * 0.48, sr);
      addFilteredNoise(R, rng, 0.03, 0.42, 'bp', u => lerp(240, 1200, Math.sin(u * Math.PI)), 1.9, u => Math.sin(u * Math.PI) * 0.48, sr);
      addTangDrumHit(L, R, rng, 0.04, 0.75, -0.4, sr);
      addTangDrumHit(L, R, rng, 0.18, 0.48, -0.35, sr);
      break;
    case 'azao':
      // 文成公主: warm low silk-string 绰 glide D3->E3 + soft airy reed breath
      synthKarplusGuqinNote(L, R, rng, 146.83, 164.81, 0.02, 1.35, 0.75, -0.25, sr, {glideStart: 0.06, glideEnd: 0.35});
      synthXiaoNote(L, R, rng, 293.66, 329.63, 0.06, 1.1, 0.35, -0.25, sr);
      break;
    case 'xiemu':
      // 花蕊夫人: crisp 3-stroke muted pipa silk-flick arpeggio + sleeve swish
      addFilteredNoise(L, rng, 0, 0.28, 'bp', u => lerp(1400, 720, u), 1.4, u => Math.sin(u * Math.PI) * 0.25, sr);
      synthKarplusGuqinNote(L, R, rng, 220.0, 220.0, 0.02, 0.48, 0.58, -0.15, sr, {dampCoeff: 0.58, decay60Sec: 0.6, warmLpHz: 1850});
      synthKarplusGuqinNote(L, R, rng, 246.94, 246.94, 0.11, 0.48, 0.62, -0.08, sr, {dampCoeff: 0.58, decay60Sec: 0.6, warmLpHz: 1850});
      synthKarplusGuqinNote(L, R, rng, 293.66, 293.66, 0.2, 0.65, 0.68, -0.02, sr, {dampCoeff: 0.55, decay60Sec: 0.75, warmLpHz: 1850});
      break;
    case 'erxiang':
      // 刘娥: dignified rosewood court-clapper strike + deep damped low bronze note D3
      addWoodClapper(L, R, rng, 0.02, 0.68, 0.1, sr);
      addModal(L, 146.83, 0.52, 1.25, {at: 0.03, atk: 0.008, sr});
      addModal(R, 147.2, 0.52, 1.25, {at: 0.032, atk: 0.008, ph: 0.45, sr});
      addModal(L, 220.0, 0.2, 0.9, {at: 0.035, atk: 0.01, sr});
      break;
    case 'amo':
      // 苏轼: deep open-string guqin bass D2 + A2 woody resonance + soft river sigh
      synthKarplusGuqinNote(L, R, rng, 73.42, 73.42, 0.01, 1.45, 0.68, 0.22, sr, {decay60Sec: 1.8, warmLpHz: 1100});
      synthKarplusGuqinNote(L, R, rng, 110.0, 110.0, 0.08, 1.35, 0.62, 0.28, sr, {decay60Sec: 1.6, warmLpHz: 1300});
      addFilteredNoise(R, rng, 0.05, 0.9, 'bp', u => lerp(420, 760, Math.sin(u * Math.PI)), 1.5, u => Math.sin(u * Math.PI) * 0.2, sr);
      break;
    default:
      // 辛弃疾: crisp sword-hilt click + taut rising bowed-string tension swell into silence
      addWoodClapper(L, R, rng, 0.015, 0.45, 0.4, sr);
      addModal(L, 920, 0.18, 0.08, {at: 0.015, atk: 0.001, sr});
      addSweep(L, 0.05, 1.15, u => lerp(146.83, 164.81, smoothstep(0.1, 0.7, u)), u => Math.sin(u * Math.PI) * 0.36, sr);
      addSweep(R, 0.05, 1.15, u => lerp(147.2, 165.3, smoothstep(0.1, 0.7, u)), u => Math.sin(u * Math.PI) * 0.36, sr);
      break;
  }
  return toAudioBuffer(ctx, normalizeStereo([L, R], 0.78, sr), sr);
}

function buildScrollCloseBuffer(ctx: AudioContext): AudioBuffer {
  const sr = ctx.sampleRate || 48000;
  const len = Math.ceil(1.3 * sr);
  const L = new Float32Array(len);
  const R = new Float32Array(len);
  const rngL = xorshift32(1880);
  const rngR = xorshift32(1881);
  addGrainBurst(L, rngL, 0.0, 0.72, 220, r => 1 - Math.pow(1 - r, 1.4), 0.62, 1200, 3800, sr);
  addGrainBurst(R, rngR, 0.0, 0.72, 220, r => 1 - Math.pow(1 - r, 1.4), 0.62, 1200, 3800, sr);
  addModal(L, 122, 0.34, 0.16, {at: 0.62, atk: 0.004, sr});
  addModal(R, 125, 0.34, 0.16, {at: 0.625, atk: 0.004, ph: 0.3, sr});
  addSweep(L, 0.1, 0.9, u => lerp(92, 42, u), u => (1 - u) * 0.25, sr);
  addSweep(R, 0.1, 0.9, u => lerp(92, 42, u), u => (1 - u) * 0.25, sr);
  return toAudioBuffer(ctx, normalizeStereo([L, R], 0.7, sr), sr);
}

function buildPreDawnSwellBuffer(ctx: AudioContext): AudioBuffer {
  const sr = ctx.sampleRate || 48000;
  const len = Math.ceil(0.8 * sr);
  const L = new Float32Array(len);
  const R = new Float32Array(len);
  const rng = xorshift32(2045);
  // Warm reversed-style inhale anticipating Act V golden dawn
  addSweep(L, 0.0, 0.65, u => lerp(110, 146.83, u * u), u => Math.pow(u, 2.2) * (1 - smoothstep(0.88, 1, u)) * 0.55, sr);
  addSweep(R, 0.0, 0.65, u => lerp(110.4, 147.2, u * u), u => Math.pow(u, 2.2) * (1 - smoothstep(0.88, 1, u)) * 0.55, sr);
  addFilteredNoise(L, rng, 0.02, 0.62, 'bp', u => lerp(260, 1100, u * u), 1.4, u => Math.pow(u, 2.0) * 0.35, sr);
  addFilteredNoise(R, rng, 0.02, 0.62, 'bp', u => lerp(260, 1100, u * u), 1.4, u => Math.pow(u, 2.0) * 0.35, sr);
  return toAudioBuffer(ctx, normalizeStereo([L, R], 0.68, sr), sr);
}

function buildDawnUnrollBuffer(ctx: AudioContext): AudioBuffer {
  const sr = ctx.sampleRate || 48000;
  const len = Math.ceil(2.6 * sr);
  const L = new Float32Array(len);
  const R = new Float32Array(len);
  const rngL = xorshift32(2100);
  const rngR = xorshift32(2101);
  addGrainBurst(L, rngL, 0.0, 0.55, 220, r => Math.pow(r, 1.3), 0.55, 1600, 5200, sr);
  addGrainBurst(R, rngR, 0.0, 0.55, 220, r => Math.pow(r, 1.3), 0.55, 1600, 5200, sr);
  // Warm distant bronze temple gong bloom (low-mid D-Gong partials)
  addModal(L, 73.42, 0.5, 2.4, {at: 0.02, atk: 0.015, sr});
  addModal(R, 73.6, 0.5, 2.4, {at: 0.022, atk: 0.015, ph: 0.4, sr});
  addModal(L, 146.83, 0.38, 2.2, {at: 0.025, atk: 0.012, sr});
  addModal(R, 147.1, 0.38, 2.2, {at: 0.027, atk: 0.012, ph: 0.6, sr});
  addModal(L, 220.0, 0.22, 1.7, {at: 0.03, atk: 0.014, sr});
  addModal(R, 293.66, 0.14, 1.4, {at: 0.035, atk: 0.014, sr});
  return toAudioBuffer(ctx, normalizeStereo([L, R], 0.84, sr), sr);
}

function buildXiaoDawnBuffer(ctx: AudioContext): AudioBuffer {
  const sr = ctx.sampleRate || 48000;
  const len = Math.ceil(4.1 * sr);
  const L = new Float32Array(len);
  const R = new Float32Array(len);
  const rng = xorshift32(2130);
  // Triumphant answering Dongxiao phrase: E4 -> F#4 -> A4 -> B4 -> D5 -> A4
  synthXiaoNote(L, R, rng, 329.63, 369.99, 0.02, 0.72, 0.52, -0.14, sr);
  synthXiaoNote(L, R, rng, 369.99, 440.0, 0.65, 0.82, 0.58, -0.05, sr);
  synthXiaoNote(L, R, rng, 440.0, 493.88, 1.38, 0.78, 0.62, 0.06, sr);
  synthXiaoNote(L, R, rng, 523.25, 587.33, 2.08, 1.05, 0.68, 0.12, sr);
  synthXiaoNote(L, R, rng, 493.88, 440.0, 3.02, 1.0, 0.54, 0.0, sr);
  return toAudioBuffer(ctx, normalizeStereo([L, R], 0.68, sr), sr);
}

function buildSealStampBuffer(ctx: AudioContext): AudioBuffer {
  const sr = ctx.sampleRate || 48000;
  const len = Math.ceil(3.2 * sr);
  const L = new Float32Array(len);
  const R = new Float32Array(len);
  const rng = xorshift32(1022);
  // Heavy carved-stone + lacquer-desk thud + ceremonial Tang drum + warm low D-Gong bronze bell
  const drumEnv = (u: number) => Math.sin(Math.min(1, u * 20) * Math.PI * 0.5) * Math.exp(-u * 4.0);
  addSweep(L, 0.0, 0.75, u => 36 + 88 * Math.exp(-u * 8.0), u => drumEnv(u) * 0.88, sr);
  addSweep(R, 0.0, 0.75, u => 36 + 88 * Math.exp(-u * 8.0), u => drumEnv(u) * 0.88, sr);
  addModal(L, 182, 0.36, 0.24, {at: 0, atk: 0.002, sr});
  addModal(R, 188, 0.36, 0.24, {at: 0, atk: 0.002, ph: 0.35, sr});
  addFilteredNoise(L, rng, 0, 0.12, 'lp', () => 860, 0.85, u => Math.exp(-u * 10) * 0.38, sr);
  addFilteredNoise(R, rng, 0, 0.12, 'lp', () => 860, 0.85, u => Math.exp(-u * 10) * 0.38, sr);

  // Warm low D-Gong bronze bell resonance (146.83 / 220 / 293.66 Hz)
  addModal(L, 146.83, 0.38, 2.7, {at: 0.016, atk: 0.007, sr});
  addModal(R, 147.1, 0.38, 2.7, {at: 0.018, atk: 0.007, ph: 0.45, sr});
  addModal(L, 220.0, 0.22, 2.3, {at: 0.02, atk: 0.008, sr});
  addModal(R, 293.66, 0.14, 1.9, {at: 0.024, atk: 0.009, ph: 0.75, sr});
  return toAudioBuffer(ctx, normalizeStereo([L, R], 0.9, sr), sr);
}

function buildInteractiveGuqinNote(ctx: AudioContext, freq: number): AudioBuffer {
  const sr = ctx.sampleRate || 48000;
  const len = Math.ceil(1.65 * sr);
  const L = new Float32Array(len);
  const R = new Float32Array(len);
  const rng = xorshift32(Math.round(freq * 113));
  // Subtle upward 绰 grace slide + soft water droplet bead
  synthKarplusGuqinNote(L, R, rng, freq * 0.96, freq, 0.005, 1.55, 0.78, 0, sr, {
    glideStart: 0.02,
    glideEnd: 0.18,
    decay60Sec: 1.55,
    warmLpHz: 1480,
  });
  addSweep(
    L,
    0.0,
    0.16,
    u => lerp(340, 520, u * u),
    u => Math.sin(Math.min(1, u * 8) * Math.PI * 0.5) * Math.exp(-u * 7.5) * 0.11,
    sr,
  );
  addSweep(
    R,
    0.0,
    0.16,
    u => lerp(345, 528, u * u),
    u => Math.sin(Math.min(1, u * 8) * Math.PI * 0.5) * Math.exp(-u * 7.5) * 0.11,
    sr,
  );
  return toAudioBuffer(ctx, normalizeStereo([L, R], 0.76, sr), sr);
}

export class PrologueAudio {
  private ctx?: AudioContext;
  private master?: GainNode;
  private dry?: GainNode;
  private wet?: GainNode;
  private padFilter?: BiquadFilterNode;
  private windFilter?: BiquadFilterNode;
  private bedSereneGain?: GainNode;
  private bedTensionGain?: GainNode;
  private bedDawnGain?: GainNode;
  private windGain?: GainNode;
  private readonly loopSources: AudioBufferSourceNode[] = [];
  private readonly buffers = new Map<string, AudioBuffer>();
  private readonly firedCues = new Set<string>();
  private readonly prebuildTimers: ReturnType<typeof setTimeout>[] = [];
  private disposed = false;
  private baseGain = 0;
  private lastInteractiveAt = -1;
  private ptrX = 0.5;
  private ptrY = 0.5;

  /** Create and start inside a real user gesture so browser autoplay policy is satisfied immediately. */
  start(gain: number): void {
    this.baseGain = clamp(gain, 0, 1);
    if (this.disposed || this.baseGain <= 0.001 || typeof window === 'undefined') return;
    const AC = window.AudioContext ?? (window as typeof window & {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (!AC) return;
    try {
      const ctx = new AC();
      this.ctx = ctx;
      if (ctx.state === 'suspended') void ctx.resume().catch(() => {});

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -15;
      comp.knee.value = 12;
      comp.ratio.value = 4;
      comp.attack.value = 0.005;
      comp.release.value = 0.18;

      const shaper = ctx.createWaveShaper();
      const curve = new Float32Array(513);
      for (let i = 0; i < curve.length; i++) {
        const x = (i * 2) / (curve.length - 1) - 1;
        curve[i] = (0.94 * Math.tanh(x * 1.25)) / Math.tanh(1.25);
      }
      shaper.curve = curve;

      const master = ctx.createGain();
      const now = ctx.currentTime;
      master.gain.setValueAtTime(0, now);
      master.gain.linearRampToValueAtTime(this.baseGain * 0.74, now + 0.8);
      master.connect(comp);
      comp.connect(shaper);
      shaper.connect(ctx.destination);
      this.master = master;

      const dry = ctx.createGain();
      dry.gain.value = 0.8;
      dry.connect(master);
      this.dry = dry;

      const wet = ctx.createGain();
      wet.gain.value = 0.34;
      if (typeof ctx.createConvolver === 'function') {
        const conv = ctx.createConvolver();
        conv.buffer = buildSilkHallIR(ctx);
        wet.connect(conv);
        conv.connect(master);
      } else {
        wet.connect(master);
      }
      this.wet = wet;

      // Shared warm low-pass filter for the three crossfading harmonic beds
      const padFilter = ctx.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.setValueAtTime(380, now);
      padFilter.Q.value = 0.7;
      padFilter.connect(dry);
      padFilter.connect(wet);
      this.padFilter = padFilter;

      const startPadLoop = (buf: AudioBuffer, initialGain: number, dest: AudioNode): GainNode => {
        const tNow = ctx.currentTime;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const g = ctx.createGain();
        g.gain.setValueAtTime(initialGain, tNow);
        src.connect(g);
        g.connect(dest);
        src.start(tNow);
        this.loopSources.push(src);
        return g;
      };

      // Movement I-II Serene D-Gong bowed-string bed (built synchronously <12ms)
      const sereneBuf = buildBowedPadLoop(
        ctx,
        960,
        [
          {hz: 73.42, gain: 0.44},
          {hz: 110.0, gain: 0.34},
          {hz: 146.83, gain: 0.3},
          {hz: 164.81, gain: 0.16},
          {hz: 220.0, gain: 0.2},
          {hz: 293.66, gain: 0.12},
        ],
        0.48,
      );
      this.bedSereneGain = startPadLoop(sereneBuf, 0.24, padFilter);

      // Continuous mountain wind + river water ambient bed
      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'lowpass';
      windFilter.frequency.setValueAtTime(420, now);
      windFilter.Q.value = 0.65;
      windFilter.connect(dry);
      windFilter.connect(wet);
      this.windFilter = windFilter;
      const windBuf = buildWindRiverLoop(ctx);
      this.windGain = startPadLoop(windBuf, 0.08, windFilter);

      // Pre-warm opening scroll texture synchronously (<3ms)
      const sr = ctx.sampleRate || 48000;
      this.buffers.set('scrollUnroll', toAudioBuffer(ctx, buildScrollUnrollRaw(sr), sr));

      // Stagger secondary beds & upcoming cues across time-sliced timers so click/rAF never stall
      const prebuildQueue: readonly [number, () => void][] = [
        [
          120,
          () => {
            const tensionBuf = buildBowedPadLoop(
              ctx,
              1162,
              [
                {hz: 61.74, gain: 0.44},
                {hz: 92.5, gain: 0.34},
                {hz: 123.47, gain: 0.32},
                {hz: 146.83, gain: 0.24},
                {hz: 164.81, gain: 0.16},
                {hz: 220.0, gain: 0.15},
              ],
              0.62,
            );
            this.bedTensionGain = startPadLoop(tensionBuf, 0, padFilter);
          },
        ],
        [
          260,
          () => {
            const dawnBuf = buildBowedPadLoop(
              ctx,
              1210,
              [
                {hz: 73.42, gain: 0.42},
                {hz: 110.0, gain: 0.34},
                {hz: 146.83, gain: 0.3},
                {hz: 185.0, gain: 0.2},
                {hz: 220.0, gain: 0.24},
                {hz: 246.94, gain: 0.14},
                {hz: 293.66, gain: 0.16},
                {hz: 329.63, gain: 0.1},
              ],
              0.72,
            );
            this.bedDawnGain = startPadLoop(dawnBuf, 0, padFilter);
          },
        ],
        [360, () => this.buffers.set('brushInk', buildBrushInkBuffer(ctx))],
        [620, () => this.buffers.set('inkFlood', buildInkFloodBuffer(ctx))],
        [950, () => this.buffers.set('guqinOpening', toAudioBuffer(ctx, buildGuqinPhraseRaw(sr), sr))],
        [1180, () => this.buffers.set('valleyReveal', buildValleyRevealBuffer(ctx))],
        [1400, () => this.buffers.set('xiaoLandscape', toAudioBuffer(ctx, buildXiaoLandscapeRaw(sr), sr))],
        [1850, () => this.buffers.set('riverRain', buildRiverRainBuffer(ctx))],
        [2200, () => this.buffers.set('guqinQuestion', buildGuqinQuestionBuffer(ctx))],
        [2550, () => this.buffers.set('swordCleave', buildSwordCleaveBuffer(ctx))],
        [2850, () => this.buffers.set('warDrumPulse', toAudioBuffer(ctx, buildWarDrumPulseRaw(sr), sr))],
        [3100, () => this.buffers.set('hero-touye', buildHeroFlourishBuffer(ctx, 'touye'))],
        [3250, () => this.buffers.set('hero-azao', buildHeroFlourishBuffer(ctx, 'azao'))],
        [3400, () => this.buffers.set('hero-xiemu', buildHeroFlourishBuffer(ctx, 'xiemu'))],
        [3550, () => this.buffers.set('hero-erxiang', buildHeroFlourishBuffer(ctx, 'erxiang'))],
        [3700, () => this.buffers.set('hero-amo', buildHeroFlourishBuffer(ctx, 'amo'))],
        [3850, () => this.buffers.set('hero-laohuan', buildHeroFlourishBuffer(ctx, 'laohuan'))],
        [4000, () => this.buffers.set('scrollClose', buildScrollCloseBuffer(ctx))],
        [4120, () => this.buffers.set('preDawnSwell', buildPreDawnSwellBuffer(ctx))],
        [4240, () => this.buffers.set('dawnUnroll', buildDawnUnrollBuffer(ctx))],
        [4380, () => this.buffers.set('xiaoDawn', buildXiaoDawnBuffer(ctx))],
        [4520, () => this.buffers.set('sealStamp', buildSealStampBuffer(ctx))],
      ];

      for (const [delayMs, build] of prebuildQueue) {
        const timer = setTimeout(() => {
          if (this.disposed || this.ctx !== ctx) return;
          try {
            build();
          } catch {
            /* Ignore optional prebuild error on teardown. */
          }
        }, delayMs);
        this.prebuildTimers.push(timer);
      }
    } catch {
      this.disposeImmediate();
    }
  }

  setSuspended(hidden: boolean): void {
    if (!this.ctx || this.disposed) return;
    try {
      if (hidden && this.ctx.state === 'running') void this.ctx.suspend().catch(() => {});
      else if (!hidden && this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {});
    } catch {
      /* Optional lifecycle suspend. */
    }
  }

  setPointer(ptrX: number, ptrY: number): void {
    this.ptrX = clamp(ptrX);
    this.ptrY = clamp(ptrY);
  }

  /** Synchronize crossfading harmonic beds, reactive wind/water ambience & narrative cues to `tSec` (0..26s). */
  update(tSec: number, holdWeight: number): void {
    const ctx = this.ctx;
    if (!ctx || this.disposed || this.baseGain <= 0.001) return;
    if (ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const hold = clamp(holdWeight);

    // Three-movement harmonic crossfade + Act IV breath silence
    let sereneTarget = 0.0;
    let tensionTarget = 0.0;
    let dawnTarget = 0.0;
    let windTarget = 0.08;
    let padHz = 420;
    let windHz = 460;

    if (tSec < 5.8) {
      sereneTarget = lerp(0.16, 0.28, smoothstep(0.0, 4.8, tSec));
      windTarget = lerp(0.06, 0.14, smoothstep(2.0, 5.8, tSec));
      padHz = lerp(340, 680, smoothstep(0.4, 5.6, tSec));
      windHz = 420;
    } else if (tSec < 12.2) {
      const toTension = smoothstep(9.2, 12.1, tSec);
      sereneTarget = 0.28 * (1 - toTension);
      tensionTarget = 0.26 * toTension;
      windTarget = lerp(0.2, 0.26, smoothstep(5.8, 11.5, tSec));
      padHz = lerp(680, 1120, smoothstep(5.8, 11.4, tSec));
      windHz = lerp(520, 820, smoothstep(6.0, 11.5, tSec));
    } else if (tSec < 18.8) {
      sereneTarget = 0.0;
      tensionTarget = lerp(0.32, 0.26, smoothstep(16.8, 18.8, tSec));
      windTarget = lerp(0.24, 0.12, smoothstep(14.5, 18.8, tSec));
      padHz = lerp(1140, 1480, smoothstep(12.2, 17.0, tSec));
      windHz = lerp(920, 520, smoothstep(12.4, 18.8, tSec));
    } else if (tSec < 21.0) {
      // Act IV Breath Silence: drop all beds into hushed stillness
      sereneTarget = 0.0;
      tensionTarget = 0.04 * (1 - smoothstep(18.8, 19.4, tSec));
      dawnTarget = 0.04 * smoothstep(20.4, 21.0, tSec);
      windTarget = 0.04;
      padHz = 220;
      windHz = 240;
    } else {
      // Act V Golden Dawn Unroll
      sereneTarget = 0.0;
      tensionTarget = 0.0;
      dawnTarget = lerp(0.32, 0.14, smoothstep(24.0, 26.0, tSec));
      windTarget = lerp(0.18, 0.08, smoothstep(22.0, 26.0, tSec));
      padHz = lerp(740, 1780, smoothstep(21.0, 23.4, tSec));
      windHz = lerp(680, 480, smoothstep(21.2, 25.5, tSec));
    }

    // Gaze & co-breathing hold modulation
    padHz *= lerp(1, 0.72, hold);
    windHz *= lerp(0.84, 1.18, clamp(0.5 + (this.ptrX - 0.5) * 0.5 + (0.5 - this.ptrY) * 0.5));

    try {
      this.padFilter?.frequency.setTargetAtTime(padHz, now, 0.14);
      this.windFilter?.frequency.setTargetAtTime(windHz, now, 0.16);
      this.bedSereneGain?.gain.setTargetAtTime(sereneTarget, now, 0.18);
      this.bedTensionGain?.gain.setTargetAtTime(tensionTarget, now, 0.18);
      this.bedDawnGain?.gain.setTargetAtTime(dawnTarget, now, 0.18);
      this.windGain?.gain.setTargetAtTime(windTarget, now, 0.18);
    } catch {
      /* Ignore automation errors on teardown. */
    }

    const sr = ctx.sampleRate || 48000;
    // Narrative & physical soundscape cues (each fires once)
    this.fireOnce('scrollUnroll', tSec >= 0.08, () =>
      this.playOneShot('scrollUnroll', () => toAudioBuffer(ctx, buildScrollUnrollRaw(sr), sr), 0.42, 0.25),
    );
    this.fireOnce('brushInk', tSec >= 0.55, () =>
      this.playOneShot('brushInk', () => buildBrushInkBuffer(ctx), 0.52, 0.36, 0.16),
    );
    this.fireOnce('inkFlood', tSec >= 1.92, () =>
      this.playOneShot('inkFlood', () => buildInkFloodBuffer(ctx), 0.54, 0.4),
    );
    this.fireOnce('guqinOpening', tSec >= 2.65, () =>
      this.playOneShot('guqinOpening', () => toAudioBuffer(ctx, buildGuqinPhraseRaw(sr), sr), 0.56, 0.54),
    );
    this.fireOnce('valleyReveal', tSec >= 5.8, () =>
      this.playOneShot('valleyReveal', () => buildValleyRevealBuffer(ctx), 0.42, 0.42),
    );
    this.fireOnce('xiaoLandscape', tSec >= 6.2, () =>
      this.playOneShot('xiaoLandscape', () => toAudioBuffer(ctx, buildXiaoLandscapeRaw(sr), sr), 0.42, 0.62),
    );
    this.fireOnce('riverRain', tSec >= 8.6, () =>
      this.playOneShot('riverRain', () => buildRiverRainBuffer(ctx), 0.34, 0.48),
    );
    this.fireOnce('guqinQuestion', tSec >= 9.45, () =>
      this.playOneShot('guqinQuestion', () => buildGuqinQuestionBuffer(ctx), 0.52, 0.56),
    );
    this.fireOnce('swordCleave', tSec >= 12.2, () =>
      this.playOneShot('swordCleave', () => buildSwordCleaveBuffer(ctx), 0.66, 0.44),
    );
    this.fireOnce('warDrumPulse', tSec >= 12.85, () =>
      this.playOneShot('warDrumPulse', () => toAudioBuffer(ctx, buildWarDrumPulseRaw(sr), sr), 0.52, 0.32),
    );
    // Six distinct hero acoustic flourishes (replacing ascending scale pings)
    this.fireOnce('hero-touye', tSec >= 13.0, () =>
      this.playOneShot('hero-touye', () => buildHeroFlourishBuffer(ctx, 'touye'), 0.44, 0.38, -0.45),
    );
    this.fireOnce('hero-azao', tSec >= 13.85, () =>
      this.playOneShot('hero-azao', () => buildHeroFlourishBuffer(ctx, 'azao'), 0.44, 0.48, -0.28),
    );
    this.fireOnce('hero-xiemu', tSec >= 14.7, () =>
      this.playOneShot('hero-xiemu', () => buildHeroFlourishBuffer(ctx, 'xiemu'), 0.46, 0.42, -0.1),
    );
    this.fireOnce('hero-erxiang', tSec >= 15.55, () =>
      this.playOneShot('hero-erxiang', () => buildHeroFlourishBuffer(ctx, 'erxiang'), 0.46, 0.42, 0.1),
    );
    this.fireOnce('hero-amo', tSec >= 16.4, () =>
      this.playOneShot('hero-amo', () => buildHeroFlourishBuffer(ctx, 'amo'), 0.48, 0.52, 0.28),
    );
    this.fireOnce('hero-laohuan', tSec >= 17.25, () =>
      this.playOneShot('hero-laohuan', () => buildHeroFlourishBuffer(ctx, 'laohuan'), 0.46, 0.46, 0.45),
    );
    this.fireOnce('scrollClose', tSec >= 18.8, () =>
      this.playOneShot('scrollClose', () => buildScrollCloseBuffer(ctx), 0.42, 0.28),
    );
    this.fireOnce('preDawnSwell', tSec >= 20.42, () =>
      this.playOneShot('preDawnSwell', () => buildPreDawnSwellBuffer(ctx), 0.44, 0.48),
    );
    this.fireOnce('dawnUnroll', tSec >= 21.0, () =>
      this.playOneShot('dawnUnroll', () => buildDawnUnrollBuffer(ctx), 0.56, 0.56),
    );
    this.fireOnce('xiaoDawn', tSec >= 21.32, () =>
      this.playOneShot('xiaoDawn', () => buildXiaoDawnBuffer(ctx), 0.4, 0.62),
    );
    this.fireOnce('sealStamp', tSec >= 21.65, () =>
      this.playOneShot('sealStamp', () => buildSealStampBuffer(ctx), 0.72, 0.48),
    );
  }

  /** Interactive Co-Breathing guqin & water response mapped to horizontal pointer position [0..1] (rate-limited). */
  playInteractivePluck(uX: number, _tSec?: number): void {
    const ctx = this.ctx;
    if (!ctx || this.disposed || ctx.state !== 'running' || this.baseGain <= 0.001) return;
    const now = ctx.currentTime;
    if (this.lastInteractiveAt >= 0 && now - this.lastInteractiveAt < 0.095) return;
    this.lastInteractiveAt = now;

    const u = clamp(uX);
    const idx = Math.min(INTERACTIVE_GUQIN_HZ.length - 1, Math.max(0, Math.floor(u * INTERACTIVE_GUQIN_HZ.length)));
    const hz = INTERACTIVE_GUQIN_HZ[idx];
    const pan = clamp(u * 2 - 1, -0.78, 0.78);
    this.playOneShot(`interactive-${hz}`, () => buildInteractiveGuqinNote(ctx, hz), 0.36, 0.5, pan);
  }

  private fireOnce(id: string, condition: boolean, fn: () => void): void {
    if (!condition || this.firedCues.has(id)) return;
    this.firedCues.add(id);
    fn();
  }

  private playOneShot(
    key: string,
    factory: () => AudioBuffer,
    gain: number,
    wetSend: number,
    pan = 0,
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.dry || this.disposed || ctx.state !== 'running') return;
    try {
      let buffer = this.buffers.get(key);
      if (!buffer) {
        buffer = factory();
        this.buffers.set(key, buffer);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const g = ctx.createGain();
      g.gain.value = gain;

      let out: AudioNode = g;
      if (Math.abs(pan) > 0.02 && typeof ctx.createStereoPanner === 'function') {
        const panner = ctx.createStereoPanner();
        panner.pan.value = clamp(pan, -1, 1);
        g.connect(panner);
        out = panner;
      }

      src.connect(g);
      out.connect(this.dry);
      if (this.wet && wetSend > 0.01) {
        const wg = ctx.createGain();
        wg.gain.value = wetSend;
        out.connect(wg);
        wg.connect(this.wet);
      }
      src.start();
    } catch {
      /* Optional foley cue must never throw. */
    }
  }

  handoff(fadeSec = 0.85): void {
    if (this.disposed) return;
    this.disposed = true;
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) {
      this.disposeImmediate();
      return;
    }
    try {
      const now = ctx.currentTime;
      const dur = Math.max(0.05, fadeSec);
      const param = master.gain;
      if (typeof param.cancelAndHoldAtTime === 'function') param.cancelAndHoldAtTime(now);
      else {
        param.cancelScheduledValues(now);
        param.setValueAtTime(param.value, now);
      }
      param.linearRampToValueAtTime(0, now + dur);
      setTimeout(() => this.disposeImmediate(), Math.round(dur * 1000) + 60);
    } catch {
      this.disposeImmediate();
    }
  }

  disposeImmediate(): void {
    this.disposed = true;
    while (this.prebuildTimers.length) {
      clearTimeout(this.prebuildTimers.pop());
    }
    while (this.loopSources.length) {
      const src = this.loopSources.pop();
      try {
        src?.stop();
      } catch {
        /* Already stopped. */
      }
    }
    const ctx = this.ctx;
    this.ctx = undefined;
    this.master = undefined;
    this.dry = undefined;
    this.wet = undefined;
    this.padFilter = undefined;
    this.windFilter = undefined;
    this.bedSereneGain = undefined;
    this.bedTensionGain = undefined;
    this.bedDawnGain = undefined;
    this.windGain = undefined;
    this.buffers.clear();
    if (ctx && ctx.state !== 'closed') {
      void ctx.close().catch(() => {});
    }
  }
}
