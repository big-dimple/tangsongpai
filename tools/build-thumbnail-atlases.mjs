#!/usr/bin/env node
/**
 * Build deterministic thumbnail sprite atlases for all 72 Joker thumbnails
 * and all 51 Tool/Item thumbnails so BootScene can hydrate every card thumbnail
 * in 2 HTTP requests instead of 123 separate fetches.
 */
import {createHash} from 'node:crypto';
import {mkdir, readdir, readFile, rm, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public', 'assets', 'atlases');

const CELL_W = 128;
const CELL_H = 160;
const COLS = 9;

async function buildAtlas({name, entries}) {
  const sorted = [...entries].sort((a, b) => a.id.localeCompare(b.id));
  const rows = Math.ceil(sorted.length / COLS);
  const width = COLS * CELL_W;
  const height = rows * CELL_H;
  const composites = [];
  const frames = {};

  for (let i = 0; i < sorted.length; i++) {
    const entry = sorted[i];
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    const left = col * CELL_W;
    const top = row * CELL_H;
    const buffer = await readFile(entry.filePath);
    const meta = await sharp(buffer).metadata();
    if (meta.width !== CELL_W || meta.height !== CELL_H) {
      throw new Error(`${name}:${entry.id} expected ${CELL_W}x${CELL_H}, got ${meta.width}x${meta.height}`);
    }
    composites.push({input: buffer, left, top});
    frames[entry.id] = {
      key: entry.key,
      x: left,
      y: top,
      width: CELL_W,
      height: CELL_H,
      sourceSha256: entry.sha256,
    };
  }

  const webpBytes = await sharp({
    create: {
      width,
      height,
      channels: 4,
      background: {r: 243, g: 234, b: 219, alpha: 0},
    },
  })
    .composite(composites)
    .webp({quality: 84, effort: 6, smartSubsample: true})
    .toBuffer();

  const sha256 = createHash('sha256').update(webpBytes).digest('hex');
  const filename = `${name}-${sha256.slice(0, 12)}.webp`;
  await writeFile(path.join(outDir, filename), webpBytes);

  return {
    file: `assets/atlases/${filename}`,
    filename,
    sha256,
    bytes: webpBytes.length,
    width,
    height,
    cellWidth: CELL_W,
    cellHeight: CELL_H,
    cols: COLS,
    rows,
    count: sorted.length,
    frames,
  };
}

async function main() {
  const p08 = JSON.parse(await readFile(path.join(root, 'public/assets/handdrawn-p08/manifest.json'), 'utf8'));
  const tools = JSON.parse(await readFile(path.join(root, 'public/assets/handdrawn-tools/manifest.json'), 'utf8'));

  const jokerEntries = p08.assets
    .filter(a => a.category === 'functional-card')
    .map(a => {
      const thumb = a.outputs.find(o => o.purpose === 'thumbnail');
      if (!thumb) throw new Error(`Missing thumbnail output for joker ${a.id}`);
      return {
        id: a.id,
        key: `p08-joker-${a.id}`,
        filePath: path.join(root, 'public/assets/handdrawn-p08', thumb.path),
        sha256: thumb.sha256,
      };
    });

  const goodsEntries = tools.assets
    .filter(a => a.category === 'tool-card' || a.category === 'item-card')
    .map(a => {
      const thumb = a.outputs.find(o => o.purpose === 'thumbnail');
      if (!thumb) throw new Error(`Missing thumbnail output for goods ${a.domainId}`);
      return {
        id: a.domainId,
        key: `goods-art/${a.domainId}`,
        filePath: path.join(root, 'public/assets/handdrawn-tools', thumb.path),
        sha256: thumb.sha256,
      };
    });

  await mkdir(outDir, {recursive: true});

  const jokers = await buildAtlas({name: 'joker-thumbs', entries: jokerEntries});
  const goods = await buildAtlas({name: 'goods-thumbs', entries: goodsEntries});

  // Remove stale hashed atlas WebPs so only the current build outputs remain.
  const keep = new Set([jokers.filename, goods.filename, 'manifest.json']);
  for (const name of await readdir(outDir)) {
    if (!keep.has(name) && name.endsWith('.webp')) {
      await rm(path.join(outDir, name), {force: true});
    }
  }

  const manifest = {
    schemaVersion: 1,
    jokers: {
      file: jokers.file,
      sha256: jokers.sha256,
      bytes: jokers.bytes,
      width: jokers.width,
      height: jokers.height,
      cellWidth: jokers.cellWidth,
      cellHeight: jokers.cellHeight,
      cols: jokers.cols,
      rows: jokers.rows,
      count: jokers.count,
      frames: jokers.frames,
    },
    goods: {
      file: goods.file,
      sha256: goods.sha256,
      bytes: goods.bytes,
      width: goods.width,
      height: goods.height,
      cellWidth: goods.cellWidth,
      cellHeight: goods.cellHeight,
      cols: goods.cols,
      rows: goods.rows,
      count: goods.count,
      frames: goods.frames,
    },
  };

  await writeFile(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(
    JSON.stringify(
      {
        status: 'OK',
        jokers: {file: jokers.file, count: jokers.count, bytes: jokers.bytes, size: `${jokers.width}x${jokers.height}`},
        goods: {file: goods.file, count: goods.count, bytes: goods.bytes, size: `${goods.width}x${goods.height}`},
        totalBytes: jokers.bytes + goods.bytes,
      },
      null,
      2,
    ),
  );
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
