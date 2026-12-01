/**
 * Zero-buzz, zero-asset 48 kHz procedural cinema soundstage for the 26-second
 * Tang-Song Story & Era Prologue, built on `cinematic-webgl-craft` Radix-2 IFFT PADsynth:
 *
 * - Clean 7-patch Radix-2 IFFT stereo PADsynth loops (`N = 1 << 16`, `sr = 24000`):
 *   `low`, `warm`, `strings`, `choir`, `oo`, `glass`, `wind` (LP < 900 Hz)
 * - Zero dry hiss/buzz patches (`room`/`iron`/`air`/`creak`/breath-noise removed)
 * - Zero WaveShaper clipping fuzz; clean DynamicsCompressor + single warm dark Hall IR (`conv.normalize = false`)
 * - 80 ms modulated parameter throttling & no-op dedup without `cancelAndHoldAtTime` zipper spam
 * - Clean multi-variant silk/whoosh/thud/sub/wave/drip/boom/slam/riser/shimmer/bell + `pluck` / `marimba` / `glass`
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
  fMin = 900,
  fMax = 2600,
  sr = 48000,
): void {
  const tmp = new Float32Array(Math.ceil(dur * sr) + 2000);
  for (let k = 0; k < grainCount; k++) {
    const pos = Math.floor(clamp(posFn(rng())) * dur * sr);
    const amp = Math.pow(rng(), 3.2) * (rng() < 0.5 ? -1 : 1);
    const grainLen = 12 + Math.floor(rng() * 90);
    for (let j = 0; j < grainLen && pos + j < tmp.length; j++) {
      tmp[pos + j] += amp * (rng() * 2 - 1) * (1 - j / grainLen);
    }
  }
  const f1 = new ChamberlinSVF(lerp(fMin, fMax, 0.25), 1.0, sr);
  const f2 = new ChamberlinSVF(lerp(fMin, fMax, 0.7), 1.1, sr);
  const lpOut = new ChamberlinSVF(2800, 0.7, sr);
  const start = Math.floor(at * sr);
  for (let i = 0; i < tmp.length && start + i < buf.length; i++) {
    if (start + i < 0) continue;
    const x = tmp[i];
    f1.run(x);
    f2.run(x);
    buf[start + i] += gain * lpOut.run(f1.bp * 0.8 + f2.bp * 0.5);
  }
}

function normalizeBuffer(
  channels: Float32Array[],
  peak = 1,
  {fade = 0.008, sr = 48000, dc = true} = {},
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
      if ((ops += half) >= 32768) {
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
  {seed = 1, sr = 24000, rms = 0.1, mono = 170} = {},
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
  N = 1 << 16,
  sr = 24000,
  mono = 170,
  rms = 0.1,
}: {
  f: number;
  parts: readonly (readonly [number, number, number?])[];
  bw?: number;
  seed?: number;
  N?: number;
  sr?: number;
  mono?: number;
  rms?: number;
}): Generator<void, RawAudio, unknown> {
  const halfN = N >> 1;
  const mag = new Float32Array(halfN);
  const binHz = sr / N;
  let partialCount = 0;

  for (const [mult, amp, partBw] of parts) {
    const freq = f * mult;
    if (freq > Math.min(sr * 0.42, 4200)) continue;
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
    if (++partialCount % 20 === 0) yield;
  }
  yield;
  return yield* synthSpectrumStereo(mag, {seed, sr, mono, rms});
}

function* synthNoisePad(
  shapeFn: (freqHz: number) => number,
  {N = 1 << 16, seed = 1, sr = 24000, mono = 80, rms = 0.09} = {},
): Generator<void, RawAudio, unknown> {
  const halfN = N >> 1;
  const mag = new Float32Array(halfN);
  const binHz = sr / N;
  for (let bin = 1; bin < halfN; bin++) mag[bin] = shapeFn(bin * binHz);
  yield;
  return yield* synthSpectrumStereo(mag, {seed, sr, mono, rms});
}

function createHallReverbIR(durSec = 2.4, sr = 48000): () => Generator<void, RawAudio, unknown> {
  return function* () {
    const len = Math.floor(durSec * sr);
    const channels = [new Float32Array(len), new Float32Array(len)];
    for (let chIdx = 0; chIdx < 2; chIdx++) {
      const rng = xorshift32(1875 + chIdx * 7);
      const buf = channels[chIdx];
      let lp1 = 0;
      let lp2 = 0;
      const preSamples = Math.floor(0.018 * sr);
      for (let i = preSamples; i < len; i++) {
        const u = (i - preSamples) / Math.max(1, len - preSamples);
        // Dark, velvety high-damped cathedral decay (zero metallic ring)
        const coeff = clamp(0.32 * Math.exp(-4.0 * u) + 0.02, 0.01, 0.55);
        lp1 += (rng() * 2 - 1 - lp1) * coeff;
        lp2 += (lp1 - lp2) * clamp(coeff * 1.4, 0, 0.65);
        buf[i] = lp2 * Math.exp(-5.8 * u) * Math.min(1, (i - preSamples) / (0.014 * sr));
        if ((i & 16383) === 0) yield;
      }
      // Calibrate wet IR RMS manually (~0.025 peak, normalize = false on ConvolverNode)
      normalizeBuffer([buf], 0.035, {fade: 0.12, sr, dc: true});
    }
    return {ch: channels, sr};
  };
}

// --- Clean 7-Patch Orchestral Spectra (Zero Breath Hiss / Metallic Hum) ---
const harmonicPartials = (count: number, ampFn: (n: number) => number): [number, number][] =>
  Array.from({length: count}, (_, i) => [i + 1, ampFn(i + 1)] as [number, number]).filter(
    pair => pair[1] > 1e-4,
  );

const FORMANT_CHOIR = [
  [520, 170, 1.0],
  [980, 190, 0.52],
  [2150, 320, 0.12],
] as const;

const FORMANT_OO = [
  [330, 120, 1.0],
  [700, 160, 0.34],
] as const;

const formantEnvelope =
  (baseFreq: number, formants: readonly (readonly [number, number, number])[]) => (mult: number) => {
    const freq = baseFreq * mult;
    if (freq > 3200) return 0;
    let amp = 0;
    for (const [center, width, weight] of formants) {
      amp += weight * Math.exp(-(((freq - center) / width) ** 2));
    }
    return amp / Math.pow(mult, 0.62) + 0.01 / mult;
  };

export type PadName = 'low' | 'warm' | 'strings' | 'choir' | 'oo' | 'glass' | 'wind';

const PAD_BASE_FREQ: Record<PadName, number> = {
  low: H(2),
  warm: H(4),
  strings: H(6),
  choir: H(6),
  oo: H(8),
  glass: H(12),
  wind: 1,
};

function makePadGenerator(
  name: PadName,
  {N = 1 << 16, sr = 24000} = {},
): Generator<void, RawAudio, unknown> {
  switch (name) {
    case 'wind':
      // Ultra-clean mountain valley breeze: strictly zeroed above 900 Hz (zero static hiss)
      return synthNoisePad(
        freq =>
          freq < 34 || freq >= 900
            ? 0
            : (Math.exp(-Math.pow((freq - 240) / 260, 2)) / Math.sqrt(freq)) *
              smoothstep((900 - freq) / 240),
        {N, seed: 31, sr, mono: 80, rms: 0.085},
      );
    case 'low':
      return synthPad({
        f: H(2),
        parts: harmonicPartials(20, n => Math.pow(n, -1.3) / (1 + (n * H(2) / 800) ** 2)),
        bw: 16,
        seed: 12,
        N,
        sr,
        mono: 140,
      });
    case 'warm':
      return synthPad({
        f: H(4),
        parts: harmonicPartials(16, n => Math.pow(n, -1.75) / (1 + (n * H(4) / 1400) ** 2)),
        bw: 20,
        seed: 13,
        N,
        sr,
      });
    case 'strings':
      return synthPad({
        f: H(6),
        parts: harmonicPartials(
          26,
          n =>
            (Math.pow(n, -1.2) * (1 + 0.7 * Math.exp(-(((n * H(6) - 480) / 260) ** 2)))) /
            (1 + (n * H(6) / 2600) ** 2),
        ),
        bw: 26,
        seed: 11,
        N,
        sr,
      });
    case 'choir':
      return synthPad({
        f: H(6),
        parts: harmonicPartials(20, formantEnvelope(H(6), FORMANT_CHOIR)),
        bw: 32,
        seed: 14,
        N,
        sr,
      });
    case 'oo':
      return synthPad({
        f: H(8),
        parts: harmonicPartials(14, formantEnvelope(H(8), FORMANT_OO)),
        bw: 34,
        seed: 15,
        N,
        sr,
      });
    case 'glass':
      return synthPad({
        f: H(12),
        parts: [
          [1, 1, 5],
          [2, 0.14, 8],
          [2.71, 0.06, 10],
          [0.5, 0.06, 4],
        ],
        bw: 5,
        seed: 16,
        N,
        sr,
        mono: 60,
      });
  }
}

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
 * Clean warm silk-string Karplus-Strong waveguide (`buildPluckSample`) capped cleanly under 2.4 kHz.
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
    lp += (rng() * 2 - 1 - lp) * 0.28;
    ring[i] = lp;
  }
  const combOffset = Math.max(1, Math.floor(N * 0.19));
  const orig = ring.slice();
  for (let i = 0; i < ringLen; i++) {
    ring[i] = orig[i] - 0.72 * orig[(i + combOffset) % ringLen];
  }
  let idx = 0;
  let dampState = 0;
  const decay = Math.exp(-6.91 / (freq * (freq > 400 ? 1.5 : 2.4)));
  const dampCoeff = 0.44;
  for (let i = 0; i < buf.length; i++) {
    const s0 = ring[idx];
    const s1 = ring[(idx + 1) % ringLen];
    dampState = (s0 + (s1 - s0) * (1 - frac)) * (1 - dampCoeff) + dampState * dampCoeff;
    ring[idx] = dampState * decay;
    buf[i] = s0;
    idx = (idx + 1) % ringLen;
  }
  const body = new ChamberlinSVF(210, 1.5, 48000);
  const airLp = new ChamberlinSVF(2200, 0.65, 48000);
  const R = new Float32Array(buf.length);
  for (let i = 0; i < buf.length; i++) {
    body.run(buf[i]);
    const shaped = airLp.run(buf[i] + body.bp * 0.65) * Math.min(1, i / 55);
    buf[i] = shaped;
    R[i] = i >= 18 ? buf[i - 18] * 0.96 + body.lp * 0.04 : shaped * 0.92;
  }
  const norm = normalizeBuffer([buf, R], 0.34, {fade: 0.5, sr: 48000});
  return [norm[0], norm[1]];
}

// --- Clean Warm Multi-Variant Foley Recipes (Zero Buzz / Static Crackle) ---
type FoleyKey =
  | 'silk'
  | 'whoosh'
  | 'thud'
  | 'sub'
  | 'wave'
  | 'drip'
  | 'boom'
  | 'slam'
  | 'riser'
  | 'shimmer'
  | 'bell';

const FOLEY_SPECS: Record<
  FoleyKey,
  {variants: number; prio: number; make: (rng: () => number, v: number) => Float32Array[] | Generator<void, Float32Array[], unknown>}
> = {
  silk: {
    variants: 3,
    prio: 0.35,
    make: (rng, v) => {
      const [chL, chR] = allocBuffers(0.55, 2);
      const env = (u: number) => Math.sin(Math.PI * Math.pow(u, 0.72)) * expDecay(u, 1.8);
      addNoise(chL, rng, 0, 0.52, 'bp', u => 320 + 520 * Math.sin(u * Math.PI) + v * 45, 0.75, env);
      addNoise(chR, rng, 0.02, 0.5, 'bp', u => 340 + 480 * Math.sin(u * Math.PI) + v * 45, 0.75, env);
      return normalizeBuffer([chL, chR], 0.28, {fade: 0.08});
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
        180 +
        740 * Math.pow(u < peak ? smoothstep(u / peak) : smoothstep((1 - u) / (1 - peak)), 1.5) *
          (u < peak ? 1 : 0.75) +
        90 * u;
      addNoise(chL, rng, 0, 0.9, 'bp', cutoff, 0.75, u => env(u) * (1.2 - u * 0.85));
      addNoise(chR, rng, 0.015, 0.9, 'bp', u => cutoff(u) * 1.04, 0.75, u => env(u) * (0.45 + u * 0.85));
      for (const ch of [chL, chR]) {
        addNoise(ch, rng, 0, 0.9, 'lp', u => 130 + 130 * env(u), 0.7, u => env(u) * 0.65);
      }
      return normalizeBuffer([chL, chR], 0.30, {fade: 0.08});
    },
  },
  thud: {
    variants: 3,
    prio: 0.7,
    make: rng => {
      const [buf] = allocBuffers(0.6);
      addSweep(buf, 0, 0.5, u => 44 + 40 * expDecay(u, 14), u => expDecay(u, 6) * Math.min(1, u * 60));
      addModal(buf, 118 + rng() * 12, 0.4, 0.16, {atk: 0.004});
      addModal(buf, 205 + rng() * 20, 0.2, 0.09, {atk: 0.003});
      addNoise(buf, rng, 0, 0.07, 'lp', u => lerp(900, 160, u), 0.7, u => 0.35 * expDecay(u, 4));
      return normalizeBuffer([buf], 0.46, {fade: 0.04});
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
      const [chL, chR] = allocBuffers(3.0, 2);
      const env = (u: number) =>
        u < 0.38 ? Math.pow(smoothstep(u / 0.38), 1.6) : Math.pow(1 - (u - 0.38) / 0.62, 2.1);
      for (const [ch, delay] of [
        [chL, 0] as const,
        [chR, 0.04] as const,
      ]) {
        addNoise(ch, rng, delay, 2.9, 'lp', u => 120 + 560 * env(u), 0.65, u => env(u));
        yield;
        addNoise(ch, rng, 0, 2.8, 'lp', () => 110, 0.7, u => 0.85 * env(u));
      }
      return normalizeBuffer([chL, chR], 0.26, {fade: 0.24});
    },
  },
  drip: {
    variants: 4,
    prio: 1.0,
    make: (_rng, v) => {
      const [buf] = allocBuffers(0.32);
      const baseFreq = 520 + v * 95;
      addSweep(
        buf,
        0.012,
        0.2,
        u => baseFreq * (1 + 0.65 * u * u),
        u => expDecay(u, 4.6) * Math.min(1, u * 20) * (u > 0.9 ? (1 - u) * 10 : 1),
      );
      addSweep(
        buf,
        0.1,
        0.14,
        u => baseFreq * 1.5 * (1 + 0.45 * u * u),
        u => 0.24 * expDecay(u, 5.2) * Math.min(1, u * 18) * (u > 0.9 ? (1 - u) * 10 : 1),
      );
      return normalizeBuffer([buf], 0.20, {fade: 0.03});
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
        addSweep(ch, 0, 2.3, u => (H(1) + 42 * expDecay(u, 36)) * detune, u => expDecay(u, 3.1) * Math.min(1, u * 120));
        addSweep(ch, 0, 1.2, u => (H(2) + 26 * expDecay(u, 20)) * detune, u => 0.56 * expDecay(u, 4.2) * Math.min(1, u * 100));
        addModal(ch, H(3) * detune, 0.30, 0.7, {atk: 0.014});
        addModal(ch, H(4.5) * detune, 0.14, 0.45, {atk: 0.012});
        yield;
        addNoise(ch, rng, 0, 1.9, 'lp', u => 85 + 360 * expDecay(u, 6), 0.65, u => 0.58 * expDecay(u, 3.5));
      }
      for (const ch of [chL, chR]) {
        for (let i = 0; i < ch.length; i++) ch[i] = Math.tanh(ch[i] * 0.85);
      }
      return normalizeBuffer([chL, chR], 0.54, {fade: 0.22});
    },
  },
  slam: {
    variants: 2,
    prio: 1.25,
    make: function* (rng) {
      const [chL, chR] = allocBuffers(2.4, 2);
      for (const [ch, detune] of [
        [chL, 1] as const,
        [chR, 1.004] as const,
      ]) {
        addSweep(ch, 0, 1.85, u => (38 + 64 * expDecay(u, 30)) * detune, u => 0.95 * expDecay(u, 4) * Math.min(1, u * 150));
        addModal(ch, 98 * detune, 0.65, 0.6, {atk: 0.004});
        addModal(ch, 161 * detune, 0.45, 0.42, {atk: 0.004});
        addModal(ch, 247 * detune, 0.28, 0.3, {atk: 0.003});
        yield;
        addNoise(ch, rng, 0, 0.16, 'lp', u => 280 + 1100 * expDecay(u, 5), 0.65, u => 0.58 * expDecay(u, 4.5) * Math.min(1, u * 80));
        yield;
        addNoise(ch, rng, 0.02, 2.0, 'lp', u => 95 + 480 * expDecay(u, 7), 0.65, u => 0.4 * expDecay(u, 3.8));
      }
      for (const ch of [chL, chR]) {
        for (let i = 0; i < ch.length; i++) ch[i] = Math.tanh(ch[i] * 0.85);
      }
      return normalizeBuffer([chL, chR], 0.55, {fade: 0.28});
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
            u => H(4) * detune * Math.pow(2, (s + u * 1.1) % 4) * (1 + 0.002 * s),
            u => {
              const r = ((s + u * 1.1) % 4) / 4;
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
          u => 240 * Math.pow(4.2, u),
          0.95,
          u => 0.14 * Math.pow(u, 2.4) * (u > 0.97 ? (1 - u) / 0.03 : 1),
        );
      }
      return normalizeBuffer([chL, chR], 0.26, {fade: 0.1});
    },
  },
  shimmer: {
    variants: 2,
    prio: 1.5,
    make: rng => {
      const [chL, chR] = allocBuffers(2.2, 2);
      const scale = [12, 16, 18, 20, 24, 27, 30, 32, 36];
      for (let k = 0; k < 36; k++) {
        const freq = Math.min(3200, H(scale[Math.floor(rng() * scale.length)] * (rng() < 0.2 ? 2 : 1)));
        const at = Math.pow(rng(), 1.4) * 1.25;
        const amp = (0.2 + rng() * 0.5) * (600 / (freq + 350));
        const pan = rng();
        addModal(chL, freq * (1 + (rng() - 0.5) * 0.002), amp * (1 - pan), 0.5 + rng() * 0.5, {at, atk: 0.01, ph: rng() * 6});
        addModal(chR, freq * (1 + (rng() - 0.5) * 0.002), amp * pan, 0.5 + rng() * 0.5, {at, atk: 0.01, ph: rng() * 6});
      }
      return normalizeBuffer([chL, chR], 0.22, {fade: 0.32});
    },
  },
  bell: {
    variants: 2,
    prio: 1.6,
    make: rng => {
      const [chL, chR] = allocBuffers(4.0, 2);
      const base = H(16);
      for (const [mult, amp, decay] of [
        [0.5, 0.36, 3.4],
        [1, 0.9, 3.0],
        [1.499, 0.20, 1.8],
        [2, 0.34, 1.9],
        [2.756, 0.14, 0.95],
      ] as const) {
        for (const ch of [chL, chR]) {
          addModal(ch, base * mult * (1 + (rng() - 0.5) * 0.0016), amp, decay, {atk: 0.005, ph: rng() * 0.6});
        }
      }
      return normalizeBuffer([chL, chR], 0.34, {fade: 0.45});
    },
  },
};

function makeMarimbaSample(freq: number, seed: number): RawAudio {
  const [buf] = allocBuffers(1.5);
  const rng = xorshift32(seed);
  const decay = clamp(520 / freq, 0.35, 1.5);
  addModal(buf, freq, 0.9, decay, {atk: 0.003});
  addModal(buf, freq * 3.932, 0.14, decay * 0.26, {atk: 0.002});
  addModal(buf, freq * 2, 0.04, decay * 0.5, {atk: 0.004});
  addNoise(buf, rng, 0, 0.014, 'lp', () => 1100, 0.7, u => 0.14 * Math.exp(-4 * u));
  return {ch: normalizeBuffer([buf], 0.36, {fade: 0.2}), sr: 48000};
}

function makeGlassSample(freq: number, seed: number): RawAudio {
  const rng = xorshift32(seed);
  const [chL, chR] = allocBuffers(3.0, 2);
  for (const [mult, amp, decay] of [
    [1, 0.9, 2.4],
    [2.003, 0.12, 1.4],
    [2.756, 0.06, 0.7],
  ] as const) {
    for (const ch of [chL, chR]) {
      addModal(ch, freq * mult * (1 + (rng() - 0.5) * 0.0012), amp, decay, {atk: 0.014, ph: rng() * 0.5});
    }
  }
  return {ch: normalizeBuffer([chL, chR], 0.28, {fade: 0.5}), sr: 48000};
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
  const padOpts = {N: 1 << 16, sr: 24000};
  const hallDur = lowSpec ? 2.0 : 2.4;
  const recipes: Record<string, RecipeEntry> = {};

  recipes['ir.hall'] = {
    prio: 0.08,
    make: createHallReverbIR(hallDur),
  };

  const padOrder: readonly [PadName, number][] = [
    ['low', 0.15],
    ['warm', 0.25],
    ['strings', 0.4],
    ['wind', 0.55],
    ['choir', 0.8],
    ['oo', 1.0],
    ['glass', 1.15],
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
      prio: 0.5 + oct * 0.01,
      make: () => ({ch: buildPluckSample(H(oct), oct + 5), sr: 48000}),
    };
  }
  for (const oct of [2, 4, 8]) {
    recipes[`ins.marimba.${oct}`] = {
      prio: 1.05 + oct * 0.01,
      make: () => makeMarimbaSample(H(oct), oct + 6),
    };
  }
  for (const oct of [8, 16]) {
    recipes[`ins.glass.${oct}`] = {
      prio: 1.35 + oct * 0.01,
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
 * Silently pre-computes PADsynth orchestral loops & dark Hall convolution IR
 * across 3 ms slices without creating any premature `AudioContext`.
 */
export function warmupPrologueAudio(lowSpec = false): void {
  ensureSharedRecipes(lowSpec);
  pumpSharedBank();
}

// --- WebAudio Helpers ---
function holdParam(param: AudioParam, at: number): void {
  try {
    if (typeof param.cancelAndHoldAtTime === 'function') {
      param.cancelAndHoldAtTime(at);
    } else {
      const cur = Number.isFinite(param.value) ? param.value : 0;
      param.cancelScheduledValues(at);
      param.setValueAtTime(cur, at);
    }
  } catch {}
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
  private lastGain = -1;
  private lastLp = -1;
  private lastBp = -1;
  private lastDrift = -1;
  private g: number;
  private atk: number;
  private lp0: number;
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
    this.bp0 = opts.bp ?? 0;
    this.q = opts.q ?? 0.65;
    this.pan = opts.pan ?? 0;
    this.bus = opts.bus ?? 'wet';
    this.drift = opts.drift ?? 0.16;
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
        bp.frequency.value = clamp(this.bp0, 40, 2400);
        bp.Q.value = this.q;
        node.connect(bp);
        node = bp;
        this.lastBp = this.bp0;
        this.nodes.push(bp);
      }
      if (this.lp0) {
        const lp = (this.lpNode = ctx.createBiquadFilter());
        lp.type = 'lowpass';
        lp.frequency.value = clamp(this.lp0, 60, 8000);
        lp.Q.value = this.q;
        node.connect(lp);
        node = lp;
        this.lastLp = this.lp0;
        this.nodes.push(lp);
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
      this.lastGain = this.g;
      amp.gain.setValueAtTime(0, nowT);
      if (this.g > 0) {
        amp.gain.setTargetAtTime(this.g, nowT, Math.max(0.03, this.atk / 3));
      }
    } catch {}
  }

  /** Smooth exponential target without calling cancelAndHoldAtTime (prevents 60Hz zipper noise). */
  set(g: number, tau = 0.8): this {
    if (this.dead) return this;
    const nextG = Math.max(0, g);
    this.g = nextG;
    if (nextG > 0.0005) {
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
    if (this.lastGain >= 0 && Math.abs(nextG - this.lastGain) < 0.002) return this;
    const ctx = this.host.getCtx();
    if (!ctx) return this;
    this.lastGain = nextG;
    this.ampNode.gain.setTargetAtTime(nextG, ctx.currentTime, Math.max(0.025, tau));
    return this;
  }

  cut(freq: number, tau = 0.5): this {
    const nextLp = clamp(freq, 60, 8000);
    this.lp0 = nextLp;
    if (this.lastLp >= 0 && Math.abs(nextLp - this.lastLp) < 12) return this;
    const ctx = this.host.getCtx();
    if (ctx && this.lpNode) {
      this.lastLp = nextLp;
      this.lpNode.frequency.setTargetAtTime(nextLp, ctx.currentTime, Math.max(0.03, tau));
    }
    return this;
  }

  band(freq: number, tau = 0.35): this {
    const nextBp = clamp(freq, 60, 1200);
    this.bp0 = nextBp;
    if (this.lastBp >= 0 && Math.abs(nextBp - this.lastBp) < 12) return this;
    const ctx = this.host.getCtx();
    if (ctx && this.bpNode) {
      this.lastBp = nextBp;
      this.bpNode.frequency.setTargetAtTime(nextBp, ctx.currentTime, Math.max(0.03, tau));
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
      if (this.lastDrift < 0 || Math.abs(mod - this.lastDrift) >= 0.012) {
        this.lastDrift = mod;
        this.driftNode.gain.setTargetAtTime(mod, nowT, 0.28);
      }
    }
  }

  private releaseIdle(nowT: number): void {
    const src = this.src;
    const nodes = this.nodes;
    const amp = this.ampNode;
    this.src = null;
    this.nodes = [];
    this.ampNode = null;
    this.driftNode = null;
    this.lpNode = null;
    this.bpNode = null;
    this.zeroSince = 0;
    this.lastGain = -1;
    this.lastLp = -1;
    this.lastBp = -1;
    this.lastDrift = -1;
    try {
      amp?.gain.setTargetAtTime(0, nowT, 0.04);
      if (src) {
        src.onended = () => {
          for (const n of nodes) {
            try {
              n.disconnect?.();
            } catch {}
          }
        };
        src.stop(nowT + 0.18);
      }
    } catch {
      for (const n of nodes) {
        try {
          n.disconnect?.();
        } catch {}
      }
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
  {id: 'azao', at: 13.85, pan: -0.33, octFreq: H(2.25), foley: 'silk' as const},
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
  private hallAttached = false;
  private readonly bufCache = new Map<string, AudioBuffer>();
  private readonly voices: PadVoice[] = [];
  private readonly pads: Record<string, PadVoice> = {};
  private readonly oneShots = new Set<AudioBufferSourceNode>();
  private readonly firedCues = new Set<string>();
  private readonly variantIdx = new Map<string, number>();
  private handoffTimer?: ReturnType<typeof setTimeout>;
  private lastBreathe = -1;
  private lastMixAt = -1;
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

      // Clean linear mastering chain (no aggressive WaveShaper clipping fuzz)
      const sum = makeG(1);
      let chainEnd: AudioNode = sum;

      if (typeof ctx.createDynamicsCompressor === 'function') {
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -14;
        comp.knee.value = 18;
        comp.ratio.value = 4;
        comp.attack.value = 0.008;
        comp.release.value = 0.25;
        const makeup = makeG(0.65);
        chainEnd.connect(comp);
        comp.connect(makeup);
        chainEnd = makeup;
      }

      const master = makeG(0);
      master.gain.setValueAtTime(0, now);
      master.gain.linearRampToValueAtTime(this.baseGain * 0.88, now + 0.55);
      chainEnd.connect(master);
      master.connect(ctx.destination);

      const dry = makeG(1);
      const mid = makeG(1);
      const wet = makeG(1);
      const midHallSend = makeG(0.22);
      const wetHallSend = makeG(0.6);
      const hallSend = makeG(1);

      dry.connect(sum);
      mid.connect(sum);
      mid.connect(midHallSend);
      midHallSend.connect(hallSend);
      wet.connect(sum);
      wet.connect(wetHallSend);
      wetHallSend.connect(hallSend);

      this.sum = sum;
      this.master = master;
      this.dry = dry;
      this.mid = mid;
      this.wet = wet;
      this.hallSend = hallSend;

      for (const k of ['ir.hall', 'pad.low', 'pad.warm', 'pad.strings', 'pad.wind']) {
        bankNeed(k);
      }
      bankSync('hit.silk.0');
      bankSync('hit.whoosh.0');
      this.attachHallReverb();
      this.createOrchestralVoices();

      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
    } catch {
      this.disposeImmediate();
    }
  }

  private attachHallReverb(): void {
    const ctx = this.ctx;
    if (this.hallAttached || !ctx || !this.sum || !this.hallSend || typeof ctx.createConvolver !== 'function') {
      return;
    }
    const ir = this.getAudioBuffer('ir.hall', false, true);
    if (!ir) return;
    try {
      const conv = ctx.createConvolver();
      conv.normalize = false;
      conv.buffer = ir;
      const out = ctx.createGain();
      out.gain.value = 0.55;
      this.hallSend.connect(conv);
      conv.connect(out);
      out.connect(this.sum);
      this.hallAttached = true;
    } catch {}
  }

  private createOrchestralVoices(): void {
    const add = (slot: string, name: PadName, freq: number, opts: PadVoiceOpts) => {
      const v = new PadVoice(this, name, freq, opts);
      this.voices.push(v);
      this.pads[slot] = v;
      return v;
    };

    // Clean 10-voice orchestra + gentle LP mountain breeze (no dry room/iron/air noise)
    add('wind', 'wind', 1, {g: 0, atk: 1.4, bp: 380, q: 0.9, pan: 0, bus: 'mid', drift: 0.25});
    add('low1', 'low', H(1), {g: 0, atk: 1.8, lp: 180, bus: 'mid', drift: 0.10});
    add('low2', 'low', H(2), {g: 0.08, atk: 0.9, lp: 240, bus: 'mid', drift: 0.14});
    add('warm3', 'warm', H(3), {g: 0, atk: 1.6, lp: 620, pan: -0.22, bus: 'wet', drift: 0.18});
    add('warm4', 'warm', H(4), {g: 0.06, atk: 1.1, lp: 580, pan: 0.2, bus: 'wet', drift: 0.18});
    add('str6', 'strings', H(6), {g: 0, atk: 1.6, lp: 920, pan: -0.28, bus: 'wet', drift: 0.20});
    add('str8', 'strings', H(8), {g: 0, atk: 1.8, lp: 1350, pan: 0.28, bus: 'wet', drift: 0.20});
    add('choir6', 'choir', H(6), {g: 0, atk: 2.0, lp: 1400, pan: -0.2, bus: 'wet', drift: 0.22});
    add('choir10', 'choir', H(10), {g: 0, atk: 2.2, lp: 1800, pan: 0.24, bus: 'wet', drift: 0.22});
    add('glass12', 'glass', H(12), {g: 0, atk: 1.8, lp: 2600, pan: 0.0, bus: 'wet', drift: 0.26});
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

    this.attachHallReverb();
    const now = ctx.currentTime;
    if (this.lastBreathe < 0 || now - this.lastBreathe >= 0.12) {
      this.lastBreathe = now;
      for (const v of this.voices) v.breathe(now);
    }

    const p = this.pads;
    // Throttle continuous PadVoice automation to <=12.5 Hz (every 80ms) to eliminate zipper buzz
    if (p.low2 && (this.lastMixAt < 0 || now - this.lastMixAt >= 0.08)) {
      this.lastMixAt = now;
      const hold = clamp(holdWeight);
      const holdWarm = hold * 340;
      const holdBoost = 1 + 0.12 * hold;
      const windHz = lerp(240, 560, clamp(0.5 + (this.ptrX - 0.5) * 0.4 + (0.5 - this.ptrY) * 0.5));

      if (tSec < 5.8) {
        const inkSwell = smoothRange(1.8, 5.2, tSec);
        p.wind.set(0, 0.8);
        p.low1.set(0, 0.8);
        p.low2.set(lerp(0.08, 0.19, inkSwell), 1.0).cut(220 + 130 * inkSwell, 0.8);
        p.warm3.set(0, 0.8);
        p.warm4.set(lerp(0.06, 0.15, inkSwell) * holdBoost, 1.0).cut(520 + 340 * inkSwell + holdWarm, 0.8);
        p.str6.set(0.11 * inkSwell * holdBoost, 1.4).cut(760 + 240 * inkSwell + holdWarm, 0.8);
        p.str8.set(0, 0.8);
        p.choir6.set(0, 0.8);
        p.choir10.set(0, 0.8);
        p.glass12.set(0, 0.8);
      } else if (tSec < 12.2) {
        const tension = smoothRange(10.0, 12.15, tSec);
        p.wind.set(0.028, 0.6).band(windHz, 0.45);
        p.low1.set(0.15 * tension, 1.0).cut(180, 0.8);
        p.low2.set(0.19, 1.0).cut(340, 0.8);
        p.warm3.set(0.09 * tension, 1.0).cut(680, 0.8);
        p.warm4.set(0.15 * (1 - 0.35 * tension) * holdBoost, 1.0).cut(940 + holdWarm, 0.8);
        p.str6.set(0.14 * holdBoost, 1.0).cut(1180 + 280 * tension + holdWarm, 0.8);
        p.str8.set(0.085 * smoothRange(7.4, 11.2, tSec) * holdBoost, 1.2).cut(1350 + holdWarm, 0.8);
        p.choir6.set(0, 0.8);
        p.choir10.set(0, 0.8);
        p.glass12.set(0.02, 1.2);
      } else if (tSec < 18.8) {
        const swell = Math.sin(Math.PI * smoothRange(12.2, 18.8, tSec) * 0.92 + 0.08);
        p.wind.set(0.032 * (0.65 + 0.35 * swell), 0.5).band(windHz * 1.15, 0.4);
        p.low1.set(0.21 * (0.7 + 0.3 * swell), 0.8).cut(190, 0.6);
        p.low2.set(0.23 * (0.75 + 0.25 * swell), 0.8).cut(320 + 110 * swell, 0.6);
        p.warm3.set(0.14 * holdBoost, 1.0).cut(800 + holdWarm, 0.8);
        p.warm4.set(0.09 * holdBoost, 1.0).cut(1020 + holdWarm, 0.8);
        p.str6.set(0.15 * holdBoost, 1.0).cut(1380 + 420 * swell + holdWarm, 0.8);
        p.str8.set(0.11 * holdBoost, 1.0).cut(1620 + holdWarm, 0.8);
        p.choir6.set(0.045 * smoothRange(15.2, 18.2, tSec), 1.4).cut(1350, 1.0);
        p.choir10.set(0, 0.8);
        p.glass12.set(0.016, 1.0);
      } else if (tSec < 21.0) {
        for (const [k, v] of Object.entries(p)) {
          if (k === 'glass12') v.set(0.016, 0.18).cut(1500, 0.2);
          else v.set(0, 0.14).cut(120, 0.14);
        }
      } else {
        const lu = smoothRange(21.0, 26.0, tSec);
        const open = smoothstep(lu * 2.2);
        const settle = lerp(1.0, 0.56, smoothRange(23.8, 26.0, tSec));
        const lpBloom = lerp(280, 4800, Math.pow(open, 0.82)) * settle + holdWarm;
        p.wind.set(0, 0.35);
        p.low1.set(0.13 * open * settle, 0.4).cut(220, 0.4);
        p.low2.set(0.22 * open * settle, 0.35).cut(420 + 240 * open, 0.4);
        p.warm3.set(0.14 * open * settle * holdBoost, 0.4).cut(lpBloom * 0.65, 0.4);
        p.warm4.set(0.16 * open * settle * holdBoost, 0.4).cut(lpBloom * 0.78, 0.4);
        p.str6.set(0.17 * open * settle * holdBoost, 0.35).cut(lpBloom, 0.4);
        p.str8.set(0.14 * open * settle * holdBoost, 0.35).cut(lpBloom, 0.4);
        p.choir6.set(0.12 * open * settle * holdBoost, 0.45).cut(lpBloom, 0.45);
        p.choir10.set(0.095 * open * settle * holdBoost, 0.45).cut(lpBloom, 0.45);
        p.glass12.set(0.058 * open * settle, 0.4).cut(lpBloom, 0.4);
      }
    }

    // Narrative & Physical Foley Cues
    this.fireOnce('act1Silk', tSec >= 0.08, () => {
      this.playHit('silk', {g: 0.65, rate: 0.92, pan: -0.15, bus: 'mid'});
      this.playHit('whoosh', {g: 0.32, rate: 0.85, bus: 'wet'});
    });
    this.fireOnce('act1Brush', tSec >= 0.55, () =>
      this.playHit('silk', {g: 0.58, rate: 0.82, pan: 0.18, bus: 'dry'}),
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
      this.playHit('whoosh', {g: 0.50, rate: 0.88, bus: 'wet'});
      this.playHit('wave', {g: 0.46, rate: 1.0, bus: 'wet'});
    });
    this.fireOnce('act2Pluck', tSec >= 6.55, () =>
      this.playNote('pluck', H(8), {g: 0.42, pan: -0.28, bus: 'wet'}),
    );
    this.fireOnce('act2RiverWave', tSec >= 8.6, () =>
      this.playHit('wave', {g: 0.36, rate: 1.08, pan: 0.2, bus: 'wet'}),
    );
    this.fireOnce('act2RainDrop1', tSec >= 8.95, () =>
      this.playHit('drip', {g: 0.32, pan: -0.4, bus: 'wet'}),
    );
    this.fireOnce('act2QuestionGlass', tSec >= 9.55, () =>
      this.playNote('glass', H(12), {g: 0.28, pan: 0.32, bus: 'wet'}),
    );
    this.fireOnce('act2RainDrop2', tSec >= 10.15, () =>
      this.playHit('drip', {g: 0.28, pan: 0.38, bus: 'wet'}),
    );

    this.fireOnce('act3SwordCleave', tSec >= 12.2, () => {
      this.playHit('slam', {g: 0.84, bus: 'mid'});
      this.playHit('boom', {g: 0.72, bus: 'mid'});
      this.playHit('whoosh', {g: 0.58, rate: 1.12, bus: 'wet'});
      this.playHit('silk', {g: 0.44, bus: 'dry'});
    });

    for (const hero of HERO_TIMINGS) {
      this.fireOnce(`hero-${hero.id}`, tSec >= hero.at, () => {
        this.playHit('thud', {g: 0.46, rate: 0.92, pan: hero.pan * 0.65, bus: 'mid'});
        this.playNote('marimba', hero.octFreq, {g: 0.34, pan: hero.pan, bus: 'mid'});
        this.playHit(hero.foley, {g: 0.40, pan: hero.pan, bus: hero.foley === 'boom' ? 'mid' : 'wet'});
      });
    }

    this.fireOnce('act4Hush', tSec >= 18.8, () => {
      this.playHit('sub', {g: 0.26, rate: 0.9, bus: 'mid'});
      this.playHit('silk', {g: 0.42, rate: 0.78, bus: 'dry'});
    });
    this.fireOnce('act4Riser', tSec >= 19.95, () =>
      this.playHit('riser', {g: 0.46, bus: 'wet'}),
    );

    this.fireOnce('act5Dawn', tSec >= 21.0, () => {
      this.playHit('shimmer', {g: 0.72, bus: 'wet'});
      this.playHit('whoosh', {g: 0.38, bus: 'wet'});
    });
    this.fireOnce('act5SealStamp', tSec >= 21.65, () => {
      this.playHit('boom', {g: 0.76, bus: 'mid'});
      this.playHit('thud', {g: 0.66, bus: 'mid'});
      this.playHit('bell', {g: 0.68, rate: 0.5, bus: 'wet'});
    });
    this.fireOnce('act5AfterShimmer', tSec >= 21.74, () =>
      this.playHit('shimmer', {g: 0.44, bus: 'wet'}),
    );
  }

  resumeIfNeeded(): void {
    const ctx = this.ctx;
    if (ctx && ctx.state === 'suspended' && !this.disposed) {
      void ctx.resume().catch(() => {});
    }
  }

  /** Ceremonial ink-and-drum strike when clicking "启卷 · 踏入山河" on the opening gate. */
  playEnterCeremony(): void {
    this.resumeIfNeeded();
    const ctx = this.ctx;
    if (!ctx || this.disposed || this.baseGain <= 0.001) return;
    const trigger = () => {
      if (!this.ctx || this.disposed) return;
      this.playHit('slam', {g: 0.44, rate: 0.82, bus: 'mid'});
      this.playHit('whoosh', {g: 0.34, rate: 0.9, bus: 'wet'});
      this.playNote('pluck', H(2), {g: 0.28, pan: 0, bus: 'wet'});
    };
    if (ctx.state === 'running') {
      trigger();
    } else {
      void ctx.resume().then(() => trigger()).catch(() => {});
    }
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
      gainNode.gain.value = clamp(g, 0, 1.4);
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
    } catch {}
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
    this.hallAttached = false;
    if (ctx && ctx.state !== 'closed') {
      void ctx.close().catch(() => {});
    }
  }
}
