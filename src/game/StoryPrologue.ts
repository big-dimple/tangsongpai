import type Phaser from 'phaser';
import {AudioEngine} from '../audio/AudioEngine';
import {PrologueAudio} from '../audio/PrologueAudio';
import {startAssetPrewarmer} from './AssetPrewarmer';
import {characterArt} from './CharacterArt';
import {HERO_CAST} from './HeroIdentity';
import {StoryPrologueRenderer, type PrologueRipple} from './StoryPrologueRenderer';
import {ensureThumbnailAtlases} from './ThumbnailAtlasLoader';
import './StoryPrologue.css';

export const STORY_PROLOGUE_DURATION_SEC = 26.0;
export const MAX_PROLOGUE_FRAME_DT_SEC = 0.08;
const SESSION_SEEN_KEY = 'tangsongpai-prologue-session-v1';

/** Clamp per-frame timeline advance so slow frames or screenshot stalls never teleport across Act I. */
export function clampPrologueStepDt(wallDtSec: number): number {
  if (!Number.isFinite(wallDtSec)) return 1 / 60;
  return Math.min(MAX_PROLOGUE_FRAME_DT_SEC, Math.max(0.001, wallDtSec));
}

export interface PrologueSlotSpec {
  enter: number;
  leave: number;
  text: string;
  kind?: 'primary' | 'secondary' | 'question' | 'dawn';
}

export interface PrologueActSpec {
  index: 1 | 2 | 3 | 4 | 5;
  id: 'paper' | 'landscape' | 'heroes' | 'silence' | 'dawn';
  start: number;
  end: number;
  layout: 'center' | 'lower' | 'silent' | 'dawn';
  eyebrow: string;
  whisper?: string;
  slotA: PrologueSlotSpec | null;
  slotB: PrologueSlotSpec | null;
}

export const PROLOGUE_HERO_ROSTER = [
  {id: 'touye', name: HERO_CAST.touye.name, title: HERO_CAST.touye.title, enterAt: 13.0, accent: '#e88948'},
  {id: 'azao', name: HERO_CAST.azao.name, title: HERO_CAST.azao.title, enterAt: 13.85, accent: '#66cbb6'},
  {id: 'xiemu', name: HERO_CAST.xiemu.name, title: HERO_CAST.xiemu.title, enterAt: 14.7, accent: '#e66858'},
  {id: 'erxiang', name: HERO_CAST.erxiang.name, title: HERO_CAST.erxiang.title, enterAt: 15.55, accent: '#f0c464'},
  {id: 'amo', name: HERO_CAST.amo.name, title: HERO_CAST.amo.title, enterAt: 16.4, accent: '#6ed2b8'},
  {id: 'laohuan', name: HERO_CAST.laohuan.name, title: HERO_CAST.laohuan.title, enterAt: 17.25, accent: '#ea6246'},
] as const;

export const STORY_PROLOGUE_ACTS: readonly PrologueActSpec[] = [
  {
    index: 1,
    id: 'paper',
    start: 0.0,
    end: 5.8,
    layout: 'center',
    eyebrow: '唐宋六百年 · 宣纸初墨',
    whisper: '轻点水面可抚琴起墨 · 长按屏幕可凝神慢赏',
    slotA: {
      enter: 0.65,
      leave: 5.35,
      text: '三百年大唐，三百年两宋。',
      kind: 'primary',
    },
    slotB: {
      enter: 2.75,
      leave: 5.45,
      text: '多少风云人物，\n最终只剩史书里几行淡墨。',
      kind: 'secondary',
    },
  },
  {
    index: 2,
    id: 'landscape',
    start: 5.8,
    end: 12.2,
    layout: 'lower',
    eyebrow: '千里江山 · 墨入山河',
    whisper: '轻移目光牵引山岚 · 轻点河面抚琴起涟',
    slotA: {
      enter: 6.45,
      leave: 9.15,
      text: '长安明月照过铁马，\n汴梁灯火映过烟雨。',
      kind: 'primary',
    },
    slotB: {
      enter: 9.45,
      leave: 11.9,
      text: '若千里山河皆收进方寸纸牌，\n谁来落这第一手？',
      kind: 'question',
    },
  },
  {
    index: 3,
    id: 'heroes',
    start: 12.2,
    end: 18.8,
    layout: 'lower',
    eyebrow: '六位名士 · 锋芒入局',
    slotA: {
      enter: 12.75,
      leave: 15.55,
      text: '有人跃马冲阵，有人赤壁高歌，\n有人垂帘定鼎，有人挑灯看剑。',
      kind: 'primary',
    },
    slotB: {
      enter: 15.85,
      leave: 18.45,
      text: '六位名士同赴河市，\n七十二张唐宋牌暗藏机锋。',
      kind: 'secondary',
    },
  },
  {
    index: 4,
    id: 'silence',
    start: 18.8,
    end: 21.0,
    layout: 'silent',
    eyebrow: '',
    slotA: null,
    slotB: null,
  },
  {
    index: 5,
    id: 'dawn',
    start: 21.0,
    end: STORY_PROLOGUE_DURATION_SEC,
    layout: 'dawn',
    eyebrow: '八章二十四场 · 山河开卷',
    slotA: {
      enter: 21.35,
      leave: 25.6,
      text: '八章二十四场，山河已入局。',
      kind: 'dawn',
    },
    slotB: {
      enter: 22.45,
      leave: 25.65,
      text: '执牌者，请落第一手。',
      kind: 'question',
    },
  },
];

export interface StoryPrologueFrame {
  t: number;
  progress: number;
  act: PrologueActSpec;
  inkMode: 'dark' | 'light';
  showEyebrow: boolean;
  slotAState: 'hidden' | 'shown' | 'leaving';
  slotBState: 'hidden' | 'shown' | 'leaving';
  showHeroes: boolean;
  litHeroCount: number;
  sealStamped: boolean;
  counterText: string;
  showCounter: boolean;
  showSkip: boolean;
}

const ERA_STOPS = [
  {year: 618, label: '长安 · 建唐'},
  {year: 713, label: '长安 · 盛唐'},
  {year: 907, label: '蜀川 · 五代'},
  {year: 960, label: '汴梁 · 建宋'},
  {year: 1082, label: '黄州 · 赤壁'},
  {year: 1165, label: '江南 · 挑灯'},
] as const;

function eraLabelForYear(year: number): string {
  let label: string = ERA_STOPS[0].label;
  for (const stop of ERA_STOPS) {
    if (year >= stop.year) label = stop.label;
    else break;
  }
  return label;
}

function slotState(slot: PrologueSlotSpec | null, t: number): 'hidden' | 'shown' | 'leaving' {
  if (!slot) return 'hidden';
  if (t < slot.enter) return 'hidden';
  if (t < slot.leave) return 'shown';
  return 'leaving';
}

/** Pure deterministic evaluator for any timestamp `tSec` in [0..26]. */
export function evaluateStoryPrologueFrame(tSec: number): StoryPrologueFrame {
  const t = Math.max(0, Math.min(STORY_PROLOGUE_DURATION_SEC, Number.isFinite(tSec) ? tSec : 0));
  let act = STORY_PROLOGUE_ACTS[STORY_PROLOGUE_ACTS.length - 1];
  for (const candidate of STORY_PROLOGUE_ACTS) {
    if (t < candidate.end) {
      act = candidate;
      break;
    }
  }

  const inkMode: 'dark' | 'light' = t < 2.05 ? 'dark' : 'light';
  const showEyebrow =
    act.id !== 'silence' &&
    !!act.eyebrow &&
    (act.id === 'dawn' ? t >= 21.25 && t < 25.65 : t >= act.start + 0.25 && t < act.end - 0.35);

  const showHeroes = act.id === 'heroes' && t >= 12.9 && t < 18.6;
  let litHeroCount = 0;
  if (showHeroes) {
    for (const hero of PROLOGUE_HERO_ROSTER) {
      if (t >= hero.enterAt) litHeroCount++;
    }
  }

  const sealStamped = act.id === 'dawn' && t >= 21.65 && t < 25.75;

  let counterText = '';
  let showCounter = act.id !== 'silence';
  if (act.id === 'paper') {
    counterText = '公元 618 · 长安';
    showCounter = t >= 0.45 && t < 5.55;
  } else if (act.id === 'landscape') {
    const p = Math.max(0, Math.min(1, (t - 5.8) / 5.8));
    const yr = Math.round(618 + (1165 - 618) * p);
    counterText = `公元 ${yr} · ${eraLabelForYear(yr)}`;
    showCounter = t < 11.95;
  } else if (act.id === 'heroes') {
    counterText = '六位名士 · 七十二牌';
    showCounter = t >= 12.5 && t < 18.55;
  } else if (act.id === 'dawn') {
    counterText = '唐宋牌 · 开卷';
    showCounter = t >= 21.35 && t < 25.65;
  }

  return {
    t,
    progress: t / STORY_PROLOGUE_DURATION_SEC,
    act,
    inkMode,
    showEyebrow,
    slotAState: slotState(act.slotA, t),
    slotBState: slotState(act.slotB, t),
    showHeroes,
    litHeroCount,
    sealStamped,
    counterText,
    showCounter,
    showSkip: t >= 0.9,
  };
}

let activePrologueDispose: (() => void) | undefined;
let activePrologueVisible = false;

export function isStoryPrologueActive(): boolean {
  return activePrologueVisible;
}

export function stopActivePrologue(): void {
  activePrologueDispose?.();
  activePrologueDispose = undefined;
  activePrologueVisible = false;
}

export function hasSeenPrologueInSession(storage?: Pick<Storage, 'getItem'>): boolean {
  try {
    const store = storage ?? globalThis.sessionStorage;
    return store?.getItem(SESSION_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

export function markPrologueSeenInSession(storage?: Pick<Storage, 'setItem'>): void {
  try {
    const store = storage ?? globalThis.sessionStorage;
    store?.setItem(SESSION_SEEN_KEY, '1');
  } catch {
    /* Private browsing storage restriction is harmless. */
  }
}

export function resetPrologueSessionForTests(storage?: Pick<Storage, 'removeItem'>): void {
  try {
    const store = storage ?? globalThis.sessionStorage;
    store?.removeItem(SESSION_SEEN_KEY);
  } catch {
    /* Ignore. */
  }
}

/**
 * Determine whether entering the game should automatically show the opening Story & Era Prologue gate.
 */
export function shouldAutoPlayStoryPrologue(
  reducedMotion: boolean,
  search = typeof location !== 'undefined' ? location.search : '',
  mode = import.meta.env.MODE,
  storage?: Pick<Storage, 'getItem'>,
  isWebdriver = typeof navigator !== 'undefined' && Boolean(navigator.webdriver),
): boolean {
  const params = new URLSearchParams(search);
  if (params.get('prologue') === '0' || params.has('quick')) return false;
  if (params.get('prologue') === '1') return true;
  if (reducedMotion) return false;
  if (mode === 'e2e' && params.get('harness') === '1') return false;
  if (isWebdriver) return false;
  return !hasSeenPrologueInSession(storage);
}

export interface PlayStoryPrologueOptions {
  game?: Phaser.Game;
  reducedMotion?: boolean;
  /** Explicit replay (e.g. from menu/cover button) shows a serene static scroll even under reducedMotion. */
  explicitReplay?: boolean;
  /** Require one ceremonial click before starting audio, requesting fullscreen, and rolling Act I. */
  requireInteraction?: boolean;
  /** Optional custom duration override for fast tests. */
  durationSec?: number;
  /** Optional frozen timestamp preview (seconds) for visual QA. */
  holdTimeSec?: number;
}

export type StoryPrologueOutcome = 'completed' | 'skipped';

function requestFullscreenSafe(): void {
  if (typeof document === 'undefined' || document.fullscreenElement) return;
  try {
    const el = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };
    const res = el.requestFullscreen?.() ?? el.webkitRequestFullscreen?.();
    if (res && typeof (res as Promise<void>).catch === 'function') {
      void (res as Promise<void>).catch(() => {});
    }
  } catch {
    /* Fullscreen is optional in constrained contexts or automated browsers. */
  }
}

function createClosedCanvasHost(): {host: HTMLDivElement; canvas: HTMLCanvasElement} {
  const host = document.createElement('div');
  host.className = 'story-prologue-canvas-host';
  host.setAttribute('aria-hidden', 'true');
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'width:100%;height:100%;display:block;pointer-events:none;';
  if (typeof host.attachShadow === 'function') {
    const shadow = host.attachShadow({mode: 'closed'});
    const style = document.createElement('style');
    style.textContent = ':host{pointer-events:none!important}canvas{width:100%;height:100%;display:block;pointer-events:none!important}';
    shadow.append(style, canvas);
  } else {
    host.append(canvas);
  }
  return {host, canvas};
}

/**
 * Play the 26-second Wuxia & Ink-Wash Landscape Story & Era Prologue while P1 atlases
 * and P2 CacheStorage assets finish prewarming silently in the background.
 */
export function playStoryPrologue(options: PlayStoryPrologueOptions = {}): Promise<StoryPrologueOutcome> {
  if (typeof document === 'undefined' || !document.body) {
    return Promise.resolve('skipped');
  }

  activePrologueDispose?.();
  activePrologueDispose = undefined;

  const isHoldPreview = typeof options.holdTimeSec === 'number';
  if (!isHoldPreview) {
    markPrologueSeenInSession();
  }

  // Keep P1 thumbnail atlases & P2 CacheStorage prewarmer running during the entire prologue window!
  if (options.game && !isHoldPreview) {
    void ensureThumbnailAtlases(options.game);
    startAssetPrewarmer(options.game);
  }

  const reduced = Boolean(options.reducedMotion);
  if (reduced && !options.explicitReplay && !isHoldPreview) {
    return Promise.resolve('skipped');
  }

  // Serene zero-motion static calligraphy scroll when explicitly replayed under reducedMotion
  if (reduced && options.explicitReplay && !isHoldPreview) {
    return new Promise<StoryPrologueOutcome>(resolve => {
      const root = document.createElement('div');
      root.className = 'story-prologue is-visible is-static';
      root.setAttribute('role', 'dialog');
      root.setAttribute('aria-modal', 'true');
      root.setAttribute('aria-label', '唐宋牌 · 山河序幕');
      const card = document.createElement('article');
      card.className = 'story-prologue-static';
      const title = document.createElement('h2');
      title.textContent = '山河入局 · 唐宋牌';
      const p1 = document.createElement('p');
      p1.textContent = '三百年大唐，三百年两宋。长安明月照过铁马，汴梁灯火映过烟雨。';
      const p2 = document.createElement('p');
      p2.textContent = '秦琼、文成公主、花蕊夫人、刘娥、苏轼、辛弃疾——六位名士同赴河市，七十二张唐宋牌暗藏机锋。';
      const p3 = document.createElement('p');
      p3.textContent = '八章二十四场，山河已入局。执牌者，请落第一手。';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.ui = 'prologue/skip';
      btn.textContent = '落印入局';
      card.append(title, p1, p2, p3, btn);
      root.append(card);
      document.body.append(root);
      activePrologueVisible = true;
      btn.focus({preventScroll: true});

      let done = false;
      const finish = (outcome: StoryPrologueOutcome) => {
        if (done) return;
        done = true;
        window.removeEventListener('keydown', onKey, true);
        root.remove();
        if (activePrologueDispose === cancel) activePrologueDispose = undefined;
        activePrologueVisible = false;
        resolve(outcome);
      };
      const onKey = (e: KeyboardEvent) => {
        // Trap all keyboard input while modal scroll is visible so nothing leaks to Phaser scenes.
        e.preventDefault();
        e.stopImmediatePropagation();
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
          finish('completed');
        } else if (e.key === 'Tab') {
          btn.focus({preventScroll: true});
        }
      };
      const cancel = () => finish('skipped');
      activePrologueDispose = cancel;
      btn.onclick = () => finish('completed');
      window.addEventListener('keydown', onKey, true);
    });
  }

  return new Promise<StoryPrologueOutcome>(resolve => {
    const durationSec = Math.max(2.0, options.durationSec ?? STORY_PROLOGUE_DURATION_SEC);
    const timeRatio = STORY_PROLOGUE_DURATION_SEC / durationSec;
    let awaitingStart = !isHoldPreview && Boolean(options.requireInteraction);

    // Isolate game BGM cleanly; start procedural soundstage immediately or on ceremonial click
    const appAudio = AudioEngine.shared;
    const soundstage = new PrologueAudio();
    if (!isHoldPreview) {
      appAudio.setPrologueIsolated(true);
      if (!awaitingStart) {
        soundstage.start(appAudio.getPrologueGain());
      }
    }

    // Mount DOM shell + closed-shadow WebGL2 canvas
    const root = document.createElement('div');
    root.className = 'story-prologue';
    root.dataset.inkMode = 'dark';
    root.dataset.stage = awaitingStart ? 'gate' : 'playing';
    root.setAttribute('role', 'region');
    root.setAttribute('aria-label', '唐宋牌开场序幕');

    const {host: canvasHost, canvas} = createClosedCanvasHost();
    const renderer = new StoryPrologueRenderer(canvas);

    const overlay = document.createElement('div');
    overlay.className = 'story-prologue-overlay';

    const topBar = document.createElement('div');
    topBar.className = 'story-prologue-top';
    const eyebrowEl = document.createElement('span');
    eyebrowEl.className = 'story-prologue-eyebrow';
    const skipBtn = document.createElement('button');
    skipBtn.type = 'button';
    skipBtn.className = 'story-prologue-skip';
    skipBtn.dataset.ui = 'prologue/skip';
    skipBtn.textContent = '跳过序幕';
    skipBtn.setAttribute('aria-label', '跳过开场序幕，立即进入游戏');
    topBar.append(eyebrowEl, skipBtn);

    const stageEl = document.createElement('div');
    stageEl.className = 'story-prologue-stage';
    stageEl.dataset.act = 'paper';

    const sealEl = document.createElement('span');
    sealEl.className = 'story-prologue-seal';
    sealEl.setAttribute('aria-hidden', 'true');
    sealEl.textContent = '开卷';

    const heroesEl = document.createElement('div');
    heroesEl.className = 'story-prologue-heroes';
    const heroChips = PROLOGUE_HERO_ROSTER.map(hero => {
      const chip = document.createElement('div');
      chip.className = 'story-prologue-hero-chip';
      chip.style.setProperty('--hero-accent', hero.accent);

      const medallion = document.createElement('div');
      medallion.className = 'story-prologue-hero-medallion';
      medallion.setAttribute('aria-hidden', 'true');
      const fallbackGlyph = document.createElement('span');
      fallbackGlyph.className = 'story-prologue-hero-glyph';
      fallbackGlyph.textContent = Array.from(hero.name)[0] ?? '';
      medallion.append(fallbackGlyph);

      const avatarUrl = characterArt(hero.id, 'avatar')?.url;
      if (avatarUrl) {
        const img = document.createElement('img');
        img.alt = '';
        img.decoding = 'async';
        img.src = avatarUrl;
        img.onerror = () => img.remove();
        medallion.append(img);
      }

      const strong = document.createElement('strong');
      strong.textContent = hero.name;
      const span = document.createElement('span');
      span.textContent = hero.title;
      chip.append(medallion, strong, span);
      heroesEl.append(chip);
      return chip;
    });

    const slotAEl = document.createElement('div');
    slotAEl.className = 'story-prologue-slot';
    const lineAEl = document.createElement('p');
    lineAEl.className = 'story-prologue-line';
    slotAEl.append(lineAEl);

    const slotBEl = document.createElement('div');
    slotBEl.className = 'story-prologue-slot';
    const lineBEl = document.createElement('p');
    lineBEl.className = 'story-prologue-line';
    slotBEl.append(lineBEl);

    stageEl.append(sealEl, heroesEl, slotAEl, slotBEl);

    const bottomBar = document.createElement('div');
    bottomBar.className = 'story-prologue-bottom';
    const whisperEl = document.createElement('span');
    whisperEl.className = 'story-prologue-whisper';
    const counterEl = document.createElement('span');
    counterEl.className = 'story-prologue-counter';
    bottomBar.append(whisperEl, counterEl);

    const progressTrack = document.createElement('div');
    progressTrack.className = 'story-prologue-progress';
    const progressFill = document.createElement('div');
    progressFill.className = 'story-prologue-progress-fill';
    progressTrack.append(progressFill);

    overlay.append(topBar, stageEl, bottomBar);
    root.append(canvasHost, overlay, progressTrack);

    let gateEl: HTMLDivElement | undefined;
    let gateEnterBtn: HTMLButtonElement | undefined;
    let gateSkipBtn: HTMLButtonElement | undefined;
    let gateRemoveTimer: ReturnType<typeof setTimeout> | undefined;

    if (awaitingStart) {
      const gate = document.createElement('div');
      gate.className = 'story-prologue-gate';
      const gateCard = document.createElement('div');
      gateCard.className = 'story-prologue-gate-card';

      const gateEyebrow = document.createElement('span');
      gateEyebrow.className = 'story-prologue-gate-eyebrow';
      gateEyebrow.textContent = '唐宋六百年 · 山河序幕';

      const gateHead = document.createElement('div');
      gateHead.className = 'story-prologue-gate-head';
      const gateTitle = document.createElement('h1');
      gateTitle.className = 'story-prologue-gate-title';
      gateTitle.textContent = '唐宋牌';
      const gateSeal = document.createElement('span');
      gateSeal.className = 'story-prologue-gate-seal';
      gateSeal.setAttribute('aria-hidden', 'true');
      gateSeal.textContent = '开卷';
      gateHead.append(gateTitle, gateSeal);

      const gateLead = document.createElement('p');
      gateLead.className = 'story-prologue-gate-lead';
      gateLead.textContent = '三百年大唐，三百年两宋';

      const enterBtn = document.createElement('button');
      enterBtn.type = 'button';
      enterBtn.className = 'story-prologue-enter';
      enterBtn.dataset.ui = 'prologue/enter';
      enterBtn.setAttribute('aria-label', '点击启卷，自动全屏并开启山河序幕与原声');
      const enterRing = document.createElement('span');
      enterRing.className = 'story-prologue-enter-ring';
      enterRing.setAttribute('aria-hidden', 'true');
      const enterStamp = document.createElement('span');
      enterStamp.className = 'story-prologue-enter-stamp';
      enterStamp.setAttribute('aria-hidden', 'true');
      enterStamp.textContent = '印';
      const enterLabel = document.createElement('span');
      enterLabel.className = 'story-prologue-enter-label';
      enterLabel.textContent = '启卷 · 踏入山河';
      enterBtn.append(enterRing, enterStamp, enterLabel);

      const gateNote = document.createElement('p');
      gateNote.className = 'story-prologue-gate-note';
      gateNote.textContent = '轻触启卷 · 自动全屏并唤醒山河原声';

      const gateSkip = document.createElement('button');
      gateSkip.type = 'button';
      gateSkip.className = 'story-prologue-gate-skip';
      gateSkip.dataset.ui = 'prologue/skip';
      gateSkip.textContent = '暂不观卷，直接入局';

      gateCard.append(gateEyebrow, gateHead, gateLead, enterBtn, gateNote, gateSkip);
      gate.append(gateCard);
      root.append(gate);

      gateEl = gate;
      gateEnterBtn = enterBtn;
      gateSkipBtn = gateSkip;
    }

    document.body.append(root);
    activePrologueVisible = true;
    if (gateEnterBtn && !isHoldPreview) {
      requestAnimationFrame(() => gateEnterBtn?.focus({preventScroll: true}));
    }
    if (isHoldPreview) {
      root.classList.add('is-visible');
    } else {
      requestAnimationFrame(() => root.classList.add('is-visible'));
    }

    let finished = false;
    let rafId = 0;
    let lastNow = performance.now();
    let elapsedWall = 0;
    let canonicalT = isHoldPreview ? Math.max(0, Math.min(STORY_PROLOGUE_DURATION_SEC, options.holdTimeSec!)) : 0;

    // Co-Breathing gaze/pointer/hold & multi-ripple interaction state
    let ptrX = 0.5;
    let ptrY = 0.5;
    let targetPtrX = 0.5;
    let targetPtrY = 0.5;
    let clickU = 0.5;
    let clickV = 0.5;
    let clickPulse = 0;
    const ripples: PrologueRipple[] = [];
    let pointerDown = false;
    let pointerDownAt = 0;
    let holding = false;
    let holdWeight = 0;
    let whisperDismissed = false;
    let idleTimer: ReturnType<typeof setTimeout> | undefined;

    let lastLineA = '';
    let lastLineB = '';
    let lastEyebrow = '';
    let lastCounter = '';
    let lastWhisper = '';

    const resetIdle = () => {
      root.classList.remove('is-idle');
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        if (!finished && !isHoldPreview) root.classList.add('is-idle');
      }, 2200);
    };
    resetIdle();

    const beginPrologue = (clientX?: number, clientY?: number) => {
      if (!awaitingStart || finished) return;
      awaitingStart = false;
      root.dataset.stage = 'playing';

      requestFullscreenSafe();
      void appAudio.unlock().catch(() => {});

      if (!isHoldPreview) {
        soundstage.start(appAudio.getPrologueGain());
        soundstage.playEnterCeremony();
      }

      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      clickU = typeof clientX === 'number' ? Math.max(0, Math.min(1, clientX / vw)) : 0.5;
      clickV = typeof clientY === 'number' ? Math.max(0, Math.min(1, clientY / vh)) : 0.54;
      clickPulse = 1.0;
      if (ripples.length >= 3) ripples.shift();
      ripples.push({u: clickU, v: clickV, age: 0});

      if (gateEl) {
        gateEl.classList.add('is-entering');
        const g = gateEl;
        gateRemoveTimer = setTimeout(() => {
          gateRemoveTimer = undefined;
          g.remove();
        }, 440);
      }

      canonicalT = 0;
      elapsedWall = 0;
      lastNow = performance.now();
    };

    const finish = (outcome: StoryPrologueOutcome) => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(rafId);
      clearTimeout(idleTimer);
      clearTimeout(gateRemoveTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('visibilitychange', onVisibility);
      root.removeEventListener('pointermove', onPointerMove);
      root.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      if (activePrologueDispose === cancelImmediate) activePrologueDispose = undefined;
      activePrologueVisible = false;

      if (!isHoldPreview) {
        soundstage.handoff(outcome === 'skipped' ? 0.35 : 0.9);
        // Explicit replay crossfades immediately back into the current scene's BGM;
        // new-game / tutorial entry waits until fade-out finishes so menu BGM never flashes before table BGM.
        if (options.explicitReplay) appAudio.setPrologueIsolated(false);
      }

      root.classList.add('is-closing');
      setTimeout(() => {
        renderer.dispose();
        root.remove();
        if (!isHoldPreview && !options.explicitReplay) appAudio.setPrologueIsolated(false);
        resolve(outcome);
      }, outcome === 'skipped' ? 240 : 340);
    };

    const cancelImmediate = () => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(rafId);
      clearTimeout(idleTimer);
      clearTimeout(gateRemoveTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('visibilitychange', onVisibility);
      root.removeEventListener('pointermove', onPointerMove);
      root.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      if (activePrologueDispose === cancelImmediate) activePrologueDispose = undefined;
      activePrologueVisible = false;
      soundstage.disposeImmediate();
      if (!isHoldPreview) appAudio.setPrologueIsolated(false);
      renderer.dispose();
      root.remove();
      resolve('skipped');
    };
    activePrologueDispose = cancelImmediate;

    const onResize = () => renderer.resize();
    const onVisibility = () => {
      soundstage.setSuspended(document.hidden);
      if (!document.hidden) lastNow = performance.now();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (awaitingStart) {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopImmediatePropagation();
          finish('skipped');
          return;
        }
        if (event.key === 'Tab') {
          event.preventDefault();
          event.stopImmediatePropagation();
          if (document.activeElement === gateEnterBtn && gateSkipBtn) {
            gateSkipBtn.focus({preventScroll: true});
          } else {
            gateEnterBtn?.focus({preventScroll: true});
          }
          return;
        }
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          event.stopImmediatePropagation();
          if (document.activeElement === gateSkipBtn) {
            finish('skipped');
          } else {
            beginPrologue();
          }
          return;
        }
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
      soundstage.resumeIfNeeded();
      // Trap all keyboard events while prologue is mounted so Phaser/TitleScene shortcuts never bleed through.
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        finish('skipped');
        return;
      }
      if (event.key === 'Tab') {
        event.preventDefault();
        event.stopImmediatePropagation();
        skipBtn.focus({preventScroll: true});
        return;
      }
      if ((event.key === 'Enter' || event.key === ' ') && document.activeElement === skipBtn) {
        event.preventDefault();
        event.stopImmediatePropagation();
        finish('skipped');
        return;
      }
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    const onPointerMove = (event: PointerEvent) => {
      resetIdle();
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      targetPtrX = Math.max(0, Math.min(1, event.clientX / vw));
      targetPtrY = Math.max(0, Math.min(1, event.clientY / vh));
    };
    const onPointerDown = (event: PointerEvent) => {
      resetIdle();
      if (awaitingStart) return;
      soundstage.resumeIfNeeded();
      if (event.target instanceof Element && event.target.closest('button')) return;
      pointerDown = true;
      pointerDownAt = performance.now();
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      clickU = Math.max(0, Math.min(1, event.clientX / vw));
      clickV = Math.max(0, Math.min(1, event.clientY / vh));
      targetPtrX = clickU;
      targetPtrY = clickV;
      clickPulse = 1.0;
      if (ripples.length >= 3) ripples.shift();
      ripples.push({u: clickU, v: clickV, age: 0});
      whisperDismissed = true;
      soundstage.playInteractivePluck(clickU, canonicalT);
    };
    const onPointerUp = () => {
      pointerDown = false;
      holding = false;
    };

    if (gateEnterBtn) {
      gateEnterBtn.onclick = event => {
        event.stopPropagation();
        const rect = gateEnterBtn?.getBoundingClientRect();
        const cx = event.clientX || (rect ? rect.left + rect.width * 0.5 : window.innerWidth * 0.5);
        const cy = event.clientY || (rect ? rect.top + rect.height * 0.5 : window.innerHeight * 0.5);
        beginPrologue(cx, cy);
      };
    }
    if (gateSkipBtn) {
      gateSkipBtn.onclick = event => {
        event.stopPropagation();
        finish('skipped');
      };
    }
    skipBtn.onclick = event => {
      event.stopPropagation();
      finish('skipped');
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('visibilitychange', onVisibility);
    root.addEventListener('pointermove', onPointerMove, {passive: true});
    root.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    const applyDom = (frame: ReturnType<typeof evaluateStoryPrologueFrame>) => {
      if (root.dataset.inkMode !== frame.inkMode) root.dataset.inkMode = frame.inkMode;
      if (stageEl.dataset.act !== frame.act.id) stageEl.dataset.act = frame.act.id;
      stageEl.dataset.layout = frame.act.layout;
      stageEl.classList.toggle('is-silent', frame.act.layout === 'silent');

      if (frame.act.eyebrow && frame.act.eyebrow !== lastEyebrow) {
        lastEyebrow = frame.act.eyebrow;
        eyebrowEl.textContent = frame.act.eyebrow;
      }
      eyebrowEl.classList.toggle('is-on', frame.showEyebrow);
      skipBtn.classList.toggle('is-on', frame.showSkip);

      const syncSlot = (
        slotEl: HTMLElement,
        lineEl: HTMLElement,
        spec: PrologueSlotSpec | null,
        state: 'hidden' | 'shown' | 'leaving',
        isA: boolean,
      ) => {
        if (!spec) {
          slotEl.classList.remove('is-shown', 'is-leaving', 'is-secondary', 'is-question', 'is-dawn');
          return;
        }
        const prev = isA ? lastLineA : lastLineB;
        if (prev !== spec.text) {
          if (isA) lastLineA = spec.text;
          else lastLineB = spec.text;
          lineEl.textContent = spec.text;
        }
        slotEl.classList.toggle('is-secondary', spec.kind === 'secondary');
        slotEl.classList.toggle('is-question', spec.kind === 'question');
        slotEl.classList.toggle('is-dawn', spec.kind === 'dawn');
        slotEl.classList.toggle('is-shown', state === 'shown');
        slotEl.classList.toggle('is-leaving', state === 'leaving');
      };

      syncSlot(slotAEl, lineAEl, frame.act.slotA, frame.slotAState, true);
      syncSlot(slotBEl, lineBEl, frame.act.slotB, frame.slotBState, false);

      heroesEl.classList.toggle('is-on', frame.showHeroes);
      for (let i = 0; i < heroChips.length; i++) {
        heroChips[i].classList.toggle('is-lit', i < frame.litHeroCount);
      }

      sealEl.classList.toggle('is-stamped', frame.sealStamped);

      if (frame.counterText && frame.counterText !== lastCounter) {
        lastCounter = frame.counterText;
        counterEl.textContent = frame.counterText;
      }
      counterEl.classList.toggle('is-on', frame.showCounter);

      const whisper =
        holding
          ? '凝神慢赏中 · 松手恢复流速'
          : !whisperDismissed && frame.act.whisper && frame.t >= frame.act.start + 0.45 && frame.t < frame.act.end - 0.8
            ? frame.act.whisper
            : '';
      if (whisper && whisper !== lastWhisper) {
        lastWhisper = whisper;
        whisperEl.textContent = whisper;
      }
      whisperEl.classList.toggle('is-on', Boolean(whisper));

      progressFill.style.width = `${(frame.progress * 100).toFixed(2)}%`;
    };

    const tick = (now: number) => {
      if (finished) return;
      const wallDt = Math.min(1.0, Math.max(0.001, (now - lastNow) / 1000));
      const stepDt = clampPrologueStepDt(wallDt);
      const dampDt = Math.min(0.05, stepDt);
      lastNow = now;

      if (!document.hidden) {
        if (awaitingStart) {
          elapsedWall += stepDt;
          const mr = 1 - Math.exp(-5 * dampDt);
          ptrX += (targetPtrX - ptrX) * mr;
          ptrY += (targetPtrY - ptrY) * mr;
          renderer.render(
            {
              t: 0.08,
              realTime: elapsedWall,
              ptrX,
              ptrY,
              clickU: 0.5,
              clickV: 0.5,
              clickPulse: 0,
              holdWeight: 0,
              ripples,
            },
            now,
          );
          rafId = requestAnimationFrame(tick);
          return;
        }

        holding = pointerDown && now - pointerDownAt > 220;
        const holdTarget = holding ? 1 : 0;
        holdWeight += (holdTarget - holdWeight) * (1 - Math.exp(-7 * dampDt));
        const timeScale = 1 - 0.65 * holdWeight;

        elapsedWall += stepDt;
        canonicalT = Math.min(STORY_PROLOGUE_DURATION_SEC, canonicalT + stepDt * timeScale * timeRatio);

        // Frame-rate-independent exponential pointer parallax damping (cinematic-webgl-craft rule)
        const mr = 1 - Math.exp(-5 * dampDt);
        ptrX += (targetPtrX - ptrX) * mr;
        ptrY += (targetPtrY - ptrY) * mr;
        if (clickPulse > 0.001) {
          clickPulse = Math.max(0, clickPulse - stepDt * 0.95);
        }
        for (let i = ripples.length - 1; i >= 0; i--) {
          ripples[i].age += stepDt;
          if (ripples[i].age >= 1.35) ripples.splice(i, 1);
        }

        const frame = evaluateStoryPrologueFrame(canonicalT);
        applyDom(frame);
        soundstage.setPointer(ptrX, ptrY);
        soundstage.update(canonicalT, holdWeight);
        renderer.render(
          {
            t: canonicalT,
            realTime: elapsedWall,
            ptrX,
            ptrY,
            clickU,
            clickV,
            clickPulse,
            holdWeight,
            ripples,
          },
          now,
        );

        if (canonicalT >= STORY_PROLOGUE_DURATION_SEC) {
          finish('completed');
          return;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    // Paint frame 0 immediately so there is zero flash of empty black
    const initialFrame = evaluateStoryPrologueFrame(canonicalT);
    applyDom(initialFrame);
    renderer.render(
      {t: canonicalT, realTime: canonicalT, ptrX: 0.5, ptrY: 0.5, clickU: 0.5, clickV: 0.5, clickPulse: 0, holdWeight: 0, ripples: []},
      lastNow,
    );
    if (isHoldPreview) {
      activePrologueVisible = false;
      resolve('completed');
      return;
    }
    rafId = requestAnimationFrame(tick);
  });
}
