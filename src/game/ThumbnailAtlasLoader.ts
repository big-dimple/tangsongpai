import type Phaser from 'phaser';
import atlasManifest from '../../public/assets/atlases/manifest.json';
import {assetUrl} from './theme';

export interface AtlasFrameEntry {
  key: string;
  x: number;
  y: number;
  width: number;
  height: number;
  sourceSha256: string;
}

export interface AtlasSheetMeta {
  file: string;
  sha256: string;
  bytes: number;
  width: number;
  height: number;
  cellWidth: number;
  cellHeight: number;
  cols: number;
  rows: number;
  count: number;
  frames: Record<string, AtlasFrameEntry>;
}

export interface ThumbnailAtlasManifest {
  schemaVersion: number;
  jokers: AtlasSheetMeta;
  goods: AtlasSheetMeta;
}

export const THUMBNAIL_ATLAS_MANIFEST = atlasManifest as ThumbnailAtlasManifest;

export const THUMBNAIL_ATLAS_URLS: readonly string[] = [
  assetUrl(THUMBNAIL_ATLAS_MANIFEST.jokers.file),
  assetUrl(THUMBNAIL_ATLAS_MANIFEST.goods.file),
];

export interface AtlasLoadProgress {
  loaded: number;
  total: number;
  failed: number;
  status: 'loading' | 'ready' | 'degraded';
}

const STARTER_JOKER_IDS = new Set(['mantangcai', 'b10', 'b03', 'c04', 'c06', 'jiedongfeng']);
const FETCH_TIMEOUT_MS = 12000;
const RETRY_DELAYS_MS = [500, 1500] as const;
const SLICE_BATCH_SIZE = 16;
const MAX_ATLAS_BYTES = 2 * 1024 * 1024;

interface AtlasOwner {
  disposed: boolean;
  controller: AbortController;
  sheetStatus: Record<'jokers' | 'goods', 'idle' | 'loading' | 'ready' | 'failed'>;
  loadedKeys: number;
  totalKeys: number;
  listeners: Set<(progress: AtlasLoadProgress) => void>;
  promise?: Promise<AtlasLoadProgress>;
  cleanupOnline?: () => void;
}

const owners = new WeakMap<Phaser.Game, AtlasOwner>();

function waitAbortable(ms: number, signal: AbortSignal): Promise<void> {
  if (signal.aborted) return Promise.reject(Error('atlas-aborted'));
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer);
      reject(Error('atlas-aborted'));
    };
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal.addEventListener('abort', onAbort, {once: true});
  });
}

function yieldFrame(signal: AbortSignal): Promise<void> {
  if (signal.aborted) return Promise.reject(Error('atlas-aborted'));
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (err?: Error) => {
      if (settled) return;
      settled = true;
      signal.removeEventListener('abort', onAbort);
      if (err) reject(err);
      else resolve();
    };
    const onAbort = () => finish(Error('atlas-aborted'));
    signal.addEventListener('abort', onAbort, {once: true});
    if (typeof requestAnimationFrame === 'function' && typeof document !== 'undefined' && !document.hidden) {
      requestAnimationFrame(() => finish());
    } else {
      setTimeout(() => finish(), 0);
    }
  });
}

async function fetchAtlasBlob(url: string, signal: AbortSignal): Promise<Blob> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
    if (signal.aborted) throw Error('atlas-aborted');
    const attemptController = new AbortController();
    const forwardAbort = () => attemptController.abort();
    signal.addEventListener('abort', forwardAbort, {once: true});
    const timer = setTimeout(() => attemptController.abort(), FETCH_TIMEOUT_MS);
    try {
      const response = await fetch(url, {
        signal: attemptController.signal,
        credentials: 'same-origin',
        priority: 'high',
      });
      if (!response.ok) {
        const retryable = response.status === 408 || response.status === 429 || response.status >= 500;
        throw Object.assign(Error(`atlas-http-${response.status}`), {retryable});
      }
      const declaredLength = Number(response.headers?.get('content-length'));
      if (Number.isFinite(declaredLength) && declaredLength > MAX_ATLAS_BYTES) {
        throw Object.assign(Error('atlas-budget'), {retryable: false});
      }
      const blob = await response.blob();
      if (blob.size <= 0 || blob.size > MAX_ATLAS_BYTES) {
        throw Object.assign(Error('atlas-budget'), {retryable: false});
      }
      return blob;
    } catch (error) {
      lastError = error;
      if (signal.aborted) throw Error('atlas-aborted');
      const retryable = (error as {retryable?: boolean})?.retryable !== false;
      if (!retryable || attempt >= RETRY_DELAYS_MS.length) throw error;
      await waitAbortable(RETRY_DELAYS_MS[attempt], signal);
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort', forwardAbort);
    }
  }
  throw lastError ?? Error('atlas-failed');
}

type DecodedAtlas = {
  source: CanvasImageSource;
  width: number;
  height: number;
  release: () => void;
};

async function decodeAtlasBlob(blob: Blob, signal: AbortSignal): Promise<DecodedAtlas> {
  if (signal.aborted) throw Error('atlas-aborted');
  if (typeof createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(blob);
    if (signal.aborted) {
      bitmap.close();
      throw Error('atlas-aborted');
    }
    return {
      source: bitmap,
      width: bitmap.width,
      height: bitmap.height,
      release: () => bitmap.close(),
    };
  }
  const objectUrl = URL.createObjectURL(blob);
  const image = new Image();
  image.decoding = 'async';
  image.src = objectUrl;
  try {
    await image.decode();
    if (signal.aborted) throw Error('atlas-aborted');
    return {
      source: image,
      width: image.naturalWidth,
      height: image.naturalHeight,
      release: () => {
        image.removeAttribute('src');
        URL.revokeObjectURL(objectUrl);
      },
    };
  } catch (error) {
    image.removeAttribute('src');
    URL.revokeObjectURL(objectUrl);
    throw error;
  }
}

function textureExists(game: Phaser.Game, key: string): boolean {
  return typeof game.textures?.exists === 'function' ? game.textures.exists(key) : false;
}

function registerTileTexture(game: Phaser.Game, key: string, canvas: HTMLCanvasElement): void {
  const textures = game.textures as Phaser.Textures.TextureManager & {
    addCanvas?: (k: string, source: HTMLCanvasElement) => unknown;
    addImage?: (k: string, source: HTMLImageElement) => unknown;
  };
  if (!textures || textureExists(game, key)) return;
  if (typeof textures.addCanvas === 'function') {
    textures.addCanvas(key, canvas);
  } else if (typeof textures.addImage === 'function') {
    textures.addImage(key, canvas as unknown as HTMLImageElement);
  }
}

function orderedSheetFrames(sheetName: 'jokers' | 'goods', sheet: AtlasSheetMeta): AtlasFrameEntry[] {
  const entries = Object.entries(sheet.frames);
  if (sheetName !== 'jokers') return entries.map(([, frame]) => frame);
  const priority: AtlasFrameEntry[] = [];
  const rest: AtlasFrameEntry[] = [];
  for (const [id, frame] of entries) {
    if (STARTER_JOKER_IDS.has(id)) priority.push(frame);
    else rest.push(frame);
  }
  return [...priority, ...rest];
}

function snapshotOwner(game: Phaser.Game, owner: AtlasOwner): AtlasLoadProgress {
  const sheets = [THUMBNAIL_ATLAS_MANIFEST.jokers, THUMBNAIL_ATLAS_MANIFEST.goods];
  let loaded = 0;
  let total = 0;
  for (const sheet of sheets) {
    for (const frame of Object.values(sheet.frames)) {
      total++;
      if (textureExists(game, frame.key)) loaded++;
    }
  }
  owner.loadedKeys = loaded;
  owner.totalKeys = total;
  const statuses = [owner.sheetStatus.jokers, owner.sheetStatus.goods];
  const anyLoading = statuses.some(s => s === 'loading' || s === 'idle');
  const failed = statuses.filter(s => s === 'failed').length;
  const status: AtlasLoadProgress['status'] =
    loaded >= total ? 'ready' : anyLoading ? 'loading' : failed > 0 ? 'degraded' : 'ready';
  return {loaded, total, failed, status};
}

function notifyOwner(game: Phaser.Game, owner: AtlasOwner): AtlasLoadProgress {
  const progress = snapshotOwner(game, owner);
  for (const listener of owner.listeners) {
    try {
      listener(progress);
    } catch {
      /* Presentation listener error cannot break atlas hydration. */
    }
  }
  return progress;
}

async function hydrateSheet(
  game: Phaser.Game,
  owner: AtlasOwner,
  sheetName: 'jokers' | 'goods',
  sheet: AtlasSheetMeta,
): Promise<boolean> {
  if (owner.disposed) return false;
  const frames = orderedSheetFrames(sheetName, sheet);
  const missing = frames.filter(frame => !textureExists(game, frame.key));
  if (!missing.length) {
    owner.sheetStatus[sheetName] = 'ready';
    notifyOwner(game, owner);
    return true;
  }
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    owner.sheetStatus[sheetName] = 'failed';
    notifyOwner(game, owner);
    return false;
  }

  owner.sheetStatus[sheetName] = 'loading';
  notifyOwner(game, owner);

  let decoded: DecodedAtlas | undefined;
  try {
    const blob = await fetchAtlasBlob(assetUrl(sheet.file), owner.controller.signal);
    decoded = await decodeAtlasBlob(blob, owner.controller.signal);
    if (decoded.width !== sheet.width || decoded.height !== sheet.height) {
      throw Object.assign(Error(`atlas-dimensions:${sheetName}:${decoded.width}x${decoded.height}`), {retryable: false});
    }
    let batchCount = 0;
    for (const frame of frames) {
      if (owner.disposed || owner.controller.signal.aborted) return false;
      if (textureExists(game, frame.key)) continue;
      const tile = document.createElement('canvas');
      tile.width = frame.width;
      tile.height = frame.height;
      const ctx = tile.getContext('2d');
      if (!ctx) throw Object.assign(Error('atlas-canvas-2d'), {retryable: false});
      ctx.drawImage(decoded.source, frame.x, frame.y, frame.width, frame.height, 0, 0, frame.width, frame.height);
      registerTileTexture(game, frame.key, tile);
      batchCount++;
      if (batchCount >= SLICE_BATCH_SIZE) {
        batchCount = 0;
        notifyOwner(game, owner);
        await yieldFrame(owner.controller.signal);
      }
    }
    owner.sheetStatus[sheetName] = 'ready';
    notifyOwner(game, owner);
    return true;
  } catch {
    if (!owner.disposed) {
      owner.sheetStatus[sheetName] = 'failed';
      notifyOwner(game, owner);
    }
    return false;
  } finally {
    decoded?.release();
  }
}

function getOrCreateOwner(game: Phaser.Game): AtlasOwner {
  let owner = owners.get(game);
  if (owner) return owner;
  owner = {
    disposed: false,
    controller: new AbortController(),
    sheetStatus: {jokers: 'idle', goods: 'idle'},
    loadedKeys: 0,
    totalKeys: THUMBNAIL_ATLAS_MANIFEST.jokers.count + THUMBNAIL_ATLAS_MANIFEST.goods.count,
    listeners: new Set(),
  };
  owners.set(game, owner);
  const current = owner;
  const dispose = () => {
    if (current.disposed) return;
    current.disposed = true;
    current.controller.abort();
    current.cleanupOnline?.();
    current.cleanupOnline = undefined;
    current.listeners.clear();
    if (owners.get(game) === current) owners.delete(game);
  };
  game.events?.once?.('destroy', dispose);
  return owner;
}

function armOnlineRecovery(game: Phaser.Game, owner: AtlasOwner): void {
  if (owner.disposed || owner.cleanupOnline || typeof window === 'undefined' || typeof window.addEventListener !== 'function') {
    return;
  }
  const onRecover = () => {
    if (owner.disposed) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    const needJokers = owner.sheetStatus.jokers === 'failed';
    const needGoods = owner.sheetStatus.goods === 'failed';
    if (!needJokers && !needGoods) {
      owner.cleanupOnline?.();
      owner.cleanupOnline = undefined;
      return;
    }
    void ensureThumbnailAtlases(game);
  };
  const onVisible = () => {
    if (typeof document !== 'undefined' && !document.hidden) onRecover();
  };
  window.addEventListener('online', onRecover);
  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('visibilitychange', onVisible);
  }
  owner.cleanupOnline = () => {
    window.removeEventListener('online', onRecover);
    if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
      document.removeEventListener('visibilitychange', onVisible);
    }
  };
}

/**
 * Fetch and hydrate all 72 Joker + 51 Goods thumbnails from 2 WebP sprite atlases.
 * Passing `timeoutMs` bounds only the caller's wait; background hydration continues cleanly.
 * If an earlier attempt ended degraded, calling again automatically retries only failed sheets.
 */
export function ensureThumbnailAtlases(
  game: Phaser.Game,
  onProgress?: (progress: AtlasLoadProgress) => void,
  options?: {timeoutMs?: number},
): Promise<AtlasLoadProgress> {
  const owner = getOrCreateOwner(game);
  if (onProgress) owner.listeners.add(onProgress);

  const initial = snapshotOwner(game, owner);
  if (initial.status === 'ready') {
    owner.cleanupOnline?.();
    owner.cleanupOnline = undefined;
    onProgress?.(initial);
    if (onProgress) owner.listeners.delete(onProgress);
    return Promise.resolve(initial);
  }

  if (!owner.promise) {
    const needJokers = owner.sheetStatus.jokers !== 'ready';
    const needGoods = owner.sheetStatus.goods !== 'ready';
    const task = Promise.all([
      needJokers ? hydrateSheet(game, owner, 'jokers', THUMBNAIL_ATLAS_MANIFEST.jokers) : Promise.resolve(true),
      needGoods ? hydrateSheet(game, owner, 'goods', THUMBNAIL_ATLAS_MANIFEST.goods) : Promise.resolve(true),
    ]).then(() => {
      const result = notifyOwner(game, owner);
      if (result.status === 'degraded') {
        // Allow future scene entries or online/visibility events to retry failed sheet(s).
        if (owner.promise === task) owner.promise = undefined;
        armOnlineRecovery(game, owner);
      } else {
        owner.cleanupOnline?.();
        owner.cleanupOnline = undefined;
      }
      return result;
    });
    owner.promise = task;
  } else {
    onProgress?.(initial);
  }

  const fullTask = owner.promise;
  const timeoutMs = options?.timeoutMs;
  const settled =
    timeoutMs !== undefined && Number.isFinite(timeoutMs) && timeoutMs > 0
      ? Promise.race([
          fullTask,
          new Promise<AtlasLoadProgress>(resolve => {
            setTimeout(() => {
              const snap = snapshotOwner(game, owner);
              resolve(snap.status === 'loading' ? {...snap, status: 'degraded'} : snap);
            }, timeoutMs);
          }),
        ])
      : fullTask;

  return settled.finally(() => {
    if (onProgress) owner.listeners.delete(onProgress);
  });
}

export function areThumbnailAtlasesReady(game: Phaser.Game): boolean {
  const sheets = [THUMBNAIL_ATLAS_MANIFEST.jokers, THUMBNAIL_ATLAS_MANIFEST.goods];
  for (const sheet of sheets) {
    for (const frame of Object.values(sheet.frames)) {
      if (!textureExists(game, frame.key)) return false;
    }
  }
  return true;
}
