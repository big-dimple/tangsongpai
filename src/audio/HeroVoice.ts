import type {CharacterId} from '../domain/characters';
import {HERO_CAST} from '../game/HeroIdentity';
import {AudioEngine} from './AudioEngine';
import './HeroVoice.css';

export type HeroVoiceContext = 'select' | 'ult' | 'kill';
export type VoicePlaybackMode = 'webaudio' | 'html-audio' | 'speech-fallback';

export interface HeroVoiceProfile {
  slug: 'sushi' | 'qinqiong' | 'xinqiji' | 'liue' | 'wencheng' | 'huarui';
  accent: string;
  gender: 'male' | 'female';
  pitch: number;
  rate: number;
  select: readonly [string, string];
  ult: readonly [string, string];
  kill: readonly [string, string];
}

export const CHARACTER_VOICE_SLUG: Record<CharacterId, HeroVoiceProfile['slug']> = {
  amo: 'sushi',
  touye: 'qinqiong',
  laohuan: 'xinqiji',
  erxiang: 'liue',
  azao: 'wencheng',
  xiemu: 'huarui',
};

export const HERO_VOICE_PROFILES: Record<CharacterId, HeroVoiceProfile> = {
  touye: {
    slug: 'qinqiong',
    accent: '#e88948',
    gender: 'male',
    pitch: 0.82,
    rate: 0.96,
    select: ['跃马冲阵，我先上！', '双锏在手，谁敢挡我前锋！'],
    ult: ['破阵坠岳，喝啊！', '看我玄甲镇岳，踏平敌阵！'],
    kill: ['雕虫小技，何足挂齿！', '军阵之前，岂容放肆！'],
  },
  laohuan: {
    slug: 'xinqiji',
    accent: '#ea6246',
    gender: 'male',
    pitch: 0.96,
    rate: 1.08,
    select: ['壮岁旌旗拥万夫，单骑破营！', '醉里挑灯看剑，今晚借尔首级！'],
    ult: ['五十骑破营，直取敌首！', '金戈铁马，气吞万里如虎！'],
    kill: ['了却君王天下事！', '单刀既出，片甲不留！'],
  },
  amo: {
    slug: 'sushi',
    accent: '#6ed2b8',
    gender: 'male',
    pitch: 0.92,
    rate: 0.94,
    select: ['余音袅袅，不绝如缕。', '一蓑烟雨任平生，且看此局！'],
    ult: ['大江东去，赤壁惊涛！', '乱石穿空，惊涛拍岸！'],
    kill: ['谈笑间，樯橹灰飞烟灭！', '承让，风雅之中已分胜负。'],
  },
  azao: {
    slug: 'wencheng',
    accent: '#66cbb6',
    gender: 'female',
    pitch: 1.08,
    rate: 0.98,
    select: ['远赴吐蕃，结两地之好。', '锦弦张满，愿护山河无恙。'],
    ult: ['天音流雨，星矢漫天！', '轻袖腾云，凤矢破长空！'],
    kill: ['一矢定风波，勿怪失礼。', '盛唐羽箭，岂有虚发？'],
  },
  xiemu: {
    slug: 'huarui',
    accent: '#e66858',
    gender: 'female',
    pitch: 1.02,
    rate: 1.06,
    select: ['赏赐已备，这一手尽兴！', '执剑凌风，莫小瞧巾帼剑意！'],
    ult: ['惊鸿剑舞，落红满阶！', '御剑凌空，谁堪一战！'],
    kill: ['花影掠过，胜负已分！', '此剑尽兴，下一个！'],
  },
  erxiang: {
    slug: 'liue',
    accent: '#f0c464',
    gender: 'female',
    pitch: 0.88,
    rate: 0.92,
    select: ['帘后听政，这一局由我定！', '江山棋局，尽在凤印之中。'],
    ult: ['大宋气象，众卿退避！', '御印镇局，万物皆定！'],
    kill: ['逆势妄动，自取其咎。', '大局已定，尔等退下。'],
  },
};

const CHARACTER_IDS: readonly CharacterId[] = ['amo', 'touye', 'laohuan', 'erxiang', 'azao', 'xiemu'];
const VOICE_CONTEXTS: readonly HeroVoiceContext[] = ['select', 'ult', 'kill'];

export const HERO_VOICE_ASSET_PATHS: readonly string[] = CHARACTER_IDS.flatMap(id => {
  const slug = CHARACTER_VOICE_SLUG[id];
  return VOICE_CONTEXTS.flatMap(ctx => [0, 1].map(idx => `assets/audio/voice/${slug}-${ctx}-${idx}.mp3`));
});

export interface SpeakHeroVoiceOpts {
  host?: HTMLElement | null;
  delayMs?: number;
  forceLock?: boolean;
}

export interface HeroVoiceDebugSnapshot {
  lastHeroId: CharacterId | null;
  lastContext: HeroVoiceContext | null;
  lastLine: string | null;
  lastPitch: number | null;
  lastRate: number | null;
  lastVoiceName: string | null;
  playbackMode: VoicePlaybackMode | null;
  lastClipUrl: string | null;
  loadedClipsCount: number;
  playedAudioCount: number;
  spokenCount: number;
  cooldownSkippedCount: number;
}

export interface VoiceAudioBridge {
  getVoiceOutput(): {context: AudioContext; bus: GainNode; volume: number} | null;
  duckForVoice(durationSec: number): void;
  onVoiceSilence?(listener: () => void): () => void;
}

const MALE_VOICE_RE = /Yunxi|Yunjian|Yunyang|Yunze|Kangkang|Sinji|Male|男/i;
const FEMALE_VOICE_RE = /Xiaoxiao|Xiaoyi|Xiaoxuan|Huihui|Yaoyao|Tingting|Meijia|Lili|Female|女/i;
const ZH_CN_RE = /^zh[-_]cn/i;
const ZH_ANY_RE = /^zh([-_]|$)/i;

function voiceClipUrl(slug: HeroVoiceProfile['slug'], context: HeroVoiceContext, variantIdx: number): string {
  const base = (import.meta as {env?: {BASE_URL?: string}}).env?.BASE_URL ?? '/';
  const normalized = base.endsWith('/') ? base : `${base}/`;
  return `${normalized}assets/audio/voice/${slug}-${context}-${variantIdx}.mp3`;
}

/** 本地 speechSynthesis 兜底时优先选择本机 localService 中文音源，避免中国大陆网络下选中云端语音而静默。 */
function pickChineseVoice(
  voices: readonly SpeechSynthesisVoice[],
  gender: 'male' | 'female',
): SpeechSynthesisVoice | null {
  const zhVoices = voices.filter(v => ZH_ANY_RE.test(v.lang || ''));
  if (zhVoices.length === 0) return null;
  const cnVoices = zhVoices.filter(v => ZH_CN_RE.test(v.lang || ''));
  const basePool = cnVoices.length > 0 ? cnVoices : zhVoices;
  const localPool = basePool.filter(v => v.localService !== false);
  const pool = localPool.length > 0 ? localPool : basePool;
  const genderRe = gender === 'male' ? MALE_VOICE_RE : FEMALE_VOICE_RE;
  return pool.find(v => genderRe.test(v.name || '')) ?? pool[0] ?? null;
}

function createVoiceWaveIcon(): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 18 18');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('tsp-voice-caption__ico');
  const bars = [
    {x: 2.5, y: 6.5, h: 5},
    {x: 6.5, y: 3.5, h: 11},
    {x: 10.5, y: 5, h: 8},
    {x: 14.5, y: 7, h: 4},
  ];
  for (const b of bars) {
    const rect = document.createElementNS(ns, 'rect');
    rect.setAttribute('x', String(b.x));
    rect.setAttribute('y', String(b.y));
    rect.setAttribute('width', '2');
    rect.setAttribute('height', String(b.h));
    rect.setAttribute('rx', '1');
    rect.setAttribute('fill', 'currentColor');
    svg.appendChild(rect);
  }
  return svg;
}

export class HeroVoiceManager {
  private readonly bridge: VoiceAudioBridge;
  private voices: SpeechSynthesisVoice[] = [];
  private bufferCache = new Map<string, AudioBuffer>();
  private inflightLoads = new Map<string, Promise<AudioBuffer | null>>();
  private cachedContext: AudioContext | null = null;
  private activeSource: AudioBufferSourceNode | null = null;
  private activeGain: GainNode | null = null;
  private activeHtmlAudio: HTMLAudioElement | null = null;
  private playSerial = 0;

  private heroSpeechActive = false;
  private pendingTimer = 0;
  private fallbackTimer = 0;
  private captionTimer = 0;
  private activeCaption: HTMLElement | null = null;
  private lineIndices = new Map<string, number>();

  private lastSelectAt = -Infinity;
  private lastSelectHeroId: CharacterId | null = null;
  private lastBattleAt = -Infinity;
  private lastContextAt: Record<HeroVoiceContext, number> = {
    select: -Infinity,
    ult: -Infinity,
    kill: -Infinity,
  };

  private debugState: Omit<HeroVoiceDebugSnapshot, 'loadedClipsCount'> = {
    lastHeroId: null,
    lastContext: null,
    lastLine: null,
    lastPitch: null,
    lastRate: null,
    lastVoiceName: null,
    playbackMode: null,
    lastClipUrl: null,
    playedAudioCount: 0,
    spokenCount: 0,
    cooldownSkippedCount: 0,
  };

  constructor(bridge: VoiceAudioBridge = AudioEngine.shared) {
    this.bridge = bridge;
    bridge.onVoiceSilence?.(() => this.stop());
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis) {
      this.refreshVoices();
      try {
        window.speechSynthesis.addEventListener?.('voiceschanged', this.refreshVoices);
      } catch {
        // ignore
      }
    }
  }

  private refreshVoices = (): void => {
    try {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        this.voices = window.speechSynthesis.getVoices() ?? [];
      }
    } catch {
      this.voices = [];
    }
  };

  private stopActiveAudio(): void {
    if (this.activeSource) {
      try {
        this.activeSource.onended = null;
        this.activeSource.stop();
        this.activeSource.disconnect();
      } catch {
        // ignore
      }
      this.activeSource = null;
    }
    if (this.activeGain) {
      try {
        this.activeGain.disconnect();
      } catch {
        // ignore
      }
      this.activeGain = null;
    }
    if (this.activeHtmlAudio) {
      try {
        this.activeHtmlAudio.pause();
        this.activeHtmlAudio.src = '';
      } catch {
        // ignore
      }
      this.activeHtmlAudio = null;
    }
  }

  private clearPendingSpeech(): void {
    this.playSerial += 1;
    if (this.pendingTimer && typeof window !== 'undefined') {
      window.clearTimeout(this.pendingTimer);
      this.pendingTimer = 0;
    }
    if (this.fallbackTimer && typeof window !== 'undefined') {
      window.clearTimeout(this.fallbackTimer);
      this.fallbackTimer = 0;
    }
    this.stopActiveAudio();
    if (this.heroSpeechActive) {
      this.heroSpeechActive = false;
      try {
        if (typeof window !== 'undefined' && window.speechSynthesis) {
          window.speechSynthesis.cancel();
        }
      } catch {
        // ignore
      }
    }
  }

  private clearCaption(): void {
    if (this.captionTimer && typeof window !== 'undefined') {
      window.clearTimeout(this.captionTimer);
      this.captionTimer = 0;
    }
    if (this.activeCaption) {
      this.activeCaption.remove();
      this.activeCaption = null;
    }
  }

  stop(): void {
    this.clearPendingSpeech();
    this.clearCaption();
  }

  private syncContextCache(ctx: AudioContext): void {
    if (this.cachedContext !== ctx) {
      this.cachedContext = ctx;
      this.bufferCache.clear();
      this.inflightLoads.clear();
    }
  }

  private loadClipBuffer(url: string, ctx: AudioContext): Promise<AudioBuffer | null> {
    this.syncContextCache(ctx);
    const cached = this.bufferCache.get(url);
    if (cached) return Promise.resolve(cached);

    const pending = this.inflightLoads.get(url);
    if (pending) return pending;

    if (typeof fetch !== 'function') return Promise.resolve(null);

    const promise = fetch(url)
      .then(res => (res.ok ? res.arrayBuffer() : null))
      .then(buf => (buf && ctx.state !== 'closed' ? ctx.decodeAudioData(buf) : null))
      .then(decoded => {
        this.inflightLoads.delete(url);
        if (decoded && this.cachedContext === ctx) {
          this.bufferCache.set(url, decoded);
        }
        return decoded;
      })
      .catch(() => {
        this.inflightLoads.delete(url);
        return null;
      });

    this.inflightLoads.set(url, promise);
    return promise;
  }

  preloadHero(characterId: CharacterId): void {
    const out = this.bridge.getVoiceOutput();
    const profile = HERO_VOICE_PROFILES[characterId];
    if (!out || !profile) return;
    for (const ctxKey of VOICE_CONTEXTS) {
      for (let i = 0; i < profile[ctxKey].length; i++) {
        void this.loadClipBuffer(voiceClipUrl(profile.slug, ctxKey, i), out.context);
      }
    }
  }

  private speakFallbackTts(
    line: string,
    gender: 'male' | 'female',
    pitch: number,
    rate: number,
    volume: number,
  ): void {
    if (typeof window === 'undefined') return;
    const synth = window.speechSynthesis;
    const Utterance = window.SpeechSynthesisUtterance;
    if (!synth || !Utterance) return;

    if (this.voices.length === 0) this.refreshVoices();
    const chosenVoice = pickChineseVoice(this.voices, gender);
    this.debugState.lastVoiceName = chosenVoice?.name ?? null;
    this.debugState.playbackMode = 'speech-fallback';

    const dispatch = () => {
      this.fallbackTimer = 0;
      if (typeof document !== 'undefined' && document.hidden) return;
      try {
        synth.resume?.();
        const utt = new Utterance(line);
        utt.lang = chosenVoice?.lang || 'zh-CN';
        if (chosenVoice) utt.voice = chosenVoice;
        utt.pitch = pitch;
        utt.rate = rate;
        utt.volume = Math.max(0, Math.min(1, volume));
        utt.onend = () => {
          this.heroSpeechActive = false;
        };
        utt.onerror = () => {
          this.heroSpeechActive = false;
        };
        this.heroSpeechActive = true;
        synth.speak(utt);
      } catch {
        this.heroSpeechActive = false;
      }
    };

    // 避开 Chromium cancel() + speak() 同帧吞音 bug
    this.fallbackTimer = window.setTimeout(dispatch, 24);
  }

  private async playClip(
    clipUrl: string,
    fallbackLine: string,
    profile: HeroVoiceProfile,
    serial: number,
  ): Promise<void> {
    this.debugState.lastClipUrl = clipUrl;
    const out = this.bridge.getVoiceOutput();
    if (!out) return;

    const ctx = out.context;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Ignore resume denial cleanly
      }
    }

    const buffer = await this.loadClipBuffer(clipUrl, ctx);
    if (serial !== this.playSerial || (typeof document !== 'undefined' && document.hidden)) return;

    const liveOut = this.bridge.getVoiceOutput();
    if (!liveOut) return;

    if (buffer && liveOut.context.state === 'running') {
      try {
        this.stopActiveAudio();
        const src = liveOut.context.createBufferSource();
        src.buffer = buffer;

        const gain = liveOut.context.createGain();
        gain.gain.value = Math.min(1.15, Math.max(0.05, liveOut.volume * 1.1));

        src.connect(gain);
        gain.connect(liveOut.bus);

        this.bridge.duckForVoice(buffer.duration);
        src.onended = () => {
          if (this.activeSource === src) this.activeSource = null;
          if (this.activeGain === gain) {
            try {
              gain.disconnect();
            } catch {
              // ignore
            }
            this.activeGain = null;
          }
        };
        this.activeSource = src;
        this.activeGain = gain;
        src.start(liveOut.context.currentTime + 0.005);

        this.debugState.playbackMode = 'webaudio';
        this.debugState.lastVoiceName = 'neural-mp3';
        this.debugState.playedAudioCount += 1;
        return;
      } catch {
        // Fall through to HTMLAudio / speechSynthesis
      }
    }

    if (typeof window !== 'undefined' && typeof Audio !== 'undefined') {
      try {
        this.stopActiveAudio();
        const audioEl = new Audio(clipUrl);
        audioEl.volume = Math.max(0, Math.min(1, liveOut.volume));
        this.activeHtmlAudio = audioEl;
        this.debugState.playbackMode = 'html-audio';
        this.debugState.lastVoiceName = 'neural-mp3';
        this.debugState.playedAudioCount += 1;
        await audioEl.play();
        return;
      } catch {
        if (this.activeHtmlAudio) {
          this.activeHtmlAudio = null;
        }
      }
    }

    if (serial === this.playSerial) {
      this.speakFallbackTts(fallbackLine, profile.gender, profile.pitch, profile.rate, liveOut.volume);
    }
  }

  private showCaption(host: HTMLElement | null | undefined, characterId: CharacterId, profile: HeroVoiceProfile, line: string): void {
    const targetHost = host ?? (typeof document !== 'undefined' ? document.body : null);
    if (!targetHost || !targetHost.isConnected || typeof document === 'undefined') return;
    this.clearCaption();

    const pill = document.createElement('div');
    pill.className = 'tsp-voice-caption';
    pill.style.setProperty('--tsp-voice-color', profile.accent);
    pill.setAttribute('role', 'status');
    pill.setAttribute('aria-live', 'off');

    const name = document.createElement('span');
    name.className = 'tsp-voice-caption__hero';
    name.textContent = HERO_CAST[characterId].name;

    const text = document.createElement('span');
    text.className = 'tsp-voice-caption__line';
    text.textContent = `「${line}」`;

    pill.append(createVoiceWaveIcon(), name, text);
    targetHost.appendChild(pill);
    this.activeCaption = pill;

    this.captionTimer = window.setTimeout(() => {
      if (this.activeCaption === pill) {
        pill.remove();
        this.activeCaption = null;
      }
      this.captionTimer = 0;
    }, 2800);
  }

  speak(characterId: CharacterId, context: HeroVoiceContext, opts: SpeakHeroVoiceOpts = {}): boolean {
    const profile = HERO_VOICE_PROFILES[characterId];
    if (!profile) return false;
    if (typeof document !== 'undefined' && document.hidden) return false;

    const out = this.bridge.getVoiceOutput();
    if (!out || out.volume <= 0.01) return false;

    const now = performance.now();
    if (context === 'select') {
      const sameHero = this.lastSelectHeroId === characterId;
      const minGap = sameHero ? 1100 : opts.forceLock ? 0 : 260;
      if (now - this.lastSelectAt < minGap) {
        this.debugState.cooldownSkippedCount += 1;
        return false;
      }
    } else if (!opts.forceLock) {
      const ctxCd = context === 'ult' ? 8000 : 6000;
      if (now - this.lastContextAt[context] < ctxCd || now - this.lastBattleAt < 3200) {
        this.debugState.cooldownSkippedCount += 1;
        return false;
      }
    }

    const lines = profile[context];
    const key = `${characterId}:${context}`;
    const idx = this.lineIndices.get(key) ?? 0;
    const variantIdx = idx % lines.length;
    const line = lines[variantIdx];
    this.lineIndices.set(key, idx + 1);

    if (context === 'select') {
      this.lastSelectAt = now;
      this.lastSelectHeroId = characterId;
    } else {
      this.lastContextAt[context] = now;
      this.lastBattleAt = now;
    }

    this.clearPendingSpeech();
    const serial = this.playSerial;
    const clipUrl = voiceClipUrl(profile.slug, context, variantIdx);

    const fire = () => {
      this.pendingTimer = 0;
      if (serial !== this.playSerial) return;
      if (typeof document !== 'undefined' && document.hidden) return;

      this.debugState.lastHeroId = characterId;
      this.debugState.lastContext = context;
      this.debugState.lastLine = line;
      this.debugState.lastPitch = profile.pitch;
      this.debugState.lastRate = profile.rate;
      this.debugState.spokenCount += 1;

      this.showCaption(opts.host, characterId, profile, line);
      void this.playClip(clipUrl, line, profile, serial);
    };

    const delay = opts.delayMs ?? 0;
    if (delay > 15 && typeof window !== 'undefined') {
      this.pendingTimer = window.setTimeout(fire, delay);
    } else {
      fire();
    }
    return true;
  }

  getDebugSnapshot(): HeroVoiceDebugSnapshot {
    return {
      ...this.debugState,
      loadedClipsCount: this.bufferCache.size,
    };
  }
}

export const heroVoice = new HeroVoiceManager();

if (typeof window !== 'undefined') {
  Object.defineProperty(window, '__tspVoiceDebug', {
    configurable: true,
    enumerable: false,
    get: () => heroVoice.getDebugSnapshot(),
  });
}
