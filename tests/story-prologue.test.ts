import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {
  ChamberlinSVF,
  PrologueAudio,
  buildPluckSample,
  synthesizePadLoopSync,
  xorshift32,
} from '../src/audio/PrologueAudio';
import {
  MAX_PROLOGUE_FRAME_DT_SEC,
  PROLOGUE_HERO_ROSTER,
  STORY_PROLOGUE_ACTS,
  STORY_PROLOGUE_DURATION_SEC,
  clampPrologueStepDt,
  evaluateStoryPrologueFrame,
  hasSeenPrologueInSession,
  markPrologueSeenInSession,
  resetPrologueSessionForTests,
  shouldAutoPlayStoryPrologue,
} from '../src/game/StoryPrologue';

describe('StoryPrologue 26-second narrative structure and timeline evaluator', () => {
  it('covers 26.0 seconds cleanly across 5 continuous acts with authentic Tang-Song heroes', () => {
    expect(STORY_PROLOGUE_DURATION_SEC).toBe(26.0);
    expect(STORY_PROLOGUE_ACTS).toHaveLength(5);
    expect(STORY_PROLOGUE_ACTS[0].start).toBe(0);
    expect(STORY_PROLOGUE_ACTS.at(-1)!.end).toBe(26.0);
    for (let i = 1; i < STORY_PROLOGUE_ACTS.length; i++) {
      expect(STORY_PROLOGUE_ACTS[i].start).toBe(STORY_PROLOGUE_ACTS[i - 1].end);
    }
    expect(PROLOGUE_HERO_ROSTER.map(h => h.name)).toEqual([
      '秦琼',
      '文成公主',
      '花蕊夫人',
      '刘娥',
      '苏轼',
      '辛弃疾',
    ]);
  });

  it('transitions adaptive ink mode, hero lighting, zero-copy silence act, and vermilion seal cleanly', () => {
    // Act I early Xuan paper uses dark ink on warm paper
    const f1 = evaluateStoryPrologueFrame(1.0);
    expect(f1.act.id).toBe('paper');
    expect(f1.inkMode).toBe('dark');
    expect(f1.slotAState).toBe('shown');
    expect(f1.slotBState).toBe('hidden');
    expect(f1.showSkip).toBe(true);

    // Once ink mode flips BEFORE center ink bloom (2.05s), typography is luminous ivory
    expect(evaluateStoryPrologueFrame(2.0).inkMode).toBe('dark');
    expect(evaluateStoryPrologueFrame(2.1).inkMode).toBe('light');
    const f1Late = evaluateStoryPrologueFrame(3.4);
    expect(f1Late.inkMode).toBe('light');
    expect(f1Late.slotBState).toBe('shown');

    // Act II landscape scrolls historical years 618 -> 1165 with STRICT historical year-label accuracy
    const f2Start = evaluateStoryPrologueFrame(6.8);
    const f2End = evaluateStoryPrologueFrame(11.0);
    expect(f2Start.act.id).toBe('landscape');
    expect(f2Start.counterText).toMatch(/公元 \d{3,4}/);
    expect(f2End.counterText).not.toBe(f2Start.counterText);
    for (let t = 5.8; t <= 11.9; t += 0.1) {
      const f = evaluateStoryPrologueFrame(t);
      const match = f.counterText.match(/公元 (\d+) · (.+)/);
      expect(match, `Act II counter format at t=${t.toFixed(1)}`).not.toBeNull();
      const yr = Number(match![1]);
      const label = match![2];
      if (yr < 713) expect(label).toBe('长安 · 建唐');
      else if (yr < 907) expect(label).toBe('长安 · 盛唐');
      else if (yr < 960) expect(label).toBe('蜀川 · 五代');
      else if (yr < 1082) expect(label).toBe('汴梁 · 建宋');
      else if (yr < 1165) expect(label).toBe('黄州 · 赤壁');
      else expect(label).toBe('江南 · 挑灯');
    }

    // Act III illuminates all 6 Tang-Song heroes progressively
    expect(evaluateStoryPrologueFrame(13.1).litHeroCount).toBe(1);
    expect(evaluateStoryPrologueFrame(15.6).litHeroCount).toBe(4);
    expect(evaluateStoryPrologueFrame(17.8).litHeroCount).toBe(6);

    // Act IV breath silence has zero copy and hidden counter
    const f4 = evaluateStoryPrologueFrame(19.6);
    expect(f4.act.id).toBe('silence');
    expect(f4.act.slotA).toBeNull();
    expect(f4.act.slotB).toBeNull();
    expect(f4.showCounter).toBe(false);
    expect(f4.showEyebrow).toBe(false);

    // Act V stamps vermilion seal at 21.65s with generous climax hold and reaches progress 1 at 26s
    expect(evaluateStoryPrologueFrame(21.4).sealStamped).toBe(false);
    expect(evaluateStoryPrologueFrame(21.7).sealStamped).toBe(true);
    expect(evaluateStoryPrologueFrame(22.6).slotAState).toBe('shown');
    expect(evaluateStoryPrologueFrame(22.6).slotBState).toBe('shown');
    expect(evaluateStoryPrologueFrame(26.0).progress).toBe(1);
    expect(evaluateStoryPrologueFrame(-5).t).toBe(0);
    expect(evaluateStoryPrologueFrame(999).t).toBe(26.0);
  });

  it('auto-play gate honors session seen flag, URL overrides, reducedMotion, and E2E harness mode', () => {
    const map = new Map<string, string>();
    const storage = {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => {
        map.set(k, v);
      },
      removeItem: (k: string) => {
        map.delete(k);
      },
    };

    expect(hasSeenPrologueInSession(storage)).toBe(false);
    expect(shouldAutoPlayStoryPrologue(false, '', 'production', storage, false)).toBe(true);
    expect(shouldAutoPlayStoryPrologue(true, '', 'production', storage, false)).toBe(false);
    expect(shouldAutoPlayStoryPrologue(false, '', 'production', storage, true)).toBe(false);
    expect(shouldAutoPlayStoryPrologue(false, '?prologue=1', 'production', storage, true)).toBe(true);
    expect(shouldAutoPlayStoryPrologue(false, '?prologue=0', 'production', storage, false)).toBe(false);
    expect(shouldAutoPlayStoryPrologue(false, '?quick', 'production', storage, false)).toBe(false);
    expect(shouldAutoPlayStoryPrologue(false, '?harness=1', 'e2e', storage, false)).toBe(false);
    expect(shouldAutoPlayStoryPrologue(false, '?harness=1&prologue=1', 'e2e', storage, false)).toBe(true);

    markPrologueSeenInSession(storage);
    expect(hasSeenPrologueInSession(storage)).toBe(true);
    expect(shouldAutoPlayStoryPrologue(false, '', 'production', storage, false)).toBe(false);
    expect(shouldAutoPlayStoryPrologue(false, '?prologue=1', 'production', storage, false)).toBe(true);

    resetPrologueSessionForTests(storage);
    expect(hasSeenPrologueInSession(storage)).toBe(false);
  });

  it('clamps per-frame timeline advance so slow frames or screenshot stalls never teleport across Act I', () => {
    expect(MAX_PROLOGUE_FRAME_DT_SEC).toBeLessThanOrEqual(0.08);
    expect(clampPrologueStepDt(0.016)).toBeCloseTo(0.016, 6);
    expect(clampPrologueStepDt(0.05)).toBeCloseTo(0.05, 6);
    expect(clampPrologueStepDt(0.95)).toBe(MAX_PROLOGUE_FRAME_DT_SEC);
    expect(clampPrologueStepDt(5.0)).toBe(MAX_PROLOGUE_FRAME_DT_SEC);
    expect(clampPrologueStepDt(0)).toBe(0.001);
    expect(clampPrologueStepDt(-2)).toBe(0.001);
    expect(clampPrologueStepDt(Number.NaN)).toBeCloseTo(1 / 60, 6);
  });
});

describe('PrologueAudio DSP primitives and graceful degradation', () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('produces deterministic xorshift32 noise and stable Chamberlin SVF output', () => {
    const a = xorshift32(618);
    const b = xorshift32(618);
    const seqA = Array.from({length: 10}, () => a());
    const seqB = Array.from({length: 10}, () => b());
    expect(seqA).toEqual(seqB);
    expect(seqA.every(v => v >= 0 && v < 1)).toBe(true);

    const svf = new ChamberlinSVF(880, 1.2, 48000);
    let maxAbs = 0;
    for (let i = 0; i < 200; i++) {
      const y = svf.run(i === 0 ? 1 : 0);
      expect(Number.isFinite(y)).toBe(true);
      maxAbs = Math.max(maxAbs, Math.abs(y));
    }
    expect(maxAbs).toBeGreaterThan(0);
    expect(maxAbs).toBeLessThan(2);
  });

  it('stays cleanly silent and never throws when muted or without AudioContext', () => {
    const audio = new PrologueAudio();
    expect(() => audio.start(0)).not.toThrow();
    expect(() => audio.update(12.5, 0.5)).not.toThrow();
    expect(() => audio.playInteractivePluck(0.4)).not.toThrow();
    expect(() => audio.handoff(0.2)).not.toThrow();
    expect(() => audio.disposeImmediate()).not.toThrow();
  });

  it('AudioEngine.setPrologueIsolated toggles cleanly without mutating user mute/volume settings', async () => {
    const {AudioEngine} = await import('../src/audio/AudioEngine');
    const engine = new AudioEngine();
    engine.setVolume('music', 0.42);
    engine.setVolume('sfx', 0.65);
    expect(engine.getPrologueGain()).toBeCloseTo(0.65, 5);
    engine.setPrologueIsolated(true);
    expect(engine.muted).toBe(false);
    expect(engine.musicMuted).toBe(false);
    expect(engine.getVolume('music')).toBeCloseTo(0.42, 5);
    engine.setPrologueIsolated(false);
    engine.muted = true;
    expect(engine.getPrologueGain()).toBe(0);
  });

  it('synthesizes clean Radix-2 IFFT stereo PADsynth loops (<3% HF hiss) and warm pluck samples', () => {
    const inspectStats = (ch: Float32Array) => {
      let peak = 0;
      let sum = 0;
      let sumSq = 0;
      let nonFinite = 0;
      for (let i = 0; i < ch.length; i++) {
        const x = ch[i];
        if (!Number.isFinite(x)) nonFinite++;
        peak = Math.max(peak, Math.abs(x));
        sum += x;
        sumSq += x * x;
      }
      expect(nonFinite).toBe(0);
      return {
        peak,
        mean: sum / ch.length,
        rms: Math.sqrt(sumSq / ch.length),
      };
    };

    for (const padName of ['strings', 'choir', 'wind'] as const) {
      const {ch: [L, R], sr} = synthesizePadLoopSync(padName, {N: 1 << 15, sr: 24000});
      expect(sr).toBe(24000);
      expect(L.length).toBe(1 << 15);
      expect(R.length).toBe(1 << 15);
      const lStats = inspectStats(L);
      const rStats = inspectStats(R);
      expect(lStats.rms).toBeGreaterThan(0.04);
      expect(rStats.rms).toBeGreaterThan(0.04);
      expect(lStats.peak).toBeLessThanOrEqual(0.8);
      expect(Math.abs(lStats.mean)).toBeLessThan(0.005);

      let diffSum = 0;
      const hfSplit = new ChamberlinSVF(4000, 0.707, sr);
      let totalE = 0;
      let hfE = 0;
      for (let i = 0; i < L.length; i++) {
        diffSum += Math.abs(L[i] - R[i]);
        hfSplit.run(L[i]);
        totalE += L[i] * L[i];
        hfE += hfSplit.hp * hfSplit.hp;
      }
      expect(diffSum).toBeGreaterThan(50);
      // Zero static hiss guarantee: energy above 4 kHz must stay below 3% of total
      expect(hfE / Math.max(1e-9, totalE)).toBeLessThan(0.03);
    }

    const [pL, pR] = buildPluckSample(146.83);
    expect(pL.length).toBe(Math.ceil(2.8 * 48000));
    expect(pR.length).toBe(pL.length);
    const pStats = inspectStats(pL);
    expect(pStats.peak).toBeGreaterThan(0.15);
    expect(pStats.peak).toBeLessThanOrEqual(0.85);
    expect(Math.abs(pStats.mean)).toBeLessThan(0.01);

    const split = new ChamberlinSVF(1400, 0.707, 48000);
    let loEnergy = 0;
    let hiEnergy = 0;
    for (let i = 0; i < pL.length; i++) {
      split.run(pL[i]);
      loEnergy += split.lp * split.lp;
      hiEnergy += split.hp * split.hp;
    }
    expect(loEnergy).toBeGreaterThan(hiEnergy * 2);
  });

  it('orchestrates 10-voice PADsynth beds at 60fps with zero cancelAndHoldAtTime zipper spam & single Hall IR', () => {
    vi.useFakeTimers();
    const sources: Array<{loop: boolean; bufLen: number; started: number; stopped: boolean}> = [];
    const gainTargets: number[] = [];
    const filterTargets: number[] = [];
    const convolverBuffers: Array<{length: number; sampleRate: number}> = [];
    let compressorCreated = 0;
    let waveShaperCreated = 0;
    let cancelHoldCount = 0;
    let nowSec = 0;
    let closed = false;

    const makeParam = (sink: number[], initial = 0) => ({
      value: initial,
      setValueAtTime(v: number) {
        this.value = v;
        sink.push(v);
      },
      linearRampToValueAtTime(v: number) {
        this.value = v;
        sink.push(v);
      },
      setTargetAtTime(v: number) {
        this.value = v;
        sink.push(v);
      },
      cancelScheduledValues() {},
      cancelAndHoldAtTime() {
        cancelHoldCount++;
      },
    });

    class MockAudioContext {
      sampleRate = 48000;
      state: AudioContextState = 'running';
      destination = {};
      get currentTime() {
        return nowSec;
      }
      createBuffer(channels: number, length: number, sampleRate: number) {
        const data = Array.from({length: channels}, () => new Float32Array(length));
        return {
          numberOfChannels: channels,
          length,
          sampleRate,
          getChannelData: (c: number) => data[c],
        };
      }
      createBufferSource() {
        const rec = {loop: false, bufLen: 0, started: -1, stopped: false};
        return {
          buffer: null as {length: number} | null,
          playbackRate: makeParam([], 1),
          loop: false,
          onended: null as (() => void) | null,
          connect() {},
          disconnect() {},
          start(when = 0) {
            rec.loop = this.loop;
            rec.bufLen = this.buffer?.length ?? 0;
            rec.started = when;
            sources.push(rec);
          },
          stop() {
            rec.stopped = true;
          },
        };
      }
      createGain() {
        return {gain: makeParam(gainTargets, 1), connect() {}, disconnect() {}};
      }
      createBiquadFilter() {
        return {
          type: 'lowpass',
          frequency: makeParam(filterTargets, 350),
          Q: {value: 1},
          connect() {},
          disconnect() {},
        };
      }
      createDynamicsCompressor() {
        compressorCreated++;
        return {
          threshold: {value: 0},
          knee: {value: 0},
          ratio: {value: 0},
          attack: {value: 0},
          release: {value: 0},
          connect() {},
          disconnect() {},
        };
      }
      createWaveShaper() {
        waveShaperCreated++;
        return {curve: null as Float32Array | null, connect() {}, disconnect() {}};
      }
      createConvolver() {
        const node = {
          normalize: true,
          _buf: null as {length: number; sampleRate: number} | null,
          get buffer() {
            return this._buf;
          },
          set buffer(b: {length: number; sampleRate: number} | null) {
            this._buf = b;
            if (b) convolverBuffers.push(b);
          },
          connect() {},
          disconnect() {},
        };
        return node;
      }
      createStereoPanner() {
        return {pan: {value: 0}, connect() {}, disconnect() {}};
      }
      resume() {
        return Promise.resolve();
      }
      suspend() {
        return Promise.resolve();
      }
      close() {
        closed = true;
        this.state = 'closed';
        return Promise.resolve();
      }
    }

    vi.stubGlobal('window', {AudioContext: MockAudioContext});
    const audio = new PrologueAudio();
    audio.start(0.8);
    expect(compressorCreated).toBe(1);
    expect(waveShaperCreated).toBe(0);

    // Let time-sliced generator bank finish all PADsynth loops & single Hall IR
    vi.advanceTimersByTime(6000);

    // Simulate full 60 fps playback over 0..26s (~1560 frames)
    for (let i = 0; i <= 1560; i++) {
      nowSec = i / 60;
      audio.setPointer(0.25 + (nowSec / 26) * 0.5, 0.5);
      audio.update(nowSec, nowSec > 6 && nowSec < 8 ? 0.5 : 0);
    }

    // Zero cancelAndHoldAtTime calls prior to handoff()!
    expect(cancelHoldCount).toBe(0);
    // Throttled 80ms modulation + dedup keeps gainTargets far below naive 60Hz * 10 * 26s = 15,600
    expect(gainTargets.length).toBeLessThan(2400);
    // Single dark Hall IR convolver
    expect(convolverBuffers.length).toBe(1);
    expect(sources.filter(s => s.loop).length).toBeGreaterThanOrEqual(8);
    expect(sources.filter(s => !s.loop).length).toBeGreaterThanOrEqual(24);
    expect(filterTargets.some(f => f <= 130)).toBe(true);
    expect(gainTargets.filter(g => g === 0).length).toBeGreaterThanOrEqual(8);

    const beforeInteractive = sources.length;
    nowSec = 26.5;
    audio.playInteractivePluck(0.3);
    audio.playInteractivePluck(0.7);
    expect(sources.length).toBe(beforeInteractive + 2);
    nowSec = 26.68;
    audio.playInteractivePluck(0.7);
    expect(beforeInteractive + 4).toBe(sources.length);

    const beforeCeremony = sources.length;
    audio.resumeIfNeeded();
    audio.playEnterCeremony();
    expect(sources.length).toBeGreaterThanOrEqual(beforeCeremony + 3);

    audio.handoff(0.2);
    expect(cancelHoldCount).toBeGreaterThan(0);
    vi.advanceTimersByTime(300);
    expect(closed).toBe(true);
    expect(sources.filter(s => s.loop && !s.stopped).length).toBe(0);
    vi.useRealTimers();
  });
});
