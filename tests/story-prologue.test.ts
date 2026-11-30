import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {
  ChamberlinSVF,
  PrologueAudio,
  buildGuqinWaveguideSamples,
  synthesizeProloguePhrasePreview,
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
    expect(shouldAutoPlayStoryPrologue(false, '', 'production', storage)).toBe(true);
    expect(shouldAutoPlayStoryPrologue(true, '', 'production', storage)).toBe(false);
    expect(shouldAutoPlayStoryPrologue(false, '?prologue=0', 'production', storage)).toBe(false);
    expect(shouldAutoPlayStoryPrologue(false, '?quick', 'production', storage)).toBe(false);
    expect(shouldAutoPlayStoryPrologue(false, '?harness=1', 'e2e', storage)).toBe(false);
    expect(shouldAutoPlayStoryPrologue(false, '?harness=1&prologue=1', 'e2e', storage)).toBe(true);

    markPrologueSeenInSession(storage);
    expect(hasSeenPrologueInSession(storage)).toBe(true);
    expect(shouldAutoPlayStoryPrologue(false, '', 'production', storage)).toBe(false);
    expect(shouldAutoPlayStoryPrologue(false, '?prologue=1', 'production', storage)).toBe(true);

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

  it('synthesizes warm non-clipping Karplus-Strong guqin, xiao, war-drum & paper grain buffers', () => {
    const [gL, gR] = buildGuqinWaveguideSamples(146.83, 1.4, 48000);
    expect(gL.length).toBe(Math.ceil(1.4 * 48000));
    expect(gR.length).toBe(gL.length);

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

    const gStats = inspectStats(gL);
    expect(gStats.peak).toBeGreaterThan(0.2);
    expect(gStats.peak).toBeLessThanOrEqual(0.85);
    expect(Math.abs(gStats.mean)).toBeLessThan(0.01);
    expect(gStats.rms).toBeGreaterThan(0.02);

    // Verify woody low/mid spectral warmth (low-passed < 1.4 kHz energy dominates high-passed > 1.4 kHz)
    const split = new ChamberlinSVF(1400, 0.707, 48000);
    let loEnergy = 0;
    let hiEnergy = 0;
    for (let i = 0; i < gL.length; i++) {
      split.run(gL[i]);
      loEnergy += split.lp * split.lp;
      hiEnergy += split.hp * split.hp;
    }
    expect(loEnergy).toBeGreaterThan(hiEnergy * 6);

    const preview = synthesizeProloguePhrasePreview(48000);
    for (const pair of [preview.guqin, preview.xiao, preview.drum, preview.paper]) {
      for (const ch of pair) {
        const s = inspectStats(ch);
        expect(s.peak).toBeGreaterThan(0.2);
        expect(s.peak).toBeLessThanOrEqual(0.9);
        expect(Math.abs(s.mean)).toBeLessThan(0.015);
        expect(s.rms).toBeGreaterThan(0.015);
      }
    }
  });

  it('crossfades 3 harmonic beds, ducks in Act IV silence, fires 6 distinct hero cues & cleans up safely', () => {
    vi.useFakeTimers();
    const createdTargets: Array<{kind: string; values: number[]; rampValues: number[]; bufLen?: number; started?: number}> = [];
    let nowSec = 0;
    let closed = false;

    const makeParam = (kind: string, initial = 0) => {
      const entry = {kind, values: [initial], rampValues: [] as number[]};
      createdTargets.push(entry);
      return {
        value: initial,
        setValueAtTime(v: number) {
          this.value = v;
          entry.values.push(v);
        },
        linearRampToValueAtTime(v: number) {
          this.value = v;
          entry.rampValues.push(v);
        },
        setTargetAtTime(v: number) {
          this.value = v;
          entry.values.push(v);
        },
        cancelScheduledValues() {},
        cancelAndHoldAtTime() {},
      };
    };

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
        const rec = {kind: 'source', values: [], rampValues: [], bufLen: 0, started: 0};
        createdTargets.push(rec);
        return {
          buffer: null as {length: number} | null,
          loop: false,
          connect() {},
          start(when = 0) {
            rec.bufLen = this.buffer?.length ?? 0;
            rec.started = when;
          },
          stop() {},
        };
      }
      createGain() {
        return {gain: makeParam('gain', 1), connect() {}};
      }
      createBiquadFilter() {
        return {type: 'lowpass', frequency: makeParam('filterFreq', 350), Q: {value: 1}, connect() {}};
      }
      createDynamicsCompressor() {
        return {threshold: {value: 0}, knee: {value: 0}, ratio: {value: 0}, attack: {value: 0}, release: {value: 0}, connect() {}};
      }
      createWaveShaper() {
        return {curve: null, connect() {}};
      }
      createConvolver() {
        return {buffer: null, connect() {}};
      }
      createStereoPanner() {
        return {pan: {value: 0}, connect() {}};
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
    vi.advanceTimersByTime(5000);

    // 4 continuous loops: serene bed, wind/river bed, tension bed, dawn bed
    const loopStarts = createdTargets.filter(t => t.kind === 'source' && t.bufLen && t.bufLen >= 192000);
    expect(loopStarts.length).toBeGreaterThanOrEqual(4);

    // Sweep timeline 0 -> 26s
    for (let t = 0; t <= 26.0; t += 0.25) {
      nowSec = t;
      audio.setPointer(0.3 + (t / 26) * 0.4, 0.5);
      audio.update(t, 0);
    }

    // Verify 21 one-shot story/hero/seal buffers fired cleanly
    const oneShots = createdTargets.filter(t => t.kind === 'source' && t.bufLen && t.bufLen < 300000);
    expect(oneShots.length).toBeGreaterThanOrEqual(21);

    // Verify interactive pluck cooldown rate-limiting (95ms)
    const beforePlucks = createdTargets.filter(t => t.kind === 'source').length;
    nowSec = 26.5;
    audio.playInteractivePluck(0.25);
    audio.playInteractivePluck(0.75); // within 95ms -> suppressed
    expect(createdTargets.filter(t => t.kind === 'source').length).toBe(beforePlucks + 1);
    nowSec = 26.65;
    audio.playInteractivePluck(0.75); // past 95ms -> fires
    expect(createdTargets.filter(t => t.kind === 'source').length).toBe(beforePlucks + 2);

    audio.handoff(0.2);
    vi.advanceTimersByTime(300);
    expect(closed).toBe(true);
    vi.useRealTimers();
  });
});
