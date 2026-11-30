import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import type Phaser from 'phaser';
import atlasManifest from '../public/assets/atlases/manifest.json';
import {GOODS_ART} from '../src/game/GoodsArt';
import {JOKER_ART} from '../src/game/jokerArt';

const tick = async (n = 20) => {
  for (let i = 0; i < n; i++) await Promise.resolve();
};

describe('P0: ArtTextureLoading preemption, transient retry & recovery', () => {
  afterEach(() => {
    vi.doUnmock('../src/game/ArtTextureLoading');
    vi.doUnmock('../src/game/DetailArt');
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.resetModules();
    vi.useRealTimers();
  });

  function setupGame() {
    const textures = new Map<string, unknown>();
    const listeners = new Map<string, Set<(...args: any[]) => void>>();
    const emit = (event: string, ...args: any[]) => {
      for (const fn of [...(listeners.get(event) ?? [])]) fn(...args);
    };
    const on = (event: string, fn: (...args: any[]) => void) => {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event)!.add(fn);
    };
    const off = (event: string, fn: (...args: any[]) => void) => {
      listeners.get(event)?.delete(fn);
    };
    vi.stubGlobal(
      'Image',
      class {
        src = '';
        naturalWidth = 128;
        naturalHeight = 160;
        decoding = 'async';
        removeAttribute = vi.fn();
        async decode() {}
      },
    );
    const game = {
      textures: {
        exists: (key: string) => textures.has(key),
        addImage: vi.fn((key: string, image: unknown) => {
          textures.set(key, image);
          emit('addtexture', key, image);
        }),
        addCanvas: vi.fn((key: string, canvas: unknown) => {
          textures.set(key, canvas);
          emit('addtexture', key, canvas);
        }),
        on,
        off,
      },
      events: {once: vi.fn(), off: vi.fn()},
    } as unknown as Phaser.Game;
    return {game, textures, emit};
  }

  it('preempts speculative priority=0 joker warmup when visible priority=2 joker arrives', async () => {
    const {artTransfer, hasActiveForegroundArt} = await import('../src/game/ArtTextureLoading');
    const events: string[] = [];
    const done = new Map<string, () => void>();
    let bg1Calls = 0;
    const bg1 = artTransfer(
      async signal => {
        const id = 'bg1-' + ++bg1Calls;
        events.push(id);
        await new Promise<void>(resolve => {
          done.set(id, resolve);
          signal.addEventListener('abort', () => events.push('yield-' + id), {once: true});
        });
        return id;
      },
      0,
      undefined,
      'joker',
    );
    const bg2 = artTransfer(
      async signal => {
        events.push('bg2');
        await new Promise<void>(resolve => {
          done.set('bg2', resolve);
          signal.addEventListener('abort', () => events.push('yield-bg2'), {once: true});
        });
      },
      0,
      undefined,
      'joker',
    );
    expect(hasActiveForegroundArt()).toBe(false);
    const vis = artTransfer(
      async () => {
        expect(hasActiveForegroundArt()).toBe(true);
        events.push('visible-joker');
      },
      2,
      undefined,
      'joker',
    );
    await vis;
    await tick();
    expect(events).toContain('yield-bg1-1');
    expect(events).toContain('visible-joker');
    expect(events.indexOf('visible-joker')).toBeLessThan(events.indexOf('bg1-2'));
    done.get('bg1-2')?.();
    done.get('bg1-1')?.();
    done.get('bg2')?.();
    await Promise.all([bg1, bg2]);
    expect(hasActiveForegroundArt()).toBe(false);
  });

  it('recovers transient 503 and network errors with bounded backoff while never retrying 404', async () => {
    vi.useFakeTimers();
    const {game, textures} = setupGame();
    let calls = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        if (url === '/missing') return new Response('missing', {status: 404});
        calls++;
        if (calls === 1) return new Response('busy', {status: 503});
        if (calls === 2) throw new TypeError('network drop');
        return new Response(new Blob(['ok']), {headers: {'content-type': 'image/webp'}});
      }),
    );
    const {loadArtTexture} = await import('../src/game/ArtTextureLoading');

    const recovered = loadArtTexture(game, 'p08-joker-b07', '/b07.webp', new AbortController().signal, true);
    await tick();
    await vi.advanceTimersByTimeAsync(400);
    await tick();
    await vi.advanceTimersByTimeAsync(1200);
    await recovered;
    expect(calls).toBe(3);
    expect(textures.has('p08-joker-b07')).toBe(true);

    const fetchMock = vi.mocked(fetch);
    const before404 = fetchMock.mock.calls.length;
    await expect(loadArtTexture(game, 'p08-joker-404', '/missing', new AbortController().signal, true)).rejects.toMatchObject({
      retryable: false,
    });
    await vi.advanceTimersByTimeAsync(5000);
    expect(fetchMock.mock.calls.length).toBe(before404 + 1);
  });

  it('refreshes JokerArtLoading on external addtexture and recovers on online/visibilitychange', async () => {
    vi.useFakeTimers();
    const win = new EventTarget();
    const doc = Object.assign(new EventTarget(), {hidden: false});
    vi.stubGlobal('window', win);
    vi.stubGlobal('document', doc);
    vi.stubGlobal('navigator', {onLine: true});

    const loadMock = vi.fn().mockRejectedValue(Error('network'));
    vi.doMock('../src/game/ArtTextureLoading', () => ({loadArtTexture: loadMock, promoteArtTexture: vi.fn()}));
    const {requestJokerArt, jokerArtLoadState} = await import('../src/game/JokerArtLoading');
    const {jokerArtKey} = await import('../src/game/jokerArt');

    const {game, textures, emit} = setupGame();
    const sceneListeners = new Map<string, Set<() => void>>();
    const scene = {
      game,
      textures: game.textures,
      sys: {settings: {active: true}},
      scene: {isActive: () => true},
      events: {
        once: (name: string, fn: () => void) => {
          if (!sceneListeners.has(name)) sceneListeners.set(name, new Set());
          sceneListeners.get(name)!.add(fn);
        },
        off: (name: string, fn: () => void) => sceneListeners.get(name)?.delete(fn),
      },
    } as unknown as Phaser.Scene;

    const refresh = vi.fn();
    requestJokerArt(scene, ['b07'], refresh);
    await tick();
    await vi.advanceTimersByTimeAsync(300);
    await tick();
    expect(jokerArtLoadState(scene, 'b07').status).toBe('failed');
    expect(loadMock).toHaveBeenCalledTimes(2);

    // Online reconnect triggers automatic recovery
    loadMock.mockResolvedValueOnce(undefined);
    win.dispatchEvent(new Event('online'));
    await tick();
    expect(loadMock).toHaveBeenCalledTimes(3);

    // External addtexture (e.g. from P1 atlas) immediately marks loaded and triggers refresh
    textures.set(jokerArtKey('b07')!, {});
    emit('addtexture', jokerArtKey('b07')!);
    vi.advanceTimersByTime(0);
    expect(jokerArtLoadState(scene, 'b07').status).toBe('loaded');
    expect(refresh).toHaveBeenCalled();

    for (const fn of [...(sceneListeners.get('shutdown') ?? [])]) fn();
  });

  it('ships safe Cloudflare Pages cache headers in public/_headers without poisoning manifests or unhashed assets', () => {
    const headers = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8');
    expect(headers).toContain('/index.html');
    expect(headers).toContain('no-cache');
    expect(headers).toContain('/build-info.json');
    expect(headers).toContain('no-store');
    expect(headers).toContain('/sw.js');
    expect(headers).toContain('/assets/atlases/*.webp');
    expect(headers).toContain('/assets/atlases/manifest.json');
    expect(headers).toContain('! Cache-Control');
    expect(headers).toContain('immutable');
    expect(headers).toContain('max-age=31536000');
    // Broad /assets/* safe SWR default must precede specific immutable overrides and never mark /assets/fonts/* or /assets/atlases/* as immutable.
    expect(headers.indexOf('/assets/*')).toBeLessThan(headers.indexOf('/assets/atlases/*.webp'));
    expect(headers).not.toMatch(/\/assets\/fonts\/\*\s*\n\s*(?:!\s*Cache-Control\s*\n\s*)?Cache-Control:[^\n]*immutable/);
    expect(headers).not.toMatch(/\/assets\/atlases\/\*\s*\n\s*(?:!\s*Cache-Control\s*\n\s*)?Cache-Control:[^\n]*immutable/);
    // Unversioned *.frames.webp must override /assets/handdrawn-p08/cards/*.webp back to SWR (never immutable).
    const cardsIdx = headers.indexOf('/assets/handdrawn-p08/cards/*.webp');
    const framesIdx = headers.indexOf('/assets/handdrawn-p08/cards/*.frames.webp');
    expect(cardsIdx).toBeGreaterThan(-1);
    expect(framesIdx).toBeGreaterThan(cardsIdx);
    const framesBlock = headers.slice(framesIdx).split(/\r?\n\r?\n/)[0];
    expect(framesBlock).toContain('! Cache-Control');
    expect(framesBlock).toContain('stale-while-revalidate');
    expect(framesBlock).not.toContain('immutable');
  });

  it('recovers multi-second thumbnail network blips across 400 -> 1200 -> 2500 -> 5000ms exponential backoff', async () => {
    vi.useFakeTimers();
    const {game, textures} = setupGame();
    let calls = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        calls++;
        if (calls <= 4) return new Response('gateway blip', {status: 502});
        return new Response(new Blob(['ok']), {headers: {'content-type': 'image/webp'}});
      }),
    );
    const {loadArtTexture} = await import('../src/game/ArtTextureLoading');
    const pending = loadArtTexture(game, 'p08-joker-blip', '/blip.webp', new AbortController().signal, true);
    await tick();
    expect(calls).toBe(1);
    await vi.advanceTimersByTimeAsync(400);
    await tick();
    expect(calls).toBe(2);
    await vi.advanceTimersByTimeAsync(1200);
    await tick();
    expect(calls).toBe(3);
    await vi.advanceTimersByTimeAsync(2500);
    await tick();
    expect(calls).toBe(4);
    await vi.advanceTimersByTimeAsync(5000);
    await pending;
    expect(calls).toBe(5);
    expect(textures.has('p08-joker-blip')).toBe(true);
  });

  it('recovers HD DetailArt transient 5xx/network failures across 500 -> 1500 -> 3500ms, honors 12s fetch deadline, never retries 404, and aborts during backoff cleanly', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('createImageBitmap', async () => ({width: 615, height: 768, close: vi.fn()}));
    let okCalls = 0;
    let missingCalls = 0;
    let abortCalls = 0;
    let slowFinish!: (r: Response) => void;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        if (url === '/hd-slow') {
          return new Promise<Response>(resolve => {
            slowFinish = resolve;
          });
        }
        if (url === '/hd-transient') {
          okCalls++;
          if (okCalls === 1) return new Response('busy', {status: 503});
          if (okCalls === 2) throw new TypeError('network blip');
          if (okCalls === 3) return new Response('rate limit', {status: 429});
          return new Response(new Blob(['hd-ok']), {headers: {'content-type': 'image/webp'}});
        }
        if (url === '/hd-404') {
          missingCalls++;
          return new Response('missing', {status: 404});
        }
        abortCalls++;
        return new Response('busy', {status: 503});
      }),
    );
    const {detailArt} = await import('../src/game/DetailArt');

    // Slow 7-second HD transfer succeeds within the 12s DEADLINE_MS (no premature 6s abort)
    const slow = detailArt('/hd-slow', true);
    await tick();
    await vi.advanceTimersByTimeAsync(7500);
    slowFinish(new Response(new Blob(['hd-slow-ok']), {headers: {'content-type': 'image/webp'}}));
    await expect(slow).resolves.toMatch(/^blob:/);

    const recovered = detailArt('/hd-transient', true);
    await tick();
    expect(okCalls).toBe(1);
    await vi.advanceTimersByTimeAsync(500);
    await tick();
    expect(okCalls).toBe(2);
    await vi.advanceTimersByTimeAsync(1500);
    await tick();
    expect(okCalls).toBe(3);
    await vi.advanceTimersByTimeAsync(3500);
    await expect(recovered).resolves.toMatch(/^blob:/);
    expect(okCalls).toBe(4);

    await expect(detailArt('/hd-404', true)).rejects.toMatchObject({
      message: 'detail-image-unavailable',
      retryable: false,
    });
    await vi.advanceTimersByTimeAsync(5000);
    expect(missingCalls).toBe(1);

    const controller = new AbortController();
    const aborted = expect(detailArt('/hd-abort-backoff', true, controller.signal)).rejects.toThrow('detail-image-aborted');
    await tick();
    expect(abortCalls).toBe(1);
    controller.abort();
    await aborted;
    await vi.advanceTimersByTimeAsync(5000);
    expect(abortCalls).toBe(1);
  });

  it('auto-retries progressiveArt HD modal on retryable failures with 1000 -> 2500 -> 6000ms backoff and stops cleanly on close', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('createImageBitmap', async () => ({width: 615, height: 768, close: vi.fn()}));
    vi.stubGlobal(
      'Image',
      class {
        src = '';
        naturalWidth = 615;
        naturalHeight = 768;
        onerror: (() => void) | null = null;
        removeAttribute = vi.fn();
        async decode() {}
      },
    );
    const controls: {className: string; textContent: string; hidden: boolean; onclick: (() => void) | null; setAttribute: ReturnType<typeof vi.fn>}[] = [];
    vi.stubGlobal('document', {
      createElement: () => ({className: '', textContent: '', hidden: false, onclick: null, setAttribute: vi.fn()}),
    });
    vi.stubGlobal('navigator', {onLine: true});
    const frame = {append: (...nodes: typeof controls) => controls.push(...nodes)} as unknown as HTMLElement;
    const image = {src: '/thumb.webp'} as HTMLImageElement;

    let attempts = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        attempts++;
        // First 8 calls fail (exhausting initial detailArt() [500, 1500, 3500] + first progressiveArt 1000ms retry);
        // 9th call (second progressiveArt 2500ms backoff) succeeds!
        if (attempts <= 8) return new Response('outage', {status: 503});
        return {
          ok: true,
          headers: new Headers({'content-type': 'image/webp'}),
          blob: async () => new Blob(['hd-recovered']),
        } as unknown as Response;
      }),
    );

    const {progressiveArt} = await import('../src/game/DetailArt');
    const ready = vi.fn();
    const stop = progressiveArt(frame, image, '/hd-modal', ready);
    // Exhaust initial detailArt() inline retries [500, 1500, 3500]
    await tick();
    await vi.advanceTimersByTimeAsync(500);
    await tick();
    await vi.advanceTimersByTimeAsync(1500);
    await tick();
    await vi.advanceTimersByTimeAsync(3500);
    await tick();
    expect(attempts).toBe(4);
    expect(controls[1].hidden).toBe(false);

    // 1st progressiveArt auto-retry fires at +1000ms and exhausts its inline retries
    await vi.advanceTimersByTimeAsync(1000);
    await tick();
    await vi.advanceTimersByTimeAsync(500);
    await tick();
    await vi.advanceTimersByTimeAsync(1500);
    await tick();
    await vi.advanceTimersByTimeAsync(3500);
    await tick();
    expect(attempts).toBe(8);
    expect(ready).not.toHaveBeenCalled();

    // 2nd progressiveArt auto-retry fires at +2500ms and recovers HD automatically
    await vi.advanceTimersByTimeAsync(2500);
    await tick(40);
    expect(attempts).toBe(9);
    expect(ready).toHaveBeenCalledOnce();
    expect(image.src).toMatch(/^blob:/);
    expect(controls[1].hidden).toBe(true);
    stop();

    // Closing while backoff timer is armed cancels future retries cleanly
    const beforeClose = attempts;
    vi.stubGlobal('fetch', vi.fn(async () => {
      attempts++;
      return new Response('outage', {status: 503});
    }));
    const stop2 = progressiveArt(frame, image, '/hd-modal-close', vi.fn());
    await tick();
    await vi.advanceTimersByTimeAsync(500);
    await tick();
    await vi.advanceTimersByTimeAsync(1500);
    await tick();
    await vi.advanceTimersByTimeAsync(3500);
    await tick();
    expect(attempts).toBe(beforeClose + 4);
    stop2();
    await vi.advanceTimersByTimeAsync(15000);
    expect(attempts).toBe(beforeClose + 4);
  });

  it('retries GoodsArtLoading transiently with bounded 1000 -> 2500 -> 6000ms exponential backoff and cleans up on shutdown', async () => {
    vi.useFakeTimers();
    const {game, textures} = setupGame();
    let calls = 0;
    const loadMock = vi.fn(async (_g: Phaser.Game, key: string) => {
      calls++;
      if (calls <= 3) throw new Error('network');
      textures.set(key, {width: 128, height: 160});
    });
    vi.doMock('../src/game/ArtTextureLoading', () => ({loadArtTexture: loadMock, promoteArtTexture: vi.fn()}));
    const {requestGoodsArt, goodsArtLoadState} = await import('../src/game/GoodsArtLoading');

    const sceneListeners = new Map<string, Set<() => void>>();
    const scene = {
      game,
      textures: game.textures,
      events: {
        once: (name: string, fn: () => void) => {
          if (!sceneListeners.has(name)) sceneListeners.set(name, new Set());
          sceneListeners.get(name)!.add(fn);
        },
        off: (name: string, fn: () => void) => sceneListeners.get(name)?.delete(fn),
      },
    } as unknown as Phaser.Scene;

    const refresh = vi.fn();
    requestGoodsArt(scene, 'T12', '/t12.webp', refresh);
    await tick();
    expect(calls).toBe(1);
    expect(goodsArtLoadState(scene, 'T12').status).toBe('failed');

    await vi.advanceTimersByTimeAsync(1000);
    await tick();
    expect(calls).toBe(2);
    await vi.advanceTimersByTimeAsync(2500);
    await tick();
    expect(calls).toBe(3);
    await vi.advanceTimersByTimeAsync(6000);
    await tick();
    expect(calls).toBe(4);
    expect(goodsArtLoadState(scene, 'T12').status).toBe('loaded');

    // Non-retryable 404 never schedules exponential backoff retries
    loadMock.mockRejectedValue(Object.assign(new Error('art-http-404'), {retryable: false}));
    requestGoodsArt(scene, 'T08', '/t08.webp', refresh);
    await tick();
    const after404 = loadMock.mock.calls.length;
    await vi.advanceTimersByTimeAsync(15000);
    expect(loadMock.mock.calls.length).toBe(after404);

    for (const fn of [...(sceneListeners.get('shutdown') ?? [])]) fn();
  });

  it('retries ShopJokerGalleryArt with bounded 1000 -> 2500 -> 6000ms exponential backoff and stops after budget or shutdown', async () => {
    vi.useFakeTimers();
    let detailCalls = 0;
    const detailMock = vi.fn(async () => {
      detailCalls++;
      if (detailCalls <= 3) throw Object.assign(new Error('detail-image-unavailable'), {retryable: true});
      return 'blob:recovered-hd';
    });
    const decodeMock = vi.fn(async () => ({naturalWidth: 615, naturalHeight: 768}));
    vi.doMock('../src/game/DetailArt', () => ({
      detailArt: detailMock,
      decodeArtImage: decodeMock,
      invalidateArt: vi.fn(),
      observeDecodedArt: vi.fn(() => () => {}),
    }));
    const {requestShopGalleryArt, shopJokerPictureKey} = await import('../src/game/ShopJokerGalleryArt');

    const textures = new Map<string, unknown>();
    const sceneListeners = new Map<string, Set<() => void>>();
    const scene = {
      textures: {
        exists: (k: string) => textures.has(k),
        addImage: (k: string, img: unknown) => textures.set(k, img),
        remove: (k: string) => textures.delete(k),
      },
      sys: {settings: {active: true}},
      events: {
        once: (name: string, fn: () => void) => {
          if (!sceneListeners.has(name)) sceneListeners.set(name, new Set());
          sceneListeners.get(name)!.add(fn);
        },
        off: (name: string, fn: () => void) => sceneListeners.get(name)?.delete(fn),
      },
    } as unknown as Phaser.Scene;

    const refresh = vi.fn();
    requestShopGalleryArt(scene, ['b07'], refresh);
    await tick();
    expect(detailCalls).toBe(1);

    await vi.advanceTimersByTimeAsync(1000);
    await tick();
    expect(detailCalls).toBe(2);

    await vi.advanceTimersByTimeAsync(2500);
    await tick();
    expect(detailCalls).toBe(3);

    await vi.advanceTimersByTimeAsync(6000);
    await tick();
    expect(detailCalls).toBe(4);
    expect(shopJokerPictureKey(scene, 'b07', {width: 288, height: 360})).toBe('shop-joker-detail/b07');
    expect(refresh).toHaveBeenCalledOnce();

    // Non-retryable detail failure never auto-retries
    detailMock.mockRejectedValue(Object.assign(new Error('detail-image-unavailable'), {retryable: false}));
    requestShopGalleryArt(scene, ['c05'], refresh);
    await tick();
    const afterPerm = detailMock.mock.calls.length;
    await vi.advanceTimersByTimeAsync(15000);
    expect(detailMock.mock.calls.length).toBe(afterPerm);

    for (const fn of [...(sceneListeners.get('shutdown') ?? [])]) fn();
  });
});

describe('P1: Thumbnail atlases integrity and runtime hydration', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it('pins all 72 Joker and 51 Goods thumbnails and sourceSha256 hashes inside the generated WebP atlases', () => {
    expect(atlasManifest.jokers.count).toBe(72);
    expect(atlasManifest.goods.count).toBe(51);
    expect(Object.keys(atlasManifest.jokers.frames).sort()).toEqual(JOKER_ART.map(j => j.id).sort());
    expect(Object.keys(atlasManifest.goods.frames).sort()).toEqual(GOODS_ART.map(g => g.domainId).sort());

    const p08 = JSON.parse(readFileSync(new URL('../public/assets/handdrawn-p08/manifest.json', import.meta.url), 'utf8'));
    for (const asset of p08.assets.filter((a: {category: string}) => a.category === 'functional-card')) {
      const thumb = asset.outputs.find((o: {purpose: string}) => o.purpose === 'thumbnail');
      const frame = (atlasManifest.jokers.frames as Record<string, {sourceSha256: string}>)[asset.id];
      expect(frame?.sourceSha256, `stale joker atlas frame for ${asset.id}`).toBe(thumb.sha256);
    }
    for (const asset of GOODS_ART) {
      const thumb = asset.outputs.find(o => o.purpose === 'thumbnail')!;
      const frame = (atlasManifest.goods.frames as Record<string, {sourceSha256: string}>)[asset.domainId];
      expect(frame?.sourceSha256, `stale goods atlas frame for ${asset.domainId}`).toBe(thumb.sha256);
    }

    for (const sheet of [atlasManifest.jokers, atlasManifest.goods]) {
      const bytes = readFileSync(new URL('../public/' + sheet.file, import.meta.url));
      expect(bytes.length).toBe(sheet.bytes);
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(sheet.sha256);
    }
  });

  it('hydrates all 123 textures from 2 HTTP atlas requests and retries degraded sheets on online or later call', async () => {
    const win = new EventTarget();
    vi.stubGlobal('window', win);
    vi.stubGlobal('document', Object.assign(new EventTarget(), {
      hidden: true,
      createElement: () => ({
        width: 0,
        height: 0,
        getContext: () => ({drawImage: vi.fn()}),
      }),
    }));
    vi.stubGlobal('createImageBitmap', async (blob: Blob) => {
      const text = await blob.text();
      const [w, h] = text.split('x').map(Number);
      return {width: w, height: h, close: vi.fn()};
    });

    let failGoodsOnce = true;
    const fetchMock = vi.fn(async (url: string) => {
      if (url.includes('goods-thumbs') && failGoodsOnce) {
        return new Response('offline', {status: 404});
      }
      const meta = url.includes('joker-thumbs') ? atlasManifest.jokers : atlasManifest.goods;
      return new Response(new Blob([`${meta.width}x${meta.height}`]), {
        status: 200,
        headers: {'content-type': 'image/webp'},
      });
    });
    vi.stubGlobal('fetch', fetchMock);

    const textures = new Map<string, unknown>();
    const game = {
      textures: {
        exists: (key: string) => textures.has(key),
        addCanvas: vi.fn((key: string, canvas: unknown) => textures.set(key, canvas)),
      },
      events: {once: vi.fn()},
    } as unknown as Phaser.Game;

    const {ensureThumbnailAtlases, areThumbnailAtlasesReady} = await import('../src/game/ThumbnailAtlasLoader');
    const first = await ensureThumbnailAtlases(game);
    expect(first.loaded).toBe(72);
    expect(first.total).toBe(123);
    expect(first.status).toBe('degraded');
    expect(areThumbnailAtlasesReady(game)).toBe(false);

    // Calling ensureThumbnailAtlases again after transient failure retries ONLY the failed goods sheet (no online event needed)
    failGoodsOnce = false;
    const callsBeforeRetry = fetchMock.mock.calls.length;
    const second = await ensureThumbnailAtlases(game);
    expect(second.status).toBe('ready');
    expect(second.loaded).toBe(123);
    expect(areThumbnailAtlasesReady(game)).toBe(true);
    expect(fetchMock.mock.calls.length).toBe(callsBeforeRetry + 1);
    expect(textures.size).toBe(123);
  });
});

describe('P2: Service Worker and tiered CacheStorage AssetPrewarmer', () => {
  beforeEach(() => {
    vi.resetModules();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('ships a valid lightweight Service Worker with immutable cache-first, waitUntil, and Range pass-through', () => {
    const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
    expect(sw).toContain("const IMMUTABLE_CACHE = 'tangsongpai-immutable-v1'");
    expect(sw).toContain("const RUNTIME_CACHE = 'tangsongpai-runtime-v1'");
    expect(sw).toContain("request.headers.has('range')");
    expect(sw).toContain('event.waitUntil(safeCachePut(');
    expect(sw).toContain("url.pathname.endsWith('/manifest.json')");
    expect(sw).toContain('build-info');
    expect(sw).toContain('cacheFirst');
    expect(sw).toContain('networkFirst');
  });

  it('classifies immutable vs runtime cache buckets identically to public/sw.js', async () => {
    const {classifyAssetCache, IMMUTABLE_ASSET_CACHE, RUNTIME_ASSET_CACHE} = await import('../src/game/AssetPrewarmer');
    expect(classifyAssetCache('https://pai.test/assets/atlases/joker-thumbs-4cc6504dc57d.webp')).toBe(IMMUTABLE_ASSET_CACHE);
    expect(classifyAssetCache('https://pai.test/assets/handdrawn-tools/tool-t08-v3-547bc946c900.thumbnail.webp')).toBe(IMMUTABLE_ASSET_CACHE);
    expect(classifyAssetCache('https://pai.test/assets/handdrawn-p08/cards/a03.detail.webp?v=abc123456789')).toBe(IMMUTABLE_ASSET_CACHE);
    expect(classifyAssetCache('https://pai.test/assets/audio/foley-v1/card-fan-1.ogg?v=abc123456789')).toBe(IMMUTABLE_ASSET_CACHE);
    expect(classifyAssetCache('https://pai.test/assets/index-DlUjkOkO.js')).toBe(IMMUTABLE_ASSET_CACHE);
    // Unhashed manifests, fonts, court faces, gif previews, coin sprites, and unversioned audio stay in RUNTIME_CACHE
    expect(classifyAssetCache('https://pai.test/assets/atlases/manifest.json')).toBe(RUNTIME_ASSET_CACHE);
    expect(classifyAssetCache('https://pai.test/assets/fonts/ui/xiaowei.woff2')).toBe(RUNTIME_ASSET_CACHE);
    expect(classifyAssetCache('https://pai.test/assets/handdrawn-p08/court/j.webp')).toBe(RUNTIME_ASSET_CACHE);
    expect(classifyAssetCache('https://pai.test/assets/handdrawn-p08/cards/a06.preview.gif')).toBe(RUNTIME_ASSET_CACHE);
    expect(classifyAssetCache('https://pai.test/assets/handdrawn-p08/cards/a06.frames.webp')).toBe(RUNTIME_ASSET_CACHE);
    expect(classifyAssetCache('https://pai.test/assets/effects/coin-reward/coin-reward-handdrawn.webp')).toBe(RUNTIME_ASSET_CACHE);
    expect(classifyAssetCache('https://pai.test/assets/audio/high-multiplier/low-fire-v2.mp3')).toBe(RUNTIME_ASSET_CACHE);
  });

  it('builds a deduplicated 3-tier prewarm plan covering atlases, HD details, portraits and audio', async () => {
    const {buildPrewarmPlan} = await import('../src/game/AssetPrewarmer');
    const plan = buildPrewarmPlan();
    expect(plan.length).toBeGreaterThan(250);
    expect(new Set(plan.map(item => item.url)).size).toBe(plan.length);
    expect(plan.every(item => !item.url.startsWith('data:'))).toBe(true);
    const tier1 = plan.filter(item => item.tier === 1);
    const tier2 = plan.filter(item => item.tier === 2);
    const tier3 = plan.filter(item => item.tier === 3);
    expect(tier1.some(i => i.url.includes('assets/atlases/'))).toBe(true);
    expect(tier2.some(i => i.url.includes('.detail.webp'))).toBe(true);
    expect(tier3.some(i => i.url.includes('assets/audio/'))).toBe(true);
    // Strict tier ordering: all tier 1 precede tier 2 which precede tier 3
    for (let i = 1; i < plan.length; i++) {
      expect(plan[i].tier).toBeGreaterThanOrEqual(plan[i - 1].tier);
    }
  });

  it('routes prewarmed assets into matching immutable/runtime caches without creating GPU Image decodes', async () => {
    vi.useFakeTimers();
    const stores = new Map<string, Map<string, Response>>();
    const openCache = vi.fn(async (name: string) => {
      if (!stores.has(name)) stores.set(name, new Map());
      const map = stores.get(name)!;
      return {
        match: vi.fn(async (url: string) => map.get(url)),
        put: vi.fn(async (url: string, res: Response) => {
          map.set(url, res);
        }),
      };
    });
    const imageCtor = vi.fn();
    vi.stubGlobal('Image', imageCtor);
    vi.stubGlobal('caches', {open: openCache});
    vi.stubGlobal('document', Object.assign(new EventTarget(), {hidden: false, baseURI: 'https://pai.test/'}));
    vi.stubGlobal('window', new EventTarget());
    vi.stubGlobal('navigator', {onLine: true, connection: {}});
    const fetchMock = vi.fn(async () => new Response('bytes', {status: 200}));
    vi.stubGlobal('fetch', fetchMock);

    const destroyListeners: (() => void)[] = [];
    const game = {
      events: {once: (_e: string, fn: () => void) => destroyListeners.push(fn)},
    } as unknown as Phaser.Game;

    const {startAssetPrewarmer, getAssetPrewarmProgress, IMMUTABLE_ASSET_CACHE, RUNTIME_ASSET_CACHE} = await import(
      '../src/game/AssetPrewarmer'
    );
    startAssetPrewarmer(game, {force: true});
    await tick();
    await vi.advanceTimersByTimeAsync(900);
    await tick();

    const snap = getAssetPrewarmProgress(game);
    expect(snap.cached).toBeGreaterThan(2);
    expect(stores.get(IMMUTABLE_ASSET_CACHE)?.size ?? 0).toBeGreaterThan(0);
    expect(stores.get(RUNTIME_ASSET_CACHE)?.size ?? 0).toBeGreaterThan(0);
    expect(imageCtor).not.toHaveBeenCalled();

    destroyListeners.forEach(fn => fn());
    vi.useRealTimers();
  });

  it('skips Tier 3 audio prewarming when user has muted AudioEngine', async () => {
    vi.useFakeTimers();
    const {AudioEngine} = await import('../src/audio/AudioEngine');
    const prevMuted = AudioEngine.shared.muted;
    AudioEngine.shared.muted = true;
    const fetchedUrls: string[] = [];
    vi.stubGlobal('caches', undefined);
    vi.stubGlobal('document', Object.assign(new EventTarget(), {hidden: false, baseURI: 'https://pai.test/'}));
    vi.stubGlobal('window', new EventTarget());
    vi.stubGlobal('navigator', {onLine: true, connection: {}});
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        fetchedUrls.push(url);
        return new Response('ok', {status: 200});
      }),
    );

    const destroyListeners: (() => void)[] = [];
    const game = {
      events: {once: (_e: string, fn: () => void) => destroyListeners.push(fn)},
    } as unknown as Phaser.Game;

    try {
      const {startAssetPrewarmer, buildPrewarmPlan} = await import('../src/game/AssetPrewarmer');
      const totalNonAudio = buildPrewarmPlan().filter(item => item.tier < 3).length;
      expect(totalNonAudio).toBeGreaterThan(150);
      startAssetPrewarmer(game, {force: true});
      // Advance far enough to drain the entire queue
      for (let i = 0; i < 400; i++) {
        await vi.advanceTimersByTimeAsync(250);
      }
      expect(fetchedUrls.length).toBeGreaterThan(0);
      expect(fetchedUrls.some(url => url.includes('/assets/audio/'))).toBe(false);
    } finally {
      destroyListeners.forEach(fn => fn());
      AudioEngine.shared.muted = prevMuted;
      vi.useRealTimers();
    }
  });
});
