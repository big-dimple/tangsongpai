import type Phaser from 'phaser';
import bgmManifest from '../../public/assets/audio/bgm/manifest.json';
import scoreSources from '../../public/assets/audio/score-impact/sources.json';
import {AudioEngine} from '../audio/AudioEngine';
import {FOLEY_SAMPLES} from '../audio/foley';
import {HIGH_MULTIPLIER_FIRE_SAMPLE} from '../audio/HighMultiplierFire';
import {musicSourcePath} from '../audio/MusicSourceFormats';
import {hasActiveForegroundArt} from './ArtTextureLoading';
import {CHARACTER_ART} from './CharacterArt';
import {CLIMAX_SOURCE_ART, climaxSourceAsset} from './ClimaxSourceArt';
import {GOODS_ART, goodsArtUrl} from './GoodsArt';
import {COURT_ART} from './HanddrawnArt';
import {JOKER_ART, jokerArtPreviewUrl, jokerArtUrl} from './jokerArt';
import {REWARD_COIN} from './RewardCoin';
import {assetUrl} from './theme';
import {THUMBNAIL_ATLAS_URLS} from './ThumbnailAtlasLoader';

export const IMMUTABLE_ASSET_CACHE = 'tangsongpai-immutable-v1';
export const RUNTIME_ASSET_CACHE = 'tangsongpai-runtime-v1';

export interface AssetPrewarmProgress {
  total: number;
  cached: number;
  failed: number;
  pending: number;
  running: boolean;
  tier: 0 | 1 | 2 | 3;
}

interface TieredItem {
  url: string;
  tier: 1 | 2 | 3;
  kind?: 'art' | 'sfx' | 'bgm';
}

const UI_FONT_PATHS = [
  'assets/fonts/cover/title.woff2',
  'assets/fonts/cover/text.woff2',
  'assets/fonts/ui/xiaowei.woff2',
  'assets/fonts/ui/xiaowei-2.woff2',
  'assets/fonts/ui/cormorant-500.woff2',
  'assets/fonts/score/tangsongpai-score-numbers.woff',
] as const;

const FETCH_TIMEOUT_MS = 12000;
const WORKER_COUNT = 2;

/**
 * Match public/sw.js cache routing exactly so every prewarmed URL lands in the exact
 * CacheStorage bucket (`tangsongpai-immutable-v1` vs `tangsongpai-runtime-v1`) that the
 * Service Worker reads from, and unhashed assets never pollute the immutable cache.
 */
export function classifyAssetCache(rawUrl: string): typeof IMMUTABLE_ASSET_CACHE | typeof RUNTIME_ASSET_CACHE {
  try {
    const url = new URL(rawUrl, typeof document !== 'undefined' && document.baseURI ? document.baseURI : 'https://local.invalid/');
    if (!url.pathname.includes('/assets/')) return RUNTIME_ASSET_CACHE;
    if (url.pathname.endsWith('/manifest.json') || url.pathname.endsWith('.json')) return RUNTIME_ASSET_CACHE;
    if (url.searchParams.has('v')) return IMMUTABLE_ASSET_CACHE;
    if (
      /\/assets\/(?:atlases|handdrawn-tools|handdrawn-climax|tangsong-eyes|boss)\/[^/]+-[a-f0-9]{8,}(?:\.(?:thumbnail|detail))?\.(?:webp|png)$/.test(
        url.pathname,
      )
    ) {
      return IMMUTABLE_ASSET_CACHE;
    }
    if (/\/assets\/[^/]+-[A-Za-z0-9_-]{6,}\.(?:js|css|woff2?|webp|png|svg)$/.test(url.pathname)) {
      return IMMUTABLE_ASSET_CACHE;
    }
    return RUNTIME_ASSET_CACHE;
  } catch {
    return RUNTIME_ASSET_CACHE;
  }
}

function allowedByConnection(): boolean {
  if (typeof navigator === 'undefined') return false;
  if (navigator.onLine === false) return false;
  const conn = (navigator as Navigator & {connection?: {saveData?: boolean; effectiveType?: string}}).connection;
  return !conn?.saveData && !conn?.effectiveType?.includes('2g');
}

function shouldPrewarmAudioKind(kind: 'art' | 'sfx' | 'bgm' | undefined): boolean {
  if (!kind || kind === 'art') return true;
  const audio = AudioEngine.shared;
  if (audio.muted || audio.getVolume('master') <= 0) return false;
  if (kind === 'bgm') return !audio.musicMuted && audio.getVolume('music') > 0;
  return audio.getVolume('sfx') > 0;
}

function versionedAudioUrl(runtimePath: string, sha256?: string): string {
  const base = assetUrl(runtimePath);
  return sha256 ? `${base}?v=${sha256.slice(0, 12)}` : base;
}

/**
 * Build the tiered background CacheStorage prewarm plan:
 * - Tier 1: Thumbnail atlases, all hero portraits/eyes/pc cutouts, court faces, fonts
 * - Tier 2: All 72 Joker HD details & previews, all 51 Goods HD details & mobile previews, climax art, coin sprite
 * - Tier 3: SFX samples and browser-compatible BGM recordings (skipped if user muted that bus)
 */
export function buildPrewarmPlan(): TieredItem[] {
  const seen = new Set<string>();
  const items: TieredItem[] = [];
  const push = (url: string | undefined, tier: 1 | 2 | 3, kind: 'art' | 'sfx' | 'bgm' = 'art') => {
    if (!url || url.startsWith('data:') || seen.has(url)) return;
    seen.add(url);
    items.push({url, tier, kind});
  };

  // Tier 1: Critical immediate art & fonts
  for (const url of THUMBNAIL_ATLAS_URLS) push(url, 1);
  for (const fontPath of UI_FONT_PATHS) push(assetUrl(fontPath), 1);
  for (const court of COURT_ART) push(assetUrl(court.path), 1);
  for (const hero of CHARACTER_ART) push(hero.url, 1);

  // Tier 2: HD card & goods details, animated card previews, climax stage art, reward coin
  for (const joker of JOKER_ART) {
    push(jokerArtUrl(joker.id), 2);
    push(jokerArtPreviewUrl(joker.id), 2);
  }
  for (const goods of GOODS_ART) {
    const cat = goods.category as 'tool-card' | 'item-card';
    push(goodsArtUrl(goods.domainId, cat, 'detail'), 2);
    push(goodsArtUrl(goods.domainId, cat, 'thumbnail'), 2);
  }
  for (const climax of CLIMAX_SOURCE_ART) {
    push(climaxSourceAsset(climax.id)?.url, 2);
  }
  push(assetUrl(REWARD_COIN.image), 2);

  // Tier 3: SFX & BGM recordings (never competing with visible art; honors mute settings at pump time)
  for (const sample of FOLEY_SAMPLES) {
    push(
      versionedAudioUrl(sample.runtimePath, 'sha256' in sample ? (sample as {sha256?: string}).sha256 : undefined),
      3,
      'sfx',
    );
  }
  push(versionedAudioUrl(HIGH_MULTIPLIER_FIRE_SAMPLE.runtimePath), 3, 'sfx');
  push(versionedAudioUrl('assets/audio/score-impact/cloth2.ogg', scoreSources['cloth2.ogg']?.sha256), 3, 'sfx');

  const probe = typeof Audio !== 'undefined' ? new Audio() : undefined;
  for (const track of bgmManifest.tracks) {
    const chosen = probe
      ? musicSourcePath(track, probe, new Set())
      : track.fallbackRuntimePath ?? track.runtimePath;
    const hash = chosen === track.runtimePath ? track.sha256 : track.fallbackSha256;
    push(versionedAudioUrl(chosen, hash), 3, 'bgm');
  }

  return items;
}

interface PrewarmOwner {
  disposed: boolean;
  controller: AbortController;
  plan: TieredItem[];
  queue: TieredItem[];
  failed: TieredItem[];
  cachedCount: number;
  skippedCount: number;
  failedCount: number;
  active: number;
  currentTier: 0 | 1 | 2 | 3;
  immutableCache?: Cache;
  runtimeCache?: Cache;
  wakeTimer?: ReturnType<typeof setTimeout>;
  disposeListeners: () => void;
}

const owners = new WeakMap<Phaser.Game, PrewarmOwner>();

function waitBriefly(ms: number, signal: AbortSignal): Promise<void> {
  if (signal.aborted) return Promise.resolve();
  return new Promise(resolve => {
    const onAbort = () => {
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal.addEventListener('abort', onAbort, {once: true});
  });
}

function waitForIdleSlot(signal: AbortSignal): Promise<void> {
  if (signal.aborted) return Promise.resolve();
  return new Promise(resolve => {
    let cancel = () => {};
    const finish = () => {
      cancel();
      signal.removeEventListener('abort', finish);
      resolve();
    };
    signal.addEventListener('abort', finish, {once: true});
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      const id = window.requestIdleCallback(() => finish(), {timeout: 1200});
      cancel = () => window.cancelIdleCallback(id);
    } else {
      const timer = setTimeout(finish, 180);
      cancel = () => clearTimeout(timer);
    }
  });
}

async function fetchIntoCache(owner: PrewarmOwner, url: string, signal: AbortSignal): Promise<boolean> {
  if (signal.aborted) return false;
  const resolved = typeof document !== 'undefined' && document.baseURI ? new URL(url, document.baseURI).href : url;
  const bucket = classifyAssetCache(resolved);
  const cache = bucket === IMMUTABLE_ASSET_CACHE ? owner.immutableCache : owner.runtimeCache;
  if (cache) {
    try {
      const existing = await cache.match(resolved);
      if (existing) return true;
    } catch {
      /* Continue with fetch if Cache.match fails. */
    }
  }
  const attempt = new AbortController();
  const onAbort = () => attempt.abort();
  signal.addEventListener('abort', onAbort, {once: true});
  const timer = setTimeout(() => attempt.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(resolved, {
      signal: attempt.signal,
      credentials: 'same-origin',
      priority: 'low',
    });
    if (!response.ok || response.status !== 200) return false;
    if (cache) {
      try {
        await cache.put(resolved, response.clone());
      } catch {
        /* QuotaExceededError: fall back gracefully without decoding into GPU VRAM. */
        await response.arrayBuffer().catch(() => undefined);
      }
    } else {
      // Drain body into browser HTTP cache when CacheStorage is unavailable (e.g. insecure local HTTP).
      await response.arrayBuffer().catch(() => undefined);
    }
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', onAbort);
  }
}

function schedulePump(owner: PrewarmOwner, delayMs = 0): void {
  if (owner.disposed) return;
  clearTimeout(owner.wakeTimer);
  owner.wakeTimer = setTimeout(() => {
    owner.wakeTimer = undefined;
    pumpOwner(owner);
  }, delayMs);
}

function pumpOwner(owner: PrewarmOwner): void {
  if (owner.disposed) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  if (!allowedByConnection()) return;
  if (!owner.queue.length) return;
  if (hasActiveForegroundArt()) {
    schedulePump(owner, 400);
    return;
  }

  const concurrency = owner.queue[0]?.tier === 1 ? WORKER_COUNT : 1;
  while (!owner.disposed && owner.active < concurrency && owner.queue.length) {
    const next = owner.queue.shift()!;
    if (!shouldPrewarmAudioKind(next.kind)) {
      owner.skippedCount++;
      continue;
    }
    owner.active++;
    owner.currentTier = next.tier;
    void (async () => {
      try {
        if (next.tier >= 2) {
          await waitForIdleSlot(owner.controller.signal);
          if (owner.disposed || owner.controller.signal.aborted) return;
          while (!owner.disposed && (hasActiveForegroundArt() || (typeof document !== 'undefined' && document.hidden))) {
            await waitBriefly(350, owner.controller.signal);
          }
        }
        if (owner.disposed || !allowedByConnection()) {
          owner.queue.unshift(next);
          return;
        }
        if (!shouldPrewarmAudioKind(next.kind)) {
          owner.skippedCount++;
          return;
        }
        const ok = await fetchIntoCache(owner, next.url, owner.controller.signal);
        if (owner.disposed) return;
        if (ok) owner.cachedCount++;
        else {
          owner.failedCount++;
          owner.failed.push(next);
        }
      } finally {
        owner.active--;
        if (!owner.disposed && owner.queue.length) {
          schedulePump(owner, next.tier === 1 ? 30 : 120);
        }
      }
    })();
  }
}

/**
 * Start polite, tiered background CacheStorage prewarming for all remaining HD art,
 * portraits, and audio without decoding into GPU VRAM.
 */
export function startAssetPrewarmer(game: Phaser.Game, options?: {force?: boolean}): void {
  if (owners.has(game)) return;
  if (typeof fetch !== 'function') return;
  if (!options?.force) {
    if (import.meta.env.MODE === 'test') return;
    if (import.meta.env.MODE === 'e2e' && new URLSearchParams(globalThis.location?.search ?? '').get('prewarm') !== '1') {
      return;
    }
  }

  const plan = buildPrewarmPlan();
  const controller = new AbortController();
  const onVisible = () => {
    if (typeof document !== 'undefined' && !document.hidden) pumpOwner(owner);
  };
  const onOnline = () => {
    if (owner.disposed) return;
    if (owner.failed.length) {
      owner.queue.push(...owner.failed.splice(0));
      owner.failedCount = 0;
    }
    pumpOwner(owner);
  };
  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('visibilitychange', onVisible);
  }
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('online', onOnline);
  }

  const owner: PrewarmOwner = {
    disposed: false,
    controller,
    plan,
    queue: [...plan],
    failed: [],
    cachedCount: 0,
    skippedCount: 0,
    failedCount: 0,
    active: 0,
    currentTier: 0,
    disposeListeners: () => {
      if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
        document.removeEventListener('visibilitychange', onVisible);
      }
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('online', onOnline);
      }
    },
  };
  owners.set(game, owner);

  const dispose = () => {
    if (owner.disposed) return;
    owner.disposed = true;
    clearTimeout(owner.wakeTimer);
    owner.controller.abort();
    owner.disposeListeners();
    owner.queue.length = 0;
    owner.failed.length = 0;
    if (owners.get(game) === owner) owners.delete(game);
  };
  game.events?.once?.('destroy', dispose);

  const openCaches =
    typeof caches !== 'undefined' && typeof caches.open === 'function'
      ? Promise.all([
          caches.open(IMMUTABLE_ASSET_CACHE).catch(() => undefined),
          caches.open(RUNTIME_ASSET_CACHE).catch(() => undefined),
        ])
      : Promise.resolve([undefined, undefined] as const);

  void openCaches.then(([immutableCache, runtimeCache]) => {
    if (owner.disposed) return;
    owner.immutableCache = immutableCache;
    owner.runtimeCache = runtimeCache;
    schedulePump(owner, 250);
  });
}

export function getAssetPrewarmProgress(game: Phaser.Game): AssetPrewarmProgress {
  const owner = owners.get(game);
  if (!owner) {
    return {total: 0, cached: 0, failed: 0, pending: 0, running: false, tier: 0};
  }
  return {
    total: owner.plan.length,
    cached: owner.cachedCount,
    failed: owner.failedCount,
    pending: Math.max(0, owner.plan.length - owner.cachedCount - owner.failedCount - owner.skippedCount),
    running: owner.active > 0 || owner.queue.length > 0,
    tier: owner.currentTier,
  };
}
