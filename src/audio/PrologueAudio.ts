/**
 * Zero-asset 48 kHz procedural cinema soundstage for the 26-second Story & Era Prologue,
 * rebuilt directly on the `cinematic-webgl-craft` (`The Last Boring Slide`) audio engine:
 *
 * - Real Radix-2 IFFT conjugate-packed stereo PADsynth orchestral loops
 *   (`strings`, `choir`, `oo`, `warm`, `low`, `air`, `iron`, `glass`, `room`, `pink`, `brown`)
 * - Dual procedural stereo convolution IRs (`ir.hall` 4.2s cathedral + `ir.room` 0.55s wood room)
 * - 17 breathing `PadVoice` orchestral & reactive channels with automatic idle retirement
 * - Multi-variant `FOLEY_RECIPES` (`boom`, `slam`, `shimmer`, `bell`, `wave`, `whoosh`,
 *   `paper`, `thud`, `sub`, `drip`, `creak`, `riser`) & Karplus-Strong `pluck` / `marimba` / `glass`
 * - Time-sliced priority generator bank (`warmupPrologueAudio`) that pre-builds raw PCM cleanly
 *   before the user triggers playback without creating any premature `AudioContext`
 */

const TAU = Math.PI * 2;
const F0_D1 = 36.708;
const H = (n: number): number => F0_D1 * n;

const clamp = (v: number, lo = 0, hi = 1): number => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const smoothstep = (x: number): number => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const smoothRange = (e0: number, e1: number, x: number): number =>
  smoothstep((x - e0) / Math.max(1e-5, e1 - e0));
const expDecay = (u: number, rate: number): number => Math.exp(-rate * u);

export function xorshift32(seed: number): () => number {
  let state = (Math.imul(seed | 0, 2654435761) >>> 0) || 1;
  return () => {
    state ^= state << 13;
    state >>>= 0;
    state ^= state >>> 17;
    state >>>= 0;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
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
    const g = Math.tan((Math.PI * Math.min(Math.max(8, freq), this.sr * 0.45)) / this.sr);
    this.k = 1 / Math.max(0.05, q);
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

const allocBuffers = (durSec: number, channels = 1, sr = 48000): Float32Array[] =>
  Array.from({length: channels}, () => new Float32Array(Math.ceil(durSec * sr)));

function addModal(
  buf: Float32Array,
  freq: number,
  amp: number,
  decay60Sec: number,
  {at = 0, ph = 0, atk = 0, sr = 48000} = {},
): void {
  if (freq > sr * 0.42 || freq < 8) return;
  let idx = Math.floor(at * sr);
  const len = buf.length;
  const decayPerSample = Math.exp(-6.91 / (Math.max(0.01, decay60Sec) * sr));
  const w = (TAU * freq) / sr;
  const cosR = Math.cos(w) * decayPerSample;
  const sinR = Math.sin(w) * decayPerSample;
  let s = amp * Math.sin(ph);
  let c = amp * Math.cos(ph);
  const atkSamples = Math.max(1, atk * sr);
  const end = Math.min(len, idx + Math.ceil(decay60Sec * sr * 1.5));
  for (let m = 0; idx < end; idx++, m++) {
    if (idx >= 0) {
      buf[idx] += m < atkSamples ? s * (0.5 - 0.5 * Math.cos((Math.PI * m) / atkSamples)) : s;
    }
    const nextS = s * cosR + c * sinR;
    c = c * cosR - s * sinR;
    s = nextS;
  }
}

function addSweep(
  buf: Float32Array,
  at: number,
  dur: number,
  freqFn: (u: number) => number,
  envFn: (u: number) => number,
  {sr = 48000, ph = 0} = {},
): void {
  const start = Math.floor(at * sr);
  const count = Math.floor(dur * sr);
  let accPhase = ph;
  for (let i = 0; i < count && start + i < buf.length; i++) {
    const u = i / Math.max(1, count);
    if (start + i >= 0) buf[start + i] += Math.sin(accPhase) * envFn(u);
    accPhase += (TAU * freqFn(u)) / sr;
  }
}

function addNoise(
  buf: Float32Array,
  rng: () => number,
  at: number,
  dur: number,
  mode: 'lp' | 'bp' | 'hp',
  freqFn: (u: number) => number,
  q: number,
  envFn: (u: number) => number,
  {sr = 48000} = {},
): void {
  const svf = new ChamberlinSVF(0, 1, sr);
  const start = Math.floor(at * sr);
  const count = Math.floor(dur * sr);
  for (let i = 0; i < count && start + i < buf.length; i++) {
    const u = i / Math.max(1, count);
    if ((i & 15) === 0) svf.set(freqFn(u), q);
    svf.run(rng() * 2 - 1);
    if (start + i >= 0) buf[start + i] += svf[mode] * envFn(u);
  }
}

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
  const tmp = new Float32Array(Math.ceil(dur * sr) + 2000);
  for (let k = 0; k < grainCount; k++) {
    const pos = Math.floor(clamp(posFn(rng())) * dur * sr);
    const amp = Math.pow(rng(), 3.2) * (rng() < 0.5 ? -1 : 1);
    const grainLen = 6 + Math.floor(rng() * rng() * 150);
    for (let j = 0; j < grainLen && pos + j < tmp.length; j++) {
      tmp[pos + j] += amp * (rng() * 2 - 1) * (1 - j / grainLen);
    }
  }
  const f1 = new ChamberlinSVF(lerp(fMin, fMax, 0.12), 1.2, sr);
  const f2 = new ChamberlinSVF(lerp(fMin, fMax, 0.45), 1.4, sr);
  const f3 = new ChamberlinSVF(fMax, 1, sr);
  const lpOut = new ChamberlinSVF(8200, 0.6, sr);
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

function normalizeBuffer(
  channels: Float32Array[],
  peak = 1,
  {fade = 0.004, sr = 48000, dc = true} = {},
): Float32Array[] {
  let maxAbs = 0;
  for (const ch of channels) {
    if (dc) {
      let xPrev = 0;
      let yPrev = 0;
      const pole = 1 - (TAU * 18) / sr;
      for (let i = 0; i < ch.length; i++) {
        const x = ch[i];
        yPrev = x - xPrev + pole * yPrev;
        xPrev = x;
        ch[i] = yPrev;
      }
    }
    const fadeSamples = Math.min(ch.length, Math.floor(fade * sr));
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

// --- Radix-2 Yielding IFFT & Stereo Conjugate-Packed PADsynth ---
const twiddleCache = new Map<number, {c: Float32Array; s: Float32Array}>();

function fftTwiddle(N: number): {c: Float32Array; s: Float32Array} {
  const hit = twiddleCache.get(N);
  if (hit) return hit;
  const half = N >> 1;
  const c = new Float32Array(half);
  const s = new Float32Array(half);
  for (let i = 0; i < half; i++) {
    c[i] = Math.cos((TAU * i) / N);
    s[i] = Math.sin((TAU * i) / N);
  }
  const entry = {c, s};
  twiddleCache.set(N, entry);
  return entry;
}

function* ifftGenerator(re: Float32Array, im: Float32Array): Generator<void, void, unknown> {
  const N = re.length;
  for (let i = 1, j = 0; i < N; i++) {
    let bit = N >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      let tmp = re[i];
      re[i] = re[j];
      re[j] = tmp;
      tmp = im[i];
      im[i] = im[j];
      im[j] = tmp;
    }
    if ((i & 65535) === 0) yield;
  }
  yield;

  const {c, s} = fftTwiddle(N);
  for (let size = 2; size <= N; size <<= 1) {
    const half = size >> 1;
    const step = N / size;
    for (let start = 0, ops = 0; start < N; start += size) {
      for (let k = 0, tw = 0; k < half; k++, tw += step) {
        const i0 = start + k;
        const i1 = i0 + half;
        const wr = c[tw];
        const wi = s[tw];
        const tr = re[i1] * wr - im[i1] * wi;
        const ti = re[i1] * wi + im[i1] * wr;
        re[i1] = re[i0] - tr;
        im[i1] = im[i0] - ti;
        re[i0] += tr;
        im[i0] += ti;
      }
      if ((ops += half) >= 40000) {
        ops = 0;
        yield;
      }
    }
    yield;
  }
}

interface RawAudio {
  ch: Float32Array[];
  sr: number;
}

function* synthSpectrumStereo(
  magSpectrum: Float32Array,
  {seed = 1, sr = 32000, rms = 0.1, mono = 170} = {},
): Generator<void, RawAudio, unknown> {
  const halfN = magSpectrum.length;
  const N = halfN * 2;
  const re = new Float32Array(N);
  const im = new Float32Array(N);
  const rng = xorshift32(seed);
  const monoBin = Math.floor((mono / sr) * N);

  for (let k = 1; k < halfN; k++) {
    const mag = magSpectrum[k];
    if (mag > 1e-9) {
      const phL = rng() * TAU;
      const phR = k < monoBin ? phL : rng() * TAU;
      const lr = mag * Math.cos(phL);
      const li = mag * Math.sin(phL);
      const rr = mag * Math.cos(phR);
      const ri = mag * Math.sin(phR);
      re[k] = lr - ri;
      im[k] = li + rr;
      re[N - k] = lr + ri;
      im[N - k] = -li + rr;
    }
    if ((k & 32767) === 0) yield;
  }
  yield;
  yield* ifftGenerator(re, im);

  for (const buf of [re, im]) {
    let sumSq = 0;
    for (let i = 0; i < N; i++) sumSq += buf[i] * buf[i];
    const gain = rms / Math.sqrt(sumSq / N || 1);
    for (let i = 0; i < N; i++) buf[i] *= gain;
    yield;
  }
  return {ch: [re, im], sr};
}

function* synthPad({
  f,
  parts,
  bw = 26,
  seed = 1,
  N = 1 << 17,
  sr = 32000,
  mono = 170,
  noise = null as ((freq: number) => number) | null,
  rms = 0.1,
}: {
  f: number;
  parts: readonly (readonly [number, number, number?])[];
  bw?: number;
  seed?: number;
  N?: number;
  sr?: number;
  mono?: number;
  noise?: ((freq: number) => number) | null;
  rms?: number;
}): Generator<void, RawAudio, unknown> {
  const halfN = N >> 1;
  const mag = new Float32Array(halfN);
  const binHz = sr / N;
  let partialCount = 0;

  for (const [mult, amp, partBw] of parts) {
    const freq = f * mult;
    if (freq > sr * 0.46) continue;
    const sigmaBins =
      Math.max(binHz * 0.8, ((Math.pow(2, (partBw ?? bw) / 1200) - 1) * freq) / 2) / binHz;
    const centerBin = freq / binHz;
    const lo = Math.max(1, Math.floor(centerBin - 4 * sigmaBins));
    const hi = Math.min(halfN - 1, Math.ceil(centerBin + 4 * sigmaBins));
    const normAmp = amp / Math.sqrt(sigmaBins);
    for (let bin = lo; bin <= hi; bin++) {
      const z = (bin - centerBin) / sigmaBins;
      mag[bin] += normAmp * Math.exp(-z * z);
    }
    if (++partialCount % 24 === 0) yield;
  }
  if (noise) {
    for (let bin = 1; bin < halfN; bin++) mag[bin] += noise(bin * binHz);
  }
  yield;
  return yield* synthSpectrumStereo(mag, {seed, sr, mono, rms});
}

function* synthNoisePad(
  shapeFn: (freqHz: number) => number,
  {N = 1 << 17, seed = 1, sr = 32000, mono = 60, rms = 0.1} = {},
): Generator<void, RawAudio, unknown> {
  const halfN = N >> 1;
  const mag = new Float32Array(halfN);
  const binHz = sr / N;
  for (let bin = 1; bin < halfN; bin++) mag[bin] = shapeFn(bin * binHz);
  yield;
  return yield* synthSpectrumStereo(mag, {seed, sr, mono, rms});
}

function createReverbIR(
  durSec: number,
  {seed = 1, pre = 0, damp = 3, bright = 1, sr = 48000, early = 0} = {},
): () => Generator<void, RawAudio, unknown> {
  return function* () {
    const len = Math.floor(durSec * sr);
    const channels = [new Float32Array(len), new Float32Array(len)];
    for (let chIdx = 0; chIdx < 2; chIdx++) {
      const rng = xorshift32(seed + chIdx * 7);
      const buf = channels[chIdx];
      let lp1 = 0;
      let lp2 = 0;
      const preSamples = Math.floor(pre * sr);
      for (let i = preSamples; i < len; i++) {
        const u = (i - preSamples) / Math.max(1, len - preSamples);
        const coeff = clamp(0.62 * bright * Math.exp(-damp * u) + 0.03, 0.01, 1);
        lp1 += (rng() * 2 - 1 - lp1) * coeff;
        lp2 += (lp1 - lp2) * clamp(coeff * 1.6, 0, 1);
        buf[i] =
          (lp2 * Math.exp(-6.2 * u) * Math.min(1, (i - preSamples) / (0.012 * sr))) /
          Math.sqrt(coeff);
        if ((i & 16383) === 0) yield;
      }
      for (let tap = 0; tap < early; tap++) {
        const pos = Math.floor((0.004 + 0.05 * Math.pow(rng(), 1.3)) * sr);
        if (pos < len) buf[pos] += (rng() < 0.5 ? -1 : 1) * 0.5 * Math.exp(-tap * 0.12);
      }
      let xPrev = 0;
      let yPrev = 0;
      for (let i = 0; i < len; i++) {
        const x = buf[i];
        yPrev = x - xPrev + 0.985 * yPrev;
        xPrev = x;
        buf[i] = yPrev;
      }
    }
    return {ch: channels, sr};
  };
}

// --- Exact PADsynth Spectral Definitions from audio-foley-and-beds.js ---
const harmonicPartials = (count: number, ampFn: (n: number) => number): [number, number][] =>
  Array.from({length: count}, (_, i) => [i + 1, ampFn(i + 1)] as [number, number]).filter(
    pair => pair[1] > 1e-4,
  );

const FORMANT_CHOIR = [
  [700, 190, 1],
  [1150, 210, 0.55],
  [2700, 420, 0.16],
  [3500, 500, 0.06],
] as const;

const FORMANT_OO = [
  [330, 120, 1],
  [720, 170, 0.34],
  [2350, 380, 0.035],
] as const;

const formantEnvelope =
  (baseFreq: number, formants: readonly (readonly [number, number, number])[]) => (mult: number) => {
    const freq = baseFreq * mult;
    let amp = 0;
    for (const [center, width, weight] of formants) {
      amp += weight * Math.exp(-(((freq - center) / width) ** 2));
    }
    return amp / Math.pow(mult, 0.55) + 0.012 / mult;
  };

export type PadName =
  | 'room'
  | 'pink'
  | 'brown'
  | 'low'
  | 'warm'
  | 'strings'
  | 'air'
  | 'iron'
  | 'choir'
  | 'oo'
  | 'glass';

const PAD_BASE_FREQ: Record<PadName, number> = {
  room: 1,
  pink: 1,
  brown: 1,
  low: H(2),
  warm: H(4),
  strings: H(6),
  air: H(12),
  iron: H(3),
  choir: H(6),
  oo: H(8),
  glass: H(12),
};

function makePadGenerator(
  name: PadName,
  {N = 1 << 17, sr = 32000} = {},
): Generator<void, RawAudio, unknown> {
  switch (name) {
    case 'room':
      return synthNoisePad(
        freq =>
          freq < 28
            ? 0
            : (1 / Math.pow(freq, 1.05) / (1 + (freq / 900) ** 2)) *
              (1 + 0.8 * Math.exp(-(((freq - 210) / 60) ** 2))),
        {N, seed: 33, sr, mono: 60},
      );
    case 'pink':
      return synthNoisePad(freq => (freq < 20 ? 0 : 1 / Math.sqrt(freq)), {N, seed: 31, sr, mono: 60});
    case 'brown':
      return synthNoisePad(freq => (freq < 24 ? 0 : 1 / freq), {N, seed: 32, sr, mono: 60});
    case 'low':
      return synthPad({
        f: H(2),
        parts: harmonicPartials(24, n => Math.pow(n, -1.25) / (1 + (n * H(2) / 900) ** 2)),
        bw: 16,
        seed: 12,
        N,
        sr,
        mono: 140,
      });
    case 'warm':
      return synthPad({
        f: H(4),
        parts: harmonicPartials(16, n => Math.pow(n, -1.7) / (1 + (n * H(4) / 1500) ** 2)),
        bw: 20,
        seed: 13,
        N,
        sr,
      });
    case 'strings':
      return synthPad({
        f: H(6),
        parts: harmonicPartials(
          30,
          n =>
            (Math.pow(n, -1.15) * (1 + 0.7 * Math.exp(-(((n * H(6) - 480) / 260) ** 2)))) /
            (1 + (n * H(6) / 3400) ** 2),
        ),
        bw: 26,
        seed: 11,
        N,
        sr,
      });
    case 'air':
      return synthPad({
        f: H(12),
        parts: [
          [1, 1, 60],
          [2, 0.5, 90],
          [3, 0.22, 110],
          [4, 0.16, 130],
          [6, 0.07, 150],
        ],
        bw: 80,
        seed: 19,
        N,
        sr,
        noise: freq => 0.008 * Math.exp(-(((freq - 900) / 900) ** 2)),
      });
    case 'iron':
      return synthPad({
        f: H(3),
        parts: [
          [1, 1, 12],
          [1.47, 0.5, 14],
          [2.09, 0.5, 12],
          [2.56, 0.3, 12],
          [3.41, 0.2, 14],
          [4.53, 0.1, 14],
          [6.2, 0.05, 16],
        ],
        bw: 12,
        seed: 20,
        N,
        sr,
      });
    case 'choir':
      return synthPad({
        f: H(6),
        parts: harmonicPartials(24, formantEnvelope(H(6), FORMANT_CHOIR)),
        bw: 32,
        seed: 14,
        N,
        sr,
        noise: freq =>
          freq > 300 && freq < 5000 ? 0.0014 * Math.exp(-(((freq - 2400) / 1500) ** 2)) : 0,
      });
    case 'oo':
      return synthPad({
        f: H(8),
        parts: harmonicPartials(14, formantEnvelope(H(8), FORMANT_OO)),
        bw: 34,
        seed: 15,
        N,
        sr,
        noise: freq =>
          freq > 300 && freq < 5000 ? 0.0016 * Math.exp(-(((freq - 2400) / 1500) ** 2)) : 0,
      });
    case 'glass':
      return synthPad({
        f: H(12),
        parts: [
          [1, 1, 5],
          [2, 0.16, 8],
          [2.71, 0.1, 10],
          [5.15, 0.03, 14],
          [0.5, 0.05, 4],
        ],
        bw: 5,
        seed: 16,
        N,
        sr,
        mono: 60,
      });
  }
}

/** Synchronous PADsynth helper for unit testing & verification. */
export function synthesizePadLoopSync(
  name: PadName,
  {N = 1 << 15, sr = 24000} = {},
): {ch: [Float32Array, Float32Array]; sr: number} {
  const gen = makePadGenerator(name, {N, sr});
  let step = gen.next();
  while (!step.done) step = gen.next();
  return {ch: [step.value.ch[0], step.value.ch[1]], sr: step.value.sr};
}

/**
 * Exact `makePluck` Karplus-Strong waveguide from `audio-foley-and-beds.js` with
 * comb-offset brightness, 210 Hz soundboard body resonance, and warm 3.6 kHz LP.
 */
export function buildPluckSample(freq: number, seed = 42): [Float32Array, Float32Array] {
  const dur = freq > 400 ? 2.0 : 2.8;
  const [buf] = allocBuffers(dur, 1, 48000);
  const rng = xorshift32(seed);
  const delayLen = 48000 / Math.max(40, freq) - 0.5;
  const N = Math.max(8, Math.floor(delayLen));
  const frac = delayLen - N;
  const ring = new Float32Array(N + 2);
  const ringLen = N + 1;
  let lp = 0;
  for (let i = 0; i < ringLen; i++) {
    lp += (rng() * 2 - 1 - lp) * 0.42;
    ring[i] = lp;
  }
  const combOffset = Math.max(1, Math.floor(N * 0.19));
  const orig = ring.slice();
  for (let i = 0; i < ringLen; i++) {
    ring[i] = orig[i] - 0.85 * orig[(i + combOffset) % ringLen];
  }
  let idx = 0;
  let dampState = 0;
  const decay = Math.exp(-6.91 / (freq * (freq > 400 ? 1.5 : 2.4)));
  const dampCoeff = 0.36;
  for (let i = 0; i < buf.length; i++) {
    const s0 = ring[idx];
    const s1 = ring[(idx + 1) % ringLen];
    dampState = (s0 + (s1 - s0) * (1 - frac)) * (1 - dampCoeff) + dampState * dampCoeff;
    ring[idx] = dampState * decay;
    buf[i] = s0;
    idx = (idx + 1) % ringLen;
  }
  const body = new ChamberlinSVF(210, 1.6, 48000);
  const airLp = new ChamberlinSVF(3600, 0.6, 48000);
  const R = new Float32Array(buf.length);
  for (let i = 0; i < buf.length; i++) {
    body.run(buf[i]);
    const shaped = airLp.run(buf[i] + body.bp * 0.7) * Math.min(1, i / 40);
    buf[i] = shaped;
    // Slight wooden air propagation offset on R for organic spatial width
    R[i] = i >= 18 ? buf[i - 18] * 0.96 + body.lp * 0.04 : shaped * 0.92;
  }
  const norm = normalizeBuffer([buf, R], 0.34, {fade: 0.5, sr: 48000});
  return [norm[0], norm[1]];
}

// --- Authentic Multi-Variant Foley Recipes (distilled from audio-foley-and-beds.js) ---
type FoleyKey =
  | 'paper'
  | 'whoosh'
  | 'thud'
  | 'sub'
  | 'wave'
  | 'drip'
  | 'creak'
  | 'boom'
  | 'slam'
  | 'riser'
  | 'shimmer'
  | 'bell';

const FOLEY_SPECS: Record<
  FoleyKey,
  {variants: number; prio: number; make: (rng: () => number, v: number) => Float32Array[] | Generator<void, Float32Array[], unknown>}
> = {
  paper: {
    variants: 4,
    prio: 0.35,
    make: (rng, v) => {
      const [buf] = allocBuffers(0.5);
      addGrainBurst(buf, rng, 0, 0.34 + 0.1 * rng(), 260, r => Math.pow(r, 1.5), 1);
      addNoise(
        buf,
        rng,
        0,
        0.24,
        'bp',
        u => 2300 + 900 * Math.sin(u * 9 + v),
        0.7,
        u => 0.07 * Math.sin(Math.PI * Math.pow(u, 0.6)) * (0.6 + 0.4 * Math.sin(u * 47 + v)),
      );
      return normalizeBuffer([buf], 0.34, {fade: 0.06});
    },
  },
  whoosh: {
    variants: 3,
    prio: 0.45,
    make: rng => {
      const [chL, chR] = allocBuffers(0.95, 2);
      const peak = 0.46 + rng() * 0.1;
      const env = (u: number) => {
        const s = u < peak ? smoothstep(u / peak) : smoothstep((1 - u) / (1 - peak));
        return s * s;
      };
      const cutoff = (u: number) =>
        260 +
        1500 * Math.pow(u < peak ? smoothstep(u / peak) : smoothstep((1 - u) / (1 - peak)), 1.6) *
          (u < peak ? 1 : 0.8) +
        200 * u;
      addNoise(chL, rng, 0, 0.9, 'bp', cutoff, 0.8, u => env(u) * (1.25 - u * 0.9));
      addNoise(chR, rng, 0.015, 0.9, 'bp', u => cutoff(u) * 1.05, 0.8, u => env(u) * (0.45 + u * 0.9));
      for (const ch of [chL, chR]) {
        addNoise(ch, rng, 0, 0.9, 'lp', u => 160 + 160 * env(u), 0.7, u => env(u) * 0.7);
      }
      return normalizeBuffer([chL, chR], 0.32);
    },
  },
  thud: {
    variants: 3,
    prio: 0.7,
    make: rng => {
      const [buf] = allocBuffers(0.6);
      addSweep(buf, 0, 0.5, u => 44 + 40 * expDecay(u, 14), u => expDecay(u, 6) * Math.min(1, u * 90));
      addModal(buf, 118 + rng() * 12, 0.4, 0.16, {atk: 0.003});
      addModal(buf, 205 + rng() * 20, 0.2, 0.09, {atk: 0.002});
      addNoise(buf, rng, 0, 0.07, 'lp', u => lerp(1400, 200, u), 0.7, u => 0.5 * expDecay(u, 4));
      return normalizeBuffer([buf], 0.46);
    },
  },
  sub: {
    variants: 1,
    prio: 0.75,
    make: () => {
      const [buf] = allocBuffers(2.0);
      addSweep(
        buf,
        0,
        1.95,
        u => H(1) * (1 + 0.15 * Math.sin(Math.PI * u) ** 2),
        u => Math.sin(Math.PI * Math.pow(u, 0.55)) ** 2,
      );
      addSweep(buf, 0, 1.95, () => H(2), u => 0.4 * Math.sin(Math.PI * Math.pow(u, 0.6)) ** 2);
      addSweep(buf, 0, 1.95, () => H(3), u => 0.12 * Math.sin(Math.PI * Math.pow(u, 0.65)) ** 2);
      return normalizeBuffer([buf], 0.36, {fade: 0.2});
    },
  },
  wave: {
    variants: 2,
    prio: 0.85,
    make: function* (rng) {
      const [chL, chR] = allocBuffers(3.2, 2);
      const env = (u: number) =>
        u < 0.38 ? Math.pow(smoothstep(u / 0.38), 1.6) : Math.pow(1 - (u - 0.38) / 0.62, 2.1);
      for (const [ch, delay] of [
        [chL, 0] as const,
        [chR, 0.04] as const,
      ]) {
        addNoise(ch, rng, delay, 3.1, 'lp', u => 180 + 1500 * env(u), 0.6, u => env(u));
        yield;
        addNoise(
          ch,
          rng,
          delay + 0.25,
          2.8,
          'bp',
          u => 3400 - 1200 * u,
          0.7,
          u => 0.16 * Math.pow(env(u), 1.4) * (0.7 + 0.3 * Math.sin(u * 60 + delay * 40)),
        );
        yield;
        addNoise(ch, rng, 0, 2.9, 'lp', () => 130, 0.7, u => 0.9 * env(u));
      }
      return normalizeBuffer([chL, chR], 0.28, {fade: 0.2});
    },
  },
  drip: {
    variants: 4,
    prio: 1.0,
    make: (_rng, v) => {
      const [buf] = allocBuffers(0.32);
      const baseFreq = 620 + v * 130;
      addModal(buf, 1900, 0.12, 0.01);
      addSweep(
        buf,
        0.012,
        0.2,
        u => baseFreq * (1 + 0.75 * u * u),
        u => expDecay(u, 4.4) * Math.min(1, u * 22) * (u > 0.9 ? (1 - u) * 10 : 1),
      );
      addSweep(
        buf,
        0.1,
        0.14,
        u => baseFreq * 1.7 * (1 + 0.5 * u * u),
        u => 0.26 * expDecay(u, 5) * Math.min(1, u * 20) * (u > 0.9 ? (1 - u) * 10 : 1),
      );
      return normalizeBuffer([buf], 0.22);
    },
  },
  creak: {
    variants: 2,
    prio: 1.05,
    make: rng => {
      const [buf] = allocBuffers(1.3);
      const exc = new Float32Array(buf.length);
      let t = 0.02;
      const f0 = 34 + rng() * 22;
      const f1 = f0 * (1.5 + rng());
      while (t < 1.1) {
        const u = t / 1.1;
        const rate = lerp(f0, f1, Math.sin(u * Math.PI * (0.6 + 0.4 * rng()))) * (1 + 0.12 * Math.sin(u * 23));
        const amp = Math.sin(Math.PI * Math.min(1, u * 1.02)) * (0.5 + 0.5 * rng());
        const idx = Math.floor(t * 48000);
        for (let k = 0; k < 40 && idx + k < exc.length; k++) {
          exc[idx + k] += amp * (rng() * 2 - 1) * 0.4 + (k < 14 ? amp : 0);
        }
        t += (1 / rate) * (0.85 + 0.3 * rng());
      }
      const modes = [
        [310 + rng() * 60, 14, 1],
        [540 + rng() * 90, 18, 0.9],
        [890 + rng() * 120, 16, 0.6],
        [1380 + rng() * 150, 14, 0.35],
        [2300, 8, 0.16],
      ].map(([freq, q, g]) => [new ChamberlinSVF(freq, q), g] as const);
      for (let i = 0; i < buf.length; i++) {
        let sum = 0;
        for (const [svf, g] of modes) {
          svf.run(exc[i]);
          sum += svf.bp * g;
        }
        buf[i] = sum;
      }
      return normalizeBuffer([buf], 0.26, {fade: 0.05});
    },
  },
  boom: {
    variants: 2,
    prio: 1.2,
    make: function* (rng) {
      const [chL, chR] = allocBuffers(2.4, 2);
      for (const [ch, detune] of [
        [chL, 1] as const,
        [chR, 1.003] as const,
      ]) {
        addSweep(ch, 0, 2.3, u => (H(1) + 46 * expDecay(u, 40)) * detune, u => expDecay(u, 3.1) * Math.min(1, u * 240));
        addSweep(ch, 0, 1.2, u => (H(2) + 30 * expDecay(u, 22)) * detune, u => 0.62 * expDecay(u, 4.2) * Math.min(1, u * 160));
        addModal(ch, H(3) * detune, 0.34, 0.7, {atk: 0.012});
        addModal(ch, H(4.5) * detune, 0.16, 0.45, {atk: 0.01});
        yield;
        addNoise(ch, rng, 0, 1.9, 'lp', u => 90 + 560 * expDecay(u, 6), 0.6, u => 0.8 * expDecay(u, 3.4));
        yield;
        addNoise(ch, rng, 0, 0.1, 'lp', u => lerp(1700, 300, u), 0.7, u => 0.3 * expDecay(u, 3));
      }
      for (const ch of [chL, chR]) {
        for (let i = 0; i < ch.length; i++) ch[i] = Math.tanh(ch[i] * 1.7);
      }
      return normalizeBuffer([chL, chR], 0.56, {fade: 0.2});
    },
  },
  slam: {
    variants: 2,
    prio: 1.25,
    make: function* (rng) {
      const [chL, chR] = allocBuffers(2.5, 2);
      for (const [ch, detune] of [
        [chL, 1] as const,
        [chR, 1.004] as const,
      ]) {
        addSweep(ch, 0, 1.9, u => (38 + 70 * expDecay(u, 34)) * detune, u => 1.1 * expDecay(u, 4) * Math.min(1, u * 400));
        addModal(ch, 98 * detune, 0.7, 0.6, {atk: 0.002});
        addModal(ch, 161 * detune, 0.5, 0.42, {atk: 0.002});
        addModal(ch, 247 * detune, 0.32, 0.3, {atk: 0.0015});
        addModal(ch, 392 * detune, 0.12, 0.16);
        yield;
        addNoise(ch, rng, 0, 0.16, 'lp', u => 500 + 3000 * expDecay(u, 5), 0.6, u => 0.85 * expDecay(u, 4.5) * Math.min(1, u * 120));
        yield;
        addNoise(ch, rng, 0.02, 2.2, 'lp', u => 110 + 900 * expDecay(u, 7), 0.6, u => 0.5 * expDecay(u, 3.6));
        yield;
        addGrainBurst(ch, rng, 0.05, 0.8, 130, r => Math.pow(r, 1.2), 0.12, 1200, 4200);
      }
      for (const ch of [chL, chR]) {
        for (let i = 0; i < ch.length; i++) ch[i] = Math.tanh(ch[i] * 1.3);
      }
      return normalizeBuffer([chL, chR], 0.58, {fade: 0.3});
    },
  },
  riser: {
    variants: 1,
    prio: 1.4,
    make: function* (rng) {
      const [chL, chR] = allocBuffers(2.4, 2);
      for (const [ch, detune] of [
        [chL, 1] as const,
        [chR, 1.004] as const,
      ]) {
        for (let s = 0; s < 5; s++) {
          addSweep(
            ch,
            0,
            2.3,
            u => H(4) * detune * Math.pow(2, (s + u * 1.2) % 5) * (1 + 0.002 * s),
            u => {
              const r = ((s + u * 1.2) % 5) / 5;
              return (
                0.22 *
                Math.sin(Math.PI * r) ** 2 *
                Math.pow(u, 1.7) *
                (u > 0.97 ? (1 - u) / 0.03 : 1) /
                (1 + r * 2.4)
              );
            },
          );
          yield;
        }
        addNoise(
          ch,
          rng,
          0,
          2.3,
          'bp',
          u => 300 * Math.pow(9, u),
          1.1,
          u => 0.2 * Math.pow(u, 2.4) * (u > 0.97 ? (1 - u) / 0.03 : 1),
        );
      }
      return normalizeBuffer([chL, chR], 0.28);
    },
  },
  shimmer: {
    variants: 2,
    prio: 1.5,
    make: rng => {
      const [chL, chR] = allocBuffers(2.2, 2);
      const scale = [16, 18, 20, 22, 24, 27, 30, 32, 33, 36, 40, 44, 48];
      for (let k = 0; k < 46; k++) {
        const freq = H(scale[Math.floor(rng() * scale.length)] * (rng() < 0.25 ? 2 : 1));
        const at = Math.pow(rng(), 1.4) * 1.25;
        const amp = (0.2 + rng() * 0.5) * (700 / (freq + 400));
        const pan = rng();
        addModal(chL, freq * (1 + (rng() - 0.5) * 0.002), amp * (1 - pan), 0.5 + rng() * 0.5, {at, atk: 0.006, ph: rng() * 6});
        addModal(chR, freq * (1 + (rng() - 0.5) * 0.002), amp * pan, 0.5 + rng() * 0.5, {at, atk: 0.006, ph: rng() * 6});
      }
      return normalizeBuffer([chL, chR], 0.24, {fade: 0.3});
    },
  },
  bell: {
    variants: 2,
    prio: 1.6,
    make: rng => {
      const [chL, chR] = allocBuffers(4.2, 2);
      const base = H(16);
      for (const [mult, amp, decay] of [
        [0.5, 0.3, 3.6],
        [1, 0.9, 3.2],
        [1.499, 0.22, 2.0],
        [2, 0.4, 2.1],
        [2.756, 0.18, 1.1],
        [4.07, 0.1, 0.7],
        [5.43, 0.05, 0.35],
      ] as const) {
        for (const ch of [chL, chR]) {
          addModal(ch, base * mult * (1 + (rng() - 0.5) * 0.0016), amp, decay, {atk: 0.003, ph: rng() * 0.6});
        }
      }
      return normalizeBuffer([chL, chR], 0.34, {fade: 0.4});
    },
  },
};

function makeMarimbaSample(freq: number, seed: number): RawAudio {
  const [buf] = allocBuffers(1.5);
  const rng = xorshift32(seed);
  const decay = clamp(520 / freq, 0.35, 1.5);
  addModal(buf, freq, 0.9, decay, {atk: 0.002});
  addModal(buf, freq * 3.932, 0.16, decay * 0.28, {atk: 0.001});
  addModal(buf, freq * 9.24, 0.05, decay * 0.09);
  addModal(buf, freq * 2, 0.03, decay * 0.5, {atk: 0.003});
  addNoise(buf, rng, 0, 0.014, 'lp', () => 1400, 0.7, u => 0.16 * Math.exp(-4 * u));
  return {ch: normalizeBuffer([buf], 0.36, {fade: 0.2}), sr: 48000};
}

function makeGlassSample(freq: number, seed: number): RawAudio {
  const rng = xorshift32(seed);
  const [chL, chR] = allocBuffers(3.2, 2);
  for (const [mult, amp, decay] of [
    [1, 0.9, 2.6],
    [2.003, 0.14, 1.5],
    [2.756, 0.09, 0.8],
    [5.404, 0.03, 0.35],
  ] as const) {
    for (const ch of [chL, chR]) {
      addModal(ch, freq * mult * (1 + (rng() - 0.5) * 0.0012), amp, decay, {atk: 0.01, ph: rng() * 0.5});
    }
  }
  return {ch: normalizeBuffer([chL, chR], 0.3, {fade: 0.5}), sr: 48000};
}

// --- Shared Time-Sliced Bank (zero AudioContext during warmup) ---
type RecipeEntry = {prio: number; make: () => RawAudio | Generator<void, RawAudio, unknown>};

const sharedBank = {
  recipes: null as Record<string, RecipeEntry> | null,
  sortedKeys: [] as string[],
  urgentQueue: [] as string[],
  rawCache: new Map<string, RawAudio | null>(),
  active: null as {key: string; it: Generator<void, RawAudio, unknown>} | null,
  timerId: 0 as ReturnType<typeof setTimeout> | 0,
};

function ensureSharedRecipes(lowSpec = false): void {
  if (sharedBank.recipes) return;
  const padOpts = lowSpec ? {N: 1 << 16, sr: 24000} : {N: 1 << 17, sr: 32000};
  const hallDur = lowSpec ? 2.6 : 4.2;
  const recipes: Record<string, RecipeEntry> = {};

  recipes['ir.room'] = {
    prio: 0.05,
    make: createReverbIR(0.55, {seed: 72, pre: 0.004, damp: 2.0, bright: 0.8, early: 14}),
  };
  recipes['ir.hall'] = {
    prio: 0.15,
    make: createReverbIR(hallDur, {seed: 1875, pre: 0.022, damp: 3.1, bright: 0.85}),
  };

  const padOrder: readonly [PadName, number][] = [
    ['room', 0.1],
    ['pink', 0.2],
    ['brown', 0.25],
    ['low', 0.3],
    ['warm', 0.4],
    ['strings', 0.6],
    ['air', 0.9],
    ['iron', 1.1],
    ['choir', 1.3],
    ['oo', 1.5],
    ['glass', 1.7],
  ];
  for (const [name, prio] of padOrder) {
    recipes[`pad.${name}`] = {prio, make: () => makePadGenerator(name, padOpts)};
  }

  for (const [key, spec] of Object.entries(FOLEY_SPECS)) {
    for (let v = 0; v < spec.variants; v++) {
      recipes[`hit.${key}.${v}`] = {
        prio: spec.prio + v * 0.01,
        make: () => {
          const rng = xorshift32(key.length * 131 + key.charCodeAt(0) * 17 + v * 977 + 3);
          const out = spec.make(rng, v);
          if (Array.isArray(out)) return {ch: out, sr: 48000};
          return (function* (): Generator<void, RawAudio, unknown> {
            const ch = yield* out;
            return {ch, sr: 48000};
          })();
        },
      };
    }
  }

  for (const oct of [4, 8, 16]) {
    recipes[`ins.pluck.${oct}`] = {
      prio: 0.55 + oct * 0.01,
      make: () => ({ch: buildPluckSample(H(oct), oct + 5), sr: 48000}),
    };
  }
  for (const oct of [2, 4, 8]) {
    recipes[`ins.marimba.${oct}`] = {
      prio: 1.12 + oct * 0.01,
      make: () => makeMarimbaSample(H(oct), oct + 6),
    };
  }
  for (const oct of [8, 16]) {
    recipes[`ins.glass.${oct}`] = {
      prio: 1.55 + oct * 0.01,
      make: () => makeGlassSample(H(oct), oct + 7),
    };
  }

  sharedBank.recipes = recipes;
  sharedBank.sortedKeys = Object.keys(recipes).sort((a, b) => recipes[a].prio - recipes[b].prio);
}

function bankStartKey(key: string): void {
  const rec = sharedBank.recipes?.[key];
  if (!rec) return;
  try {
    const res = rec.make();
    if (res && typeof (res as Generator).next === 'function') {
      sharedBank.active = {key, it: res as Generator<void, RawAudio, unknown>};
    } else {
      sharedBank.rawCache.set(key, res as RawAudio);
      sharedBank.active = null;
    }
  } catch {
    sharedBank.rawCache.set(key, null);
    sharedBank.active = null;
  }
}

function bankStepActive(): void {
  const act = sharedBank.active;
  if (!act) return;
  try {
    const step = act.it.next();
    if (step.done) {
      sharedBank.rawCache.set(act.key, step.value);
      sharedBank.active = null;
    }
  } catch {
    sharedBank.rawCache.set(act.key, null);
    sharedBank.active = null;
  }
}

function bankNextKey(): string | null {
  while (sharedBank.urgentQueue.length) {
    const k = sharedBank.urgentQueue.pop()!;
    if (!sharedBank.rawCache.has(k) && sharedBank.recipes?.[k]) return k;
  }
  while (sharedBank.sortedKeys.length) {
    const k = sharedBank.sortedKeys.shift()!;
    if (!sharedBank.rawCache.has(k)) return k;
  }
  return null;
}

function bankRunBudget(budgetMs: number): boolean {
  const nowFn = typeof performance !== 'undefined' ? () => performance.now() : () => Date.now();
  const t0 = nowFn();
  do {
    if (sharedBank.active) bankStepActive();
    else {
      const k = bankNextKey();
      if (!k) return false;
      bankStartKey(k);
    }
  } while (nowFn() - t0 < budgetMs);
  return true;
}

function bankNeed(key: string): void {
  ensureSharedRecipes();
  if (
    !sharedBank.recipes?.[key] ||
    sharedBank.rawCache.has(key) ||
    sharedBank.active?.key === key ||
    sharedBank.urgentQueue.includes(key)
  ) {
    return;
  }
  sharedBank.urgentQueue.push(key);
  pumpSharedBank();
}

function bankSync(key: string): RawAudio | null {
  ensureSharedRecipes();
  if (sharedBank.rawCache.has(key)) return sharedBank.rawCache.get(key) ?? null;
  if (!sharedBank.recipes?.[key]) return null;
  const prev = sharedBank.active;
  if (prev?.key === key) {
    while (sharedBank.active) bankStepActive();
    return sharedBank.rawCache.get(key) ?? null;
  }
  sharedBank.active = null;
  bankStartKey(key);
  while (sharedBank.active) bankStepActive();
  sharedBank.active = prev;
  return sharedBank.rawCache.get(key) ?? null;
}

function pumpSharedBank(): void {
  if (sharedBank.timerId || !sharedBank.recipes) return;
  const hidden = typeof document !== 'undefined' && document.hidden;
  if (hidden) return;
  const tick = () => {
    if (typeof document !== 'undefined' && document.hidden) {
      sharedBank.timerId = 0;
      return;
    }
    const more = bankRunBudget(sharedBank.urgentQueue.length ? 6 : 3);
    sharedBank.timerId = more ? setTimeout(tick, 16) : 0;
  };
  sharedBank.timerId = setTimeout(tick, 16);
}

/**
 * Silently pre-computes PADsynth orchestral loops & Hall/Room convolution IRs
 * across 3 ms slices in the background before the user starts the prologue.
 */
export function warmupPrologueAudio(lowSpec = false): void {
  ensureSharedRecipes(lowSpec);
  pumpSharedBank();
}

// --- WebAudio Utility Helpers ---
function holdParam(param: AudioParam, at: number): void {
  try {
    if (typeof param.cancelAndHoldAtTime === 'function') {
      param.cancelAndHoldAtTime(at);
    } else {
      const cur = Number.isFinite(param.value) ? param.value : 0;
      param.cancelScheduledValues(at);
      param.setValueAtTime(cur, at);
    }
  } catch {
    /* Ignore mock param errors. */
  }
}

function resampleChannel(src: Float32Array, srcSr: number, dstSr: number): Float32Array {
  if (srcSr === dstSr) return src;
  const dstLen = Math.max(1, Math.round((src.length * dstSr) / srcSr));
  const out = new Float32Array(dstLen);
  const ratio = srcSr / dstSr;
  for (let i = 0; i < dstLen; i++) {
    const p = i * ratio;
    const i0 = Math.floor(p);
    const i1 = Math.min(src.length - 1, i0 + 1);
    const f = p - i0;
    out[i] = src[i0] + (src[i1] - src[i0]) * f;
  }
  return out;
}

type BusKind = 'dry' | 'mid' | 'wet';

interface PadVoiceOpts {
  g?: number;
  atk?: number;
  lp?: number;
  hp?: number;
  bp?: number;
  q?: number;
  pan?: number;
  bus?: BusKind;
  drift?: number;
}

class PadVoice {
  private dead = false;
  private src: AudioBufferSourceNode | null = null;
  private nodes: AudioNode[] = [];
  private ampNode: GainNode | null = null;
  private driftNode: GainNode | null = null;
  private lpNode: BiquadFilterNode | null = null;
  private bpNode: BiquadFilterNode | null = null;
  private zeroSince = 0;
  private g: number;
  private atk: number;
  private lp0: number;
  private hp0: number;
  private bp0: number;
  private q: number;
  private pan: number;
  private bus: BusKind;
  private drift: number;
  private readonly ph: number;
  private readonly sp: number;

  constructor(
    private readonly host: PrologueAudio,
    private readonly name: PadName,
    private readonly freqHz: number,
    opts: PadVoiceOpts = {},
  ) {
    this.g = opts.g ?? 0;
    this.atk = opts.atk ?? 1.6;
    this.lp0 = opts.lp ?? 0;
    this.hp0 = opts.hp ?? 0;
    this.bp0 = opts.bp ?? 0;
    this.q = opts.q ?? 0.65;
    this.pan = opts.pan ?? 0;
    this.bus = opts.bus ?? 'wet';
    this.drift = opts.drift ?? 0.22;
    this.ph = (name.charCodeAt(0) * 1.13 + freqHz * 0.017) % TAU;
    this.sp = 0.12 + ((name.charCodeAt(1 % name.length) % 10) * 0.018);
    if (this.g > 0.0005) this.begin();
  }

  private begin(): void {
    if (this.dead || this.src) return;
    const ctx = this.host.getCtx();
    const dest = this.host.getBus(this.bus);
    if (!ctx || !dest) return;
    const ab = this.host.getAudioBuffer(`pad.${this.name}`, false);
    if (!ab) return;
    try {
      const nowT = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = ab;
      src.loop = true;
      const baseF = PAD_BASE_FREQ[this.name];
      if (src.playbackRate) {
        src.playbackRate.value = clamp(this.freqHz / baseF, 0.125, 8);
      }
      let node: AudioNode = src;
      this.nodes = [src];

      if (this.bp0) {
        const bp = (this.bpNode = ctx.createBiquadFilter());
        bp.type = 'bandpass';
        bp.frequency.value = clamp(this.bp0, 30, 14000);
        bp.Q.value = this.q;
        node.connect(bp);
        node = bp;
        this.nodes.push(bp);
      }
      if (this.lp0) {
        const lp = (this.lpNode = ctx.createBiquadFilter());
        lp.type = 'lowpass';
        lp.frequency.value = clamp(this.lp0, 40, 18000);
        lp.Q.value = this.q;
        node.connect(lp);
        node = lp;
        this.nodes.push(lp);
      }
      if (this.hp0) {
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = clamp(this.hp0, 20, 8000);
        hp.Q.value = 0.5;
        node.connect(hp);
        node = hp;
        this.nodes.push(hp);
      }

      const amp = (this.ampNode = ctx.createGain());
      amp.gain.value = 0;
      node.connect(amp);
      node = amp;
      this.nodes.push(amp);

      const driftGain = (this.driftNode = ctx.createGain());
      driftGain.gain.value = 1;
      node.connect(driftGain);
      node = driftGain;
      this.nodes.push(driftGain);

      if (Math.abs(this.pan) > 0.001 && typeof ctx.createStereoPanner === 'function') {
        const panner = ctx.createStereoPanner();
        panner.pan.value = clamp(this.pan, -1, 1);
        node.connect(panner);
        node = panner;
        this.nodes.push(panner);
      }

      node.connect(dest);
      const offset = ((this.ph / TAU) * 0.7) * (ab.duration || 1);
      src.start(nowT, offset);
      this.src = src;
      amp.gain.setValueAtTime(0, nowT);
      if (this.g > 0) {
        amp.gain.setTargetAtTime(this.g, nowT, Math.max(0.02, this.atk / 3));
      }
    } catch {
      /* Ignore WebAudio mock / teardown errors. */
    }
  }

  set(g: number, tau = 0.8): this {
    if (this.dead) return this;
    this.g = Math.max(0, g);
    if (this.g > 0.0005) {
      this.zeroSince = 0;
      if (!this.src) {
        this.atk = Math.max(0.05, tau * 3);
        this.begin();
        return this;
      }
    }
    if (!this.src || !this.ampNode) {
      this.atk = Math.max(0.05, tau * 3);
      return this;
    }
    const ctx = this.host.getCtx();
    if (!ctx) return this;
    const nowT = ctx.currentTime;
    holdParam(this.ampNode.gain, nowT);
    this.ampNode.gain.setTargetAtTime(this.g, nowT, Math.max(0.015, tau));
    return this;
  }

  cut(freq: number, tau = 0.5): this {
    this.lp0 = clamp(freq, 40, 18000);
    const ctx = this.host.getCtx();
    if (ctx && this.lpNode) {
      this.lpNode.frequency.setTargetAtTime(this.lp0, ctx.currentTime, Math.max(0.02, tau));
    }
    return this;
  }

  band(freq: number, tau = 0.35): this {
    this.bp0 = clamp(freq, 40, 14000);
    const ctx = this.host.getCtx();
    if (ctx && this.bpNode) {
      this.bpNode.frequency.setTargetAtTime(this.bp0, ctx.currentTime, Math.max(0.02, tau));
    }
    return this;
  }

  breathe(nowT: number): void {
    if (this.dead) return;
    if (!this.src) {
      if (this.g > 0.0005) {
        this.zeroSince = 0;
        this.begin();
      }
      return;
    }
    if (this.g <= 0.0005) {
      if (!this.zeroSince) this.zeroSince = nowT;
      if (nowT - this.zeroSince >= 2.6) this.releaseIdle(nowT);
      return;
    }
    this.zeroSince = 0;
    if (this.drift && this.driftNode) {
      const mod =
        1 +
        this.drift *
          (0.65 * Math.sin(nowT * this.sp * TAU + this.ph) +
            0.35 * Math.sin(nowT * this.sp * 2.71 * TAU + this.ph * 2));
      this.driftNode.gain.setTargetAtTime(mod, nowT, 0.25);
    }
  }

  private releaseIdle(nowT: number): void {
    const src = this.src;
    const nodes = this.nodes;
    this.src = null;
    this.nodes = [];
    this.ampNode = null;
    this.driftNode = null;
    this.lpNode = null;
    this.bpNode = null;
    this.zeroSince = 0;
    try {
      src?.stop(nowT + 0.02);
    } catch {}
    for (const n of nodes) {
      try {
        n.disconnect?.();
      } catch {}
    }
  }

  kill(at?: number, dur = 0.35): void {
    if (this.dead) return;
    this.dead = true;
    const src = this.src;
    const nodes = this.nodes;
    this.src = null;
    this.nodes = [];
    if (!src) return;
    try {
      const ctx = this.host.getCtx();
      const t = Math.max(ctx?.currentTime ?? 0, at ?? ctx?.currentTime ?? 0);
      const d = Math.max(0.04, dur);
      if (this.ampNode) {
        holdParam(this.ampNode.gain, t);
        this.ampNode.gain.setTargetAtTime(0, t, d / 4);
      }
      src.onended = () => {
        for (const n of nodes) {
          try {
            n.disconnect?.();
          } catch {}
        }
      };
      src.stop(t + d * 1.5 + 0.06);
    } catch {
      for (const n of nodes) {
        try {
          n.disconnect?.();
        } catch {}
      }
    }
  }
}

const INTERACTIVE_PENTATONIC = [H(4), H(4.5), H(5), H(6), H(8), H(9)] as const;
const HERO_TIMINGS = [
  {id: 'touye', at: 13.0, pan: -0.55, octFreq: H(2), foley: 'thud' as const},
  {id: 'azao', at: 13.85, pan: -0.33, octFreq: H(2.25), foley: 'paper' as const},
  {id: 'xiemu', at: 14.7, pan: -0.11, octFreq: H(2.5), foley: 'thud' as const},
  {id: 'erxiang', at: 15.55, pan: 0.11, octFreq: H(3), foley: 'whoosh' as const},
  {id: 'amo', at: 16.4, pan: 0.33, octFreq: H(2.67), foley: 'thud' as const},
  {id: 'laohuan', at: 17.25, pan: 0.55, octFreq: H(2), foley: 'boom' as const},
] as const;

export class PrologueAudio {
  private ctx?: AudioContext;
  private master?: GainNode;
  private sum?: GainNode;
  private dry?: GainNode;
  private mid?: GainNode;
  private wet?: GainNode;
  private hallSend?: GainNode;
  private roomSend?: GainNode;
  private hallAttached = false;
  private roomAttached = false;
  private readonly bufCache = new Map<string, AudioBuffer>();
  private readonly voices: PadVoice[] = [];
  private readonly pads: Record<string, PadVoice> = {};
  private readonly oneShots = new Set<AudioBufferSourceNode>();
  private readonly firedCues = new Set<string>();
  private readonly variantIdx = new Map<string, number>();
  private handoffTimer?: ReturnType<typeof setTimeout>;
  private lastBreathe = -1;
  private lastInteractiveAt = -1;
  private ptrX = 0.5;
  private ptrY = 0.5;
  private baseGain = 0;
  private disposed = false;

  getCtx(): AudioContext | undefined {
    return this.ctx;
  }

  getBus(kind: BusKind): GainNode | undefined {
    return kind === 'dry' ? this.dry : kind === 'mid' ? this.mid : this.wet;
  }

  getAudioBuffer(key: string, syncIfMissing = true, matchCtxRate = false): AudioBuffer | null {
    const ctx = this.ctx;
    if (!ctx || this.disposed) return null;
    const cacheKey = matchCtxRate ? `${key}@${ctx.sampleRate}` : key;
    const existing = this.bufCache.get(cacheKey);
    if (existing) return existing;

    const raw = sharedBank.rawCache.has(key)
      ? sharedBank.rawCache.get(key)
      : syncIfMissing
        ? bankSync(key)
        : (bankNeed(key), null);
    if (!raw || !raw.ch.length) return null;

    try {
      const targetSr = matchCtxRate ? ctx.sampleRate : raw.sr;
      const chans =
        matchCtxRate && raw.sr !== targetSr
          ? raw.ch.map(c => resampleChannel(c, raw.sr, targetSr))
          : raw.ch;
      const ab = ctx.createBuffer(chans.length, chans[0].length, targetSr);
      for (let c = 0; c < chans.length; c++) {
        ab.getChannelData(c).set(chans[c]);
      }
      this.bufCache.set(cacheKey, ab);
      return ab;
    } catch {
      return null;
    }
  }

  start(gain: number): void {
    this.disposed = false;
    this.baseGain = clamp(gain);
    if (this.baseGain <= 0.001 || typeof window === 'undefined') return;
    const Ctor =
      window.AudioContext ||
      (window as Window & {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (!Ctor) return;

    const lowSpec = typeof navigator !== 'undefined' && /Mobile|Android|iPhone|iPad/i.test(navigator.userAgent);
    warmupPrologueAudio(lowSpec);

    try {
      const ctx = new Ctor({latencyHint: 'interactive'});
      this.ctx = ctx;
      const now = ctx.currentTime;

      const makeG = (v = 1): GainNode => {
        const g = ctx.createGain();
        g.gain.value = v;
        return g;
      };

      const sum = makeG(1);
      let chainEnd: AudioNode = sum;

      if (typeof ctx.createDynamicsCompressor === 'function') {
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -15;
        comp.knee.value = 10;
        comp.ratio.value = 5;
        comp.attack.value = 0.004;
        comp.release.value = 0.22;
        const makeup = makeG(0.72);
        chainEnd.connect(comp);
        comp.connect(makeup);
        chainEnd = makeup;
      }

      if (typeof ctx.createWaveShaper === 'function') {
        const shaper = ctx.createWaveShaper();
        const curve = new Float32Array(4097);
        const knee = 0.26;
        const ceil = 0.4;
        for (let i = 0; i < 4097; i++) {
          const x = (i / 4096) * 2 - 1;
          const ax = Math.abs(x);
          const shaped =
            ax < knee ? ax : knee + (ceil - knee) * Math.tanh((ax - knee) / (ceil - knee));
          curve[i] = Math.sign(x) * shaped;
        }
        shaper.curve = curve;
        chainEnd.connect(shaper);
        chainEnd = shaper;
      }

      const master = makeG(0);
      master.gain.setValueAtTime(0, now);
      master.gain.linearRampToValueAtTime(this.baseGain * 0.88, now + 0.55);
      chainEnd.connect(master);
      master.connect(ctx.destination);

      const dry = makeG(1);
      const mid = makeG(1);
      const wet = makeG(1);
      const midHallSend = makeG(0.24);
      const midRoomSend = makeG(0.14);
      const wetHallSend = makeG(0.68);
      const hallSend = makeG(1);
      const roomSend = makeG(1);

      dry.connect(sum);
      mid.connect(sum);
      mid.connect(midHallSend);
      midHallSend.connect(hallSend);
      mid.connect(midRoomSend);
      midRoomSend.connect(roomSend);
      wet.connect(sum);
      wet.connect(wetHallSend);
      wetHallSend.connect(hallSend);

      this.sum = sum;
      this.master = master;
      this.dry = dry;
      this.mid = mid;
      this.wet = wet;
      this.hallSend = hallSend;
      this.roomSend = roomSend;

      // Queue & kick immediate slice for opening textures without blocking gesture frame
      for (const k of [
        'ir.room',
        'pad.room',
        'pad.low',
        'pad.warm',
        'pad.pink',
        'pad.strings',
        'ir.hall',
      ]) {
        bankNeed(k);
      }
      bankSync('ir.room');
      bankSync('hit.paper.0');
      bankSync('hit.whoosh.0');
      this.attachReverbs();
      this.createOrchestralVoices();

      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
    } catch {
      this.disposeImmediate();
    }
  }

  private attachReverbs(): void {
    const ctx = this.ctx;
    if (!ctx || !this.sum || typeof ctx.createConvolver !== 'function') return;
    if (!this.roomAttached && this.roomSend) {
      const ir = this.getAudioBuffer('ir.room', false, true);
      if (ir) {
        try {
          const conv = ctx.createConvolver();
          conv.buffer = ir;
          const out = ctx.createGain();
          out.gain.value = 0.78;
          this.roomSend.connect(conv);
          conv.connect(out);
          out.connect(this.sum);
          this.roomAttached = true;
        } catch {}
      }
    }
    if (!this.hallAttached && this.hallSend) {
      const ir = this.getAudioBuffer('ir.hall', false, true);
      if (ir) {
        try {
          const conv = ctx.createConvolver();
          conv.buffer = ir;
          const out = ctx.createGain();
          out.gain.value = 0.96;
          this.hallSend.connect(conv);
          conv.connect(out);
          out.connect(this.sum);
          this.hallAttached = true;
        } catch {}
      }
    }
  }

  private createOrchestralVoices(): void {
    const add = (slot: string, name: PadName, freq: number, opts: PadVoiceOpts) => {
      const v = new PadVoice(this, name, freq, opts);
      this.voices.push(v);
      this.pads[slot] = v;
      return v;
    };

    // Room & continuous cursor-steered mountain wind + river water
    add('room', 'room', 1, {g: 0.045, atk: 0.45, bus: 'dry', drift: 0.14});
    add('windL', 'pink', 1, {g: 0, atk: 1.4, bp: 420, q: 1.35, pan: -0.45, bus: 'mid', drift: 0.34});
    add('windR', 'pink', 1, {g: 0, atk: 1.4, bp: 460, q: 1.35, pan: 0.45, bus: 'mid', drift: 0.34});
    add('river', 'brown', 1, {g: 0, atk: 1.6, lp: 420, bus: 'dry', drift: 0.22});

    // Sub & bronze tension
    add('low1', 'low', H(1), {g: 0, atk: 1.8, lp: 180, bus: 'mid', drift: 0.12});
    add('low2', 'low', H(2), {g: 0.08, atk: 0.9, lp: 240, bus: 'mid', drift: 0.16});
    add('iron', 'iron', H(3), {g: 0, atk: 1.8, lp: 720, bus: 'wet', drift: 0.42});

    // Warm D-major9 orchestra + human choir + crystalline glass shimmer
    add('warm3', 'warm', H(3), {g: 0, atk: 1.6, lp: 640, pan: -0.22, bus: 'wet', drift: 0.2});
    add('warm4', 'warm', H(4), {g: 0.06, atk: 1.1, lp: 580, pan: 0.2, bus: 'wet', drift: 0.22});
    add('str6', 'strings', H(6), {g: 0, atk: 1.6, lp: 920, pan: -0.28, bus: 'wet', drift: 0.24});
    add('str8', 'strings', H(8), {g: 0, atk: 1.8, lp: 1400, pan: 0.28, bus: 'wet', drift: 0.24});
    add('str9', 'strings', H(9), {g: 0, atk: 2.0, lp: 1650, pan: -0.42, bus: 'wet', drift: 0.26});
    add('choir6', 'choir', H(6), {g: 0, atk: 2.0, lp: 1500, pan: -0.2, bus: 'wet', drift: 0.28});
    add('choir10', 'choir', H(10), {g: 0, atk: 2.2, lp: 2000, pan: 0.24, bus: 'wet', drift: 0.3});
    add('oo12', 'oo', H(12), {g: 0, atk: 2.0, lp: 2200, pan: 0.32, bus: 'wet', drift: 0.28});
    add('air12', 'air', H(12), {g: 0, atk: 2.2, lp: 2800, pan: -0.3, bus: 'wet', drift: 0.32});
    add('glass12', 'glass', H(12), {g: 0, atk: 1.8, lp: 3000, pan: 0.0, bus: 'wet', drift: 0.35});
  }

  setSuspended(hidden: boolean): void {
    if (!this.ctx || this.disposed) return;
    try {
      if (hidden && this.ctx.state === 'running') void this.ctx.suspend().catch(() => {});
      else if (!hidden && this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {});
    } catch {}
  }

  setPointer(ptrX: number, ptrY: number): void {
    this.ptrX = clamp(ptrX);
    this.ptrY = clamp(ptrY);
  }

  update(tSec: number, holdWeight: number): void {
    const ctx = this.ctx;
    if (!ctx || this.disposed || this.baseGain <= 0.001 || ctx.state !== 'running') return;

    this.attachReverbs();
    const now = ctx.currentTime;
    if (this.lastBreathe < 0 || now - this.lastBreathe >= 0.12) {
      this.lastBreathe = now;
      for (const v of this.voices) v.breathe(now);
    }

    const hold = clamp(holdWeight);
    const holdWarm = hold * 380;
    const holdBoost = 1 + 0.14 * hold;
    const pBias = (this.ptrX - 0.5) * 2;
    const yLift = 1 - this.ptrY;
    const p = this.pads;
    if (!p.room) return;

    // Continuous 5-Act Orchestral Choreography matching The Last Boring Slide
    if (tSec < 5.8) {
      // Act I: Xuan Paper -> Capillary Ink Flood
      const inkSwell = smoothRange(1.8, 5.2, tSec);
      p.room.set(0.045 * (1 - 0.35 * inkSwell), 0.8);
      p.windL.set(0, 0.8);
      p.windR.set(0, 0.8);
      p.river.set(0.045 * inkSwell, 1.2).cut(260 + 200 * inkSwell, 0.8);
      p.low1.set(0, 0.8);
      p.low2.set(lerp(0.08, 0.19, inkSwell), 1.0).cut(220 + 130 * inkSwell, 0.8);
      p.iron.set(0, 0.8);
      p.warm3.set(0, 0.8);
      p.warm4.set(lerp(0.06, 0.15, inkSwell) * holdBoost, 1.0).cut(520 + 360 * inkSwell + holdWarm, 0.8);
      p.str6.set(0.11 * inkSwell * holdBoost, 1.4).cut(760 + 260 * inkSwell + holdWarm, 0.8);
      p.str8.set(0, 0.8);
      p.str9.set(0, 0.8);
      p.choir6.set(0, 0.8);
      p.choir10.set(0, 0.8);
      p.oo12.set(0, 0.8);
      p.air12.set(0, 0.8);
      p.glass12.set(0, 0.8);
    } else if (tSec < 12.2) {
      // Act II: Qianli Jiangshan Blue-Green Mountains -> Night Tension
      const tension = smoothRange(10.0, 12.15, tSec);
      const windHz = lerp(320, 920, smoothRange(5.8, 11.4, tSec)) * (0.82 + 0.36 * yLift);
      p.room.set(0.02, 1.0);
      p.windL.set(0.055 * (1 - 0.22 * pBias), 0.45).band(windHz * (1 - 0.12 * pBias), 0.35);
      p.windR.set(0.055 * (1 + 0.22 * pBias), 0.45).band(windHz * 1.06 * (1 + 0.12 * pBias), 0.35);
      p.river.set(0.068, 0.8).cut(380 + 260 * smoothRange(5.8, 10.5, tSec) + holdWarm * 0.4, 0.6);
      p.low1.set(0.15 * tension, 1.0).cut(180, 0.8);
      p.low2.set(0.19, 1.0).cut(340, 0.8);
      p.iron.set(0.12 * tension, 1.2).cut(720 + 380 * tension, 0.8);
      p.warm3.set(0.08 * tension, 1.0).cut(680, 0.8);
      p.warm4.set(0.15 * (1 - 0.35 * tension) * holdBoost, 1.0).cut(980 + holdWarm, 0.8);
      p.str6.set(0.14 * holdBoost, 1.0).cut(1200 + 320 * tension + holdWarm, 0.8);
      p.str8.set(0.08 * smoothRange(7.4, 11.2, tSec) * holdBoost, 1.2).cut(1400 + holdWarm, 0.8);
      p.str9.set(0.075 * holdBoost, 1.2).cut(1500 + holdWarm, 0.8);
      p.choir6.set(0, 0.8);
      p.choir10.set(0, 0.8);
      p.oo12.set(0.052 * (1 - 0.7 * tension) * holdBoost, 1.2).cut(1800, 0.8);
      p.air12.set(0.048 * holdBoost, 1.4).cut(2400, 0.8);
      p.glass12.set(0.022, 1.2);
    } else if (tSec < 18.8) {
      // Act III: Wuxia Sword Cleave & Six Heroes Assembly
      const swell = Math.sin(Math.PI * smoothRange(12.2, 18.8, tSec) * 0.92 + 0.08);
      const windHz = lerp(620, 1280, swell) * (0.8 + 0.4 * yLift);
      p.room.set(0.015, 0.8);
      p.windL.set(0.064 * (0.6 + 0.4 * swell) * (1 - 0.25 * pBias), 0.4).band(windHz * (1 - 0.14 * pBias), 0.3);
      p.windR.set(0.064 * (0.6 + 0.4 * swell) * (1 + 0.25 * pBias), 0.4).band(windHz * 1.06 * (1 + 0.14 * pBias), 0.3);
      p.river.set(0.035, 1.0).cut(340, 0.8);
      p.low1.set(0.21 * (0.7 + 0.3 * swell), 0.8).cut(190, 0.6);
      p.low2.set(0.23 * (0.75 + 0.25 * swell), 0.8).cut(320 + 120 * swell, 0.6);
      p.iron.set(0.14 * (0.6 + 0.4 * swell), 0.9).cut(960 + 520 * swell, 0.6);
      p.warm3.set(0.14 * holdBoost, 1.0).cut(820 + holdWarm, 0.8);
      p.warm4.set(0.09 * holdBoost, 1.0).cut(1040 + holdWarm, 0.8);
      p.str6.set(0.15 * holdBoost, 1.0).cut(1420 + 480 * swell + holdWarm, 0.8);
      p.str8.set(0.11 * holdBoost, 1.0).cut(1720 + holdWarm, 0.8);
      p.str9.set(0.085 * holdBoost, 1.2).cut(1850 + holdWarm, 0.8);
      p.choir6.set(0.04 * smoothRange(15.2, 18.2, tSec), 1.4).cut(1400, 1.0);
      p.choir10.set(0, 0.8);
      p.oo12.set(0, 0.8);
      p.air12.set(0.04, 1.2);
      p.glass12.set(0.018, 1.0);
    } else if (tSec < 21.0) {
      // Act IV: Line-style Vacuum Collapse -> Near-Silence Breathing Slit
      for (const [k, v] of Object.entries(p)) {
        if (k === 'glass12') v.set(0.018, 0.18).cut(1600, 0.2);
        else v.set(0, 0.14).cut(120, 0.14);
      }
    } else {
      // Act V: Daybreak Cathedral Sunrise Chord &「开卷」Seal Stamp
      const lu = smoothRange(21.0, 26.0, tSec);
      const open = smoothstep(lu * 2.2);
      const settle = lerp(1.0, 0.56, smoothRange(23.8, 26.0, tSec));
      const lpBloom = lerp(280, 6200, Math.pow(open, 0.82)) * settle + holdWarm;
      p.room.set(0.04 * Math.sin(Math.PI * lu), 0.35);
      p.windL.set(0, 0.3);
      p.windR.set(0, 0.3);
      p.river.set(0.045 * open * settle, 0.5).cut(620 * settle, 0.5);
      p.low1.set(0.13 * open * settle, 0.4).cut(220, 0.4);
      p.low2.set(0.22 * open * settle, 0.35).cut(420 + 260 * open, 0.4);
      p.iron.set(0, 0.3);
      p.warm3.set(0.14 * open * settle * holdBoost, 0.4).cut(lpBloom * 0.65, 0.4);
      p.warm4.set(0.16 * open * settle * holdBoost, 0.4).cut(lpBloom * 0.78, 0.4);
      p.str6.set(0.17 * open * settle * holdBoost, 0.35).cut(lpBloom, 0.4);
      p.str8.set(0.14 * open * settle * holdBoost, 0.35).cut(lpBloom, 0.4);
      p.str9.set(0.10 * open * settle * holdBoost, 0.4).cut(lpBloom, 0.4);
      p.choir6.set(0.12 * open * settle * holdBoost, 0.45).cut(lpBloom, 0.45);
      p.choir10.set(0.095 * open * settle * holdBoost, 0.45).cut(lpBloom, 0.45);
      p.oo12.set(0.06 * open * settle, 0.5);
      p.air12.set(0.055 * open * settle, 0.5);
      p.glass12.set(0.068 * open * settle, 0.4).cut(lpBloom, 0.4);
    }

    // Physical Foley & Reverberant Instrumental Cues (zero monotonous scale plinks)
    this.fireOnce('act1Paper', tSec >= 0.08, () => {
      this.playHit('paper', {g: 0.72, rate: 0.92, pan: -0.15, bus: 'mid'});
      this.playHit('whoosh', {g: 0.35, rate: 0.85, bus: 'wet'});
    });
    this.fireOnce('act1Brush', tSec >= 0.55, () =>
      this.playHit('paper', {g: 0.64, rate: 0.82, pan: 0.18, bus: 'dry'}),
    );
    this.fireOnce('act1InkFlood', tSec >= 1.92, () => {
      this.playHit('thud', {g: 0.46, rate: 0.78, bus: 'mid'});
      this.playHit('sub', {g: 0.42, bus: 'mid'});
      this.playHit('wave', {g: 0.32, rate: 0.9, bus: 'wet'});
    });
    this.fireOnce('act1Pluck1', tSec >= 2.95, () =>
      this.playNote('pluck', H(4), {g: 0.56, pan: -0.22, bus: 'wet'}),
    );
    this.fireOnce('act1Pluck2', tSec >= 3.85, () =>
      this.playNote('pluck', H(6), {g: 0.48, pan: 0.24, bus: 'wet'}),
    );

    this.fireOnce('act2Reveal', tSec >= 5.8, () => {
      this.playHit('whoosh', {g: 0.52, rate: 0.88, bus: 'wet'});
      this.playHit('wave', {g: 0.48, rate: 1.0, bus: 'wet'});
    });
    this.fireOnce('act2Pluck', tSec >= 6.55, () =>
      this.playNote('pluck', H(8), {g: 0.42, pan: -0.28, bus: 'wet'}),
    );
    this.fireOnce('act2SkiffCreak', tSec >= 7.55, () =>
      this.playHit('creak', {g: 0.34, rate: 0.72, pan: -0.35, bus: 'wet'}),
    );
    this.fireOnce('act2RiverWave', tSec >= 8.6, () =>
      this.playHit('wave', {g: 0.38, rate: 1.08, pan: 0.2, bus: 'wet'}),
    );
    this.fireOnce('act2RainDrop1', tSec >= 8.95, () =>
      this.playHit('drip', {g: 0.34, pan: -0.4, bus: 'wet'}),
    );
    this.fireOnce('act2QuestionGlass', tSec >= 9.55, () =>
      this.playNote('glass', H(12), {g: 0.30, pan: 0.32, bus: 'wet'}),
    );
    this.fireOnce('act2RainDrop2', tSec >= 10.15, () =>
      this.playHit('drip', {g: 0.30, pan: 0.38, bus: 'wet'}),
    );

    this.fireOnce('act3SwordCleave', tSec >= 12.2, () => {
      this.playHit('slam', {g: 0.86, bus: 'mid'});
      this.playHit('boom', {g: 0.72, bus: 'mid'});
      this.playHit('whoosh', {g: 0.64, rate: 1.15, bus: 'wet'});
      this.playHit('paper', {g: 0.48, bus: 'dry'});
    });

    for (const hero of HERO_TIMINGS) {
      this.fireOnce(`hero-${hero.id}`, tSec >= hero.at, () => {
        this.playHit('thud', {g: 0.46, rate: 0.92, pan: hero.pan * 0.65, bus: 'mid'});
        this.playNote('marimba', hero.octFreq, {g: 0.34, pan: hero.pan, bus: 'mid'});
        this.playHit(hero.foley, {g: 0.42, pan: hero.pan, bus: hero.foley === 'boom' ? 'mid' : 'wet'});
      });
    }

    this.fireOnce('act4Hush', tSec >= 18.8, () => {
      this.playHit('sub', {g: 0.26, rate: 0.9, bus: 'mid'});
      this.playHit('paper', {g: 0.46, rate: 0.78, bus: 'dry'});
    });
    this.fireOnce('act4Riser', tSec >= 19.95, () =>
      this.playHit('riser', {g: 0.48, bus: 'wet'}),
    );

    this.fireOnce('act5Dawn', tSec >= 21.0, () => {
      this.playHit('shimmer', {g: 0.78, bus: 'wet'});
      this.playHit('whoosh', {g: 0.42, bus: 'wet'});
    });
    this.fireOnce('act5SealStamp', tSec >= 21.65, () => {
      this.playHit('boom', {g: 0.78, bus: 'mid'});
      this.playHit('thud', {g: 0.68, bus: 'mid'});
      this.playHit('bell', {g: 0.72, rate: 0.5, bus: 'wet'});
    });
    this.fireOnce('act5AfterShimmer', tSec >= 21.74, () =>
      this.playHit('shimmer', {g: 0.48, bus: 'wet'}),
    );
  }

  playInteractivePluck(uX: number, _tSec?: number): void {
    const ctx = this.ctx;
    if (!ctx || this.disposed || ctx.state !== 'running' || this.baseGain <= 0.001) return;
    const now = ctx.currentTime;
    if (this.lastInteractiveAt >= 0 && now - this.lastInteractiveAt < 0.12) return;
    this.lastInteractiveAt = now;

    const u = clamp(uX);
    const idx = Math.min(INTERACTIVE_PENTATONIC.length - 1, Math.floor(u * INTERACTIVE_PENTATONIC.length));
    const pan = clamp(u * 2 - 1, -0.78, 0.78);
    this.playNote('pluck', INTERACTIVE_PENTATONIC[idx], {g: 0.44, pan, bus: 'wet'});
    this.playHit('drip', {g: 0.2, pan: -pan * 0.4, bus: 'wet'});
  }

  private fireOnce(id: string, condition: boolean, fn: () => void): void {
    if (!condition || this.firedCues.has(id)) return;
    this.firedCues.add(id);
    fn();
  }

  private playHit(
    name: FoleyKey,
    {g = 1, rate = 1, pan = 0, bus = 'mid' as BusKind} = {},
  ): void {
    const spec = FOLEY_SPECS[name];
    const prev = this.variantIdx.get(name) ?? -1;
    const v = spec.variants > 1 ? (prev + 1) % spec.variants : 0;
    this.variantIdx.set(name, v);
    const ab = this.getAudioBuffer(`hit.${name}.${v}`, true);
    this.playBuffer(ab, {g, rate, pan, bus});
  }

  private playNote(
    ins: 'pluck' | 'marimba' | 'glass',
    freq: number,
    {g = 1, pan = 0, bus = 'wet' as BusKind} = {},
  ): void {
    const octs = ins === 'pluck' ? [4, 8, 16] : ins === 'marimba' ? [2, 4, 8] : [8, 16];
    let best = octs[0];
    let bestDist = 99;
    for (const o of octs) {
      const dist = Math.abs(Math.log2(freq / H(o)));
      if (dist < bestDist) {
        bestDist = dist;
        best = o;
      }
    }
    const ab = this.getAudioBuffer(`ins.${ins}.${best}`, true);
    this.playBuffer(ab, {g, rate: freq / H(best), pan, bus});
  }

  private playBuffer(
    ab: AudioBuffer | null,
    {g = 1, rate = 1, pan = 0, bus = 'mid' as BusKind} = {},
  ): void {
    const ctx = this.ctx;
    const dest = this.getBus(bus);
    if (!ctx || !dest || !ab || this.disposed || ctx.state !== 'running') return;
    try {
      const src = ctx.createBufferSource();
      src.buffer = ab;
      if (src.playbackRate) src.playbackRate.value = clamp(rate, 0.25, 4);

      const gainNode = ctx.createGain();
      gainNode.gain.value = clamp(g, 0, 1.6);
      let node: AudioNode = gainNode;
      src.connect(gainNode);

      let panner: StereoPannerNode | null = null;
      if (Math.abs(pan) > 0.01 && typeof ctx.createStereoPanner === 'function') {
        panner = ctx.createStereoPanner();
        panner.pan.value = clamp(pan, -1, 1);
        gainNode.connect(panner);
        node = panner;
      }

      node.connect(dest);
      this.oneShots.add(src);
      src.onended = () => {
        this.oneShots.delete(src);
        try {
          src.disconnect?.();
          gainNode.disconnect?.();
          panner?.disconnect?.();
        } catch {}
      };
      src.start(ctx.currentTime);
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
      holdParam(master.gain, now);
      master.gain.linearRampToValueAtTime(0, now + dur);
      for (const v of this.voices) v.kill(now, dur * 0.9);
      this.handoffTimer = setTimeout(() => this.disposeImmediate(), Math.round(dur * 1000) + 60);
    } catch {
      this.disposeImmediate();
    }
  }

  disposeImmediate(): void {
    this.disposed = true;
    if (this.handoffTimer) {
      clearTimeout(this.handoffTimer);
      this.handoffTimer = undefined;
    }
    while (this.voices.length) {
      this.voices.pop()?.kill(undefined, 0.05);
    }
    for (const src of this.oneShots) {
      try {
        src.stop();
      } catch {}
    }
    this.oneShots.clear();
    this.bufCache.clear();
    const ctx = this.ctx;
    this.ctx = undefined;
    this.master = undefined;
    this.sum = undefined;
    this.dry = undefined;
    this.mid = undefined;
    this.wet = undefined;
    this.hallSend = undefined;
    this.roomSend = undefined;
    this.hallAttached = false;
    this.roomAttached = false;
    if (ctx && ctx.state !== 'closed') {
      void ctx.close().catch(() => {});
    }
  }
}
