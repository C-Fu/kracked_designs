import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  IMAGE_EXTS,
  imageSize,
  loadReferenceAssets,
  parseReferenceIndex,
  referenceKind,
  referenceTypeLabel,
  referenceUrl,
  renderReferenceSection,
} from './references.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const realManifest = JSON.parse(readFileSync(join(root, 'mockups.json'), 'utf8'));
const realEntry = (folder) => realManifest.mockups.find((e) => e.folder === folder);

function entry(overrides = {}) {
  return {
    folder: 'demo_ui',
    pages: [{ path: 'index.html', label: 'Main', variant: 'default', default: true }],
    references: [],
    ...overrides,
  };
}

// --- synthetic headers ------------------------------------------------------

function png(w, h) {
  const b = Buffer.alloc(24);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b, 0);
  b.writeUInt32BE(w, 16);
  b.writeUInt32BE(h, 20);
  return b;
}

function jpeg(w, h) {
  const app0 = Buffer.from([0xff, 0xe0, 0x00, 0x10, ...Buffer.alloc(14)]);
  const sof = Buffer.alloc(19);
  sof[0] = 0xff;
  sof[1] = 0xc0;
  sof.writeUInt16BE(17, 2);
  sof[4] = 8;
  sof.writeUInt16BE(h, 5);
  sof.writeUInt16BE(w, 7);
  return Buffer.concat([Buffer.from([0xff, 0xd8]), app0, sof, Buffer.from([0xff, 0xd9])]);
}

function gif(w, h) {
  const b = Buffer.alloc(13);
  b.write('GIF89a', 0, 'latin1');
  b.writeUInt16LE(w, 6);
  b.writeUInt16LE(h, 8);
  return b;
}

function webpVp8(w, h) {
  const b = Buffer.alloc(30);
  b.write('RIFF', 0, 'latin1');
  b.write('WEBP', 8, 'latin1');
  b.write('VP8 ', 12, 'latin1');
  b[23] = 0x9d;
  b[24] = 0x01;
  b[25] = 0x2a;
  b.writeUInt16LE(w, 26);
  b.writeUInt16LE(h, 28);
  return b;
}

function webpVp8l(w, h) {
  const b = Buffer.alloc(25);
  b.write('RIFF', 0, 'latin1');
  b.write('WEBP', 8, 'latin1');
  b.write('VP8L', 12, 'latin1');
  b[20] = 0x2f;
  const wm = w - 1;
  const hm = h - 1;
  b[21] = wm & 0xff;
  b[22] = ((wm >> 8) & 0x3f) | ((hm & 0x3) << 6);
  b[23] = (hm >> 2) & 0xff;
  b[24] = (hm >> 10) & 0x0f;
  return b;
}

function webpVp8x(w, h) {
  const b = Buffer.alloc(30);
  b.write('RIFF', 0, 'latin1');
  b.write('WEBP', 8, 'latin1');
  b.write('VP8X', 12, 'latin1');
  b.writeUIntLE(w - 1, 24, 3);
  b.writeUIntLE(h - 1, 27, 3);
  return b;
}

// --- task 1: one real image reference end-to-end -----------------------------

test('real gundam reference: intrinsic size from the header, encoded folder-relative src, lazy image', async () => {
  const gundam = realEntry('gundam_ui');
  const assets = await loadReferenceAssets(root, realManifest);
  const expected = imageSize(readFileSync(join(root, gundam.references[0])));
  assert.ok(expected && expected.width > 0 && expected.height > 0, 'real header parses');

  const html = renderReferenceSection(gundam, assets);
  assert.ok(html.startsWith('<section class="refs" aria-labelledby="refs-heading">'));
  assert.ok(html.includes('src="references/gundam-household-reference.jpg"'));
  assert.ok(html.includes('alt="gundam-household-reference.jpg"'));
  assert.ok(html.includes('loading="lazy"'));
  assert.ok(html.includes('decoding="async"'));
  assert.ok(html.includes(`width="${expected.width}"`));
  assert.ok(html.includes(`height="${expected.height}"`));
  assert.ok(html.includes('<a class="refs-preview" href="../index.html#/gundam_ui/index.html">Preview the mockup</a>'));
  assert.ok(html.includes('<h2 id="refs-heading">Reference vs mockup</h2>'));
});

test('absence: undefined, null and [] references render the empty string', () => {
  assert.equal(renderReferenceSection(entry({ references: [] })), '');
  assert.equal(renderReferenceSection(entry({ references: null })), '');
  assert.equal(renderReferenceSection(entry({ references: undefined })), '');
  assert.equal(renderReferenceSection(null), '');
  assert.equal(renderReferenceSection(undefined), '');
});

test('reference classification, labels and per-segment URL encoding', () => {
  assert.ok(IMAGE_EXTS.has('.jpg'));
  assert.equal(referenceKind('a/b.png'), 'image');
  assert.equal(referenceKind('a/b.MP4'), 'clip');
  assert.equal(referenceTypeLabel('a/b.mp4'), 'MP4 video');
  assert.equal(referenceTypeLabel('a/b.webm'), 'WEBM video');
  assert.equal(referenceTypeLabel('a/b.pdf'), 'PDF file');
  const url = referenceUrl('cyberpunk_ui', 'cyberpunk_ui/references/threadsdownloader.com_4dd462 (1)_1.mp4');
  assert.equal(url, 'references/threadsdownloader.com_4dd462%20%281%29_1.mp4');
  assert.ok(url.includes('%20') && url.includes('%28') && url.includes('%29'));
  assert.ok(!url.startsWith('/'));
  assert.ok(!url.includes(' '));
});

test('imageSize: PNG and JPEG headers, truncated and unknown buffers return null', () => {
  assert.deepEqual(imageSize(png(640, 480)), { width: 640, height: 480 });
  assert.deepEqual(imageSize(jpeg(1920, 1080)), { width: 1920, height: 1080 });
  assert.equal(imageSize(new Uint8Array(4)), null);
  assert.equal(imageSize(Buffer.from('not an image')), null);
  assert.equal(imageSize(png(640, 480).subarray(0, 10)), null);
  assert.equal(imageSize(jpeg(1920, 1080).subarray(0, 6)), null);
});

test('parseReferenceIndex: exact path -> note, header and separator dropped', () => {
  const notes = parseReferenceIndex(
    [
      '| Path | Status | Intended destination | Notes |',
      '|---|---|---|---|',
      '| `demo_ui/references/a.jpg` | extra | kept | A **nice** note with `code`. |',
      '| `references/wip3out/` (four originals) | not committed | stays | Multi-path cell. |',
    ].join('\n'),
  );
  assert.equal(notes.get('demo_ui/references/a.jpg'), 'A nice note with code.');
  assert.ok(!notes.has('Path'));
  assert.ok(!notes.has(''));
});
