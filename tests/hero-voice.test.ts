import fs from 'node:fs';
import path from 'node:path';
import {describe, expect, it} from 'vitest';
import {
  CHARACTER_VOICE_SLUG,
  HERO_VOICE_ASSET_PATHS,
  HERO_VOICE_PROFILES,
  HeroVoiceManager,
  type VoiceAudioBridge,
} from '../src/audio/HeroVoice';
import type {CharacterId} from '../src/domain/characters';

const ALL_IDS: readonly CharacterId[] = ['amo', 'touye', 'laohuan', 'erxiang', 'azao', 'xiemu'];

function makeMockBridge(volume = 0.72) {
  let silenceCb: (() => void) | undefined;
  let duckCalls = 0;
  let muted = false;
  const fakeContext = {
    state: 'running' as AudioContextState,
    currentTime: 0,
    resume: () => Promise.resolve(),
  } as unknown as AudioContext;
  const fakeBus = {} as GainNode;

  const bridge: VoiceAudioBridge = {
    getVoiceOutput: () => (muted || volume <= 0 ? null : {context: fakeContext, bus: fakeBus, volume}),
    duckForVoice: () => {
      duckCalls++;
    },
    onVoiceSilence: listener => {
      silenceCb = listener;
      return () => {
        if (silenceCb === listener) silenceCb = undefined;
      };
    },
  };

  return {
    bridge,
    getDuckCalls: () => duckCalls,
    setMuted: (v: boolean) => {
      muted = v;
      if (v) silenceCb?.();
    },
  };
}

describe('HeroVoice neural asset inventory & playback manager', () => {
  it('bundles all 36 Tang-Song hero neural MP3 voice files under public/assets/audio/voice', () => {
    expect(HERO_VOICE_ASSET_PATHS).toHaveLength(36);
    for (const relPath of HERO_VOICE_ASSET_PATHS) {
      const fullPath = path.join(process.cwd(), 'public', relPath);
      expect(fs.existsSync(fullPath), `${relPath} must exist`).toBe(true);
      expect(fs.statSync(fullPath).size, `${relPath} must be valid MP3 > 10 KB`).toBeGreaterThan(10_000);
    }

    for (const id of ALL_IDS) {
      const p = HERO_VOICE_PROFILES[id];
      expect(p.slug).toBe(CHARACTER_VOICE_SLUG[id]);
      expect(p.select).toHaveLength(2);
      expect(p.ult).toHaveLength(2);
      expect(p.kill).toHaveLength(2);
    }
  });

  it('alternates hero voice lines, honors cooldown vs forceLock, and obeys mute/silence cleanly', () => {
    const mock = makeMockBridge(0.75);
    const mgr = new HeroVoiceManager(mock.bridge);

    expect(mgr.speak('amo', 'select', {forceLock: true})).toBe(true);
    const s1 = mgr.getDebugSnapshot();
    expect(s1.lastHeroId).toBe('amo');
    expect(s1.lastContext).toBe('select');
    expect(s1.lastLine).toBe(HERO_VOICE_PROFILES.amo.select[0]);
    expect(s1.lastClipUrl).toContain('assets/audio/voice/sushi-select-0.mp3');
    expect(s1.spokenCount).toBe(1);

    // Same hero rapid repeat is cooldown-suppressed; switching hero with forceLock succeeds immediately
    expect(mgr.speak('amo', 'select')).toBe(false);
    expect(mgr.getDebugSnapshot().cooldownSkippedCount).toBe(1);

    expect(mgr.speak('touye', 'select', {forceLock: true})).toBe(true);
    expect(mgr.getDebugSnapshot().lastHeroId).toBe('touye');
    expect(mgr.getDebugSnapshot().lastClipUrl).toContain('assets/audio/voice/qinqiong-select-0.mp3');

    // ult lock-in with forceLock bypasses battle cooldown and triggers clip 0 then clip 1
    expect(mgr.speak('touye', 'ult', {forceLock: true})).toBe(true);
    expect(mgr.getDebugSnapshot().lastClipUrl).toContain('assets/audio/voice/qinqiong-ult-0.mp3');
    // Without forceLock, battle cooldown suppresses immediate re-trigger
    expect(mgr.speak('touye', 'ult')).toBe(false);
    expect(mgr.speak('touye', 'ult', {forceLock: true})).toBe(true);
    expect(mgr.getDebugSnapshot().lastClipUrl).toContain('assets/audio/voice/qinqiong-ult-1.mp3');

    // Silence listener / mute suppresses playback cleanly
    mock.setMuted(true);
    expect(mgr.speak('erxiang', 'select', {forceLock: true})).toBe(false);

    mock.setMuted(false);
    mgr.stop();
  });

  it('AudioEngine voice bridge connects cleanly without throwing', async () => {
    const {AudioEngine} = await import('../src/audio/AudioEngine');
    const engine = new AudioEngine();
    let silenced = 0;
    const off = engine.onVoiceSilence(() => {
      silenced++;
    });
    engine.muted = true;
    expect(silenced).toBe(1);
    expect(engine.getVoiceOutput()).toBeNull();
    engine.muted = false;
    engine.setPrologueIsolated(true);
    expect(silenced).toBe(2);
    expect(engine.getVoiceOutput()).toBeNull();
    engine.setPrologueIsolated(false);
    off();
  });
});
