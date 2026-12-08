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

// --- task 2: every reference shape -------------------------------------------

test('imageSize: GIF, WebP (VP8/VP8L/VP8X) and SVG headers, truncated variants return null', () => {
  assert.deepEqual(imageSize(gif(320, 200)), { width: 320, height: 200 });
  assert.deepEqual(imageSize(webpVp8(800, 600)), { width: 800, height: 600 });
  assert.deepEqual(imageSize(webpVp8l(1024, 768)), { width: 1024, height: 768 });
  assert.deepEqual(imageSize(webpVp8x(4096, 1755)), { width: 4096, height: 1755 });
  assert.deepEqual(
    imageSize(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="80"><rect/></svg>')),
    { width: 120, height: 80 },
  );
  assert.deepEqual(imageSize(Buffer.from('<svg viewBox="0 0 32 24"></svg>')), { width: 32, height: 24 });
  assert.deepEqual(imageSize(Buffer.from('<svg width="100%" viewBox="0 0 10 5"></svg>')), { width: 10, height: 5 });
  assert.equal(imageSize(Buffer.from('<svg width="100%"></svg>')), null);

  assert.equal(imageSize(gif(320, 200).subarray(0, 8)), null);
  assert.equal(imageSize(webpVp8(800, 600).subarray(0, 22)), null);
  assert.equal(imageSize(webpVp8l(1024, 768).subarray(0, 21)), null);
  assert.equal(imageSize(webpVp8x(4096, 1755).subarray(0, 26)), null);
  assert.equal(imageSize(Buffer.from('RIFF0000WEBPXXXX00000000')), null);
});

test('real corpus: every non-AVIF image sizes from its header and every reference stays inside its folder', async () => {
  const assets = await loadReferenceAssets(root, realManifest);
  let images = 0;
  for (const theme of realManifest.mockups) {
    for (const refPath of theme.references ?? []) {
      const url = referenceUrl(theme.folder, refPath);
      assert.ok(!url.startsWith('..') && !url.startsWith('/'), `${refPath}: ${url} stays inside ${theme.folder}`);
      assert.ok(!url.includes('\\'), `${refPath}: no backslash`);
      if (referenceKind(refPath) !== 'image') continue;
      const ext = refPath.slice(refPath.lastIndexOf('.')).toLowerCase();
      const size = assets.sizes.get(refPath);
      if (ext === '.avif') {
        assert.equal(size, undefined, `${refPath}: AVIF stays unsized`);
        continue;
      }
      images++;
      assert.ok(size, `${refPath}: sized`);
      assert.ok(Number.isInteger(size.width) && size.width > 0, `${refPath}: width`);
      assert.ok(Number.isInteger(size.height) && size.height > 0, `${refPath}: height`);
    }
  }
  assert.ok(images >= 30, `real corpus has many non-AVIF images (saw ${images})`);
});

test('loadReferenceAssets: real INDEX notes match exact paths only and stay plain text', async () => {
  const { notes } = await loadReferenceAssets(root, realManifest);
  const hp = notes.get('harry_potter_moodboard_ui/references/harry-potter-collage.jpg');
  assert.ok(hp && hp.includes('second collage'), 'harry potter collage note');
  assert.ok(notes.get('yumeroom_ui/references/y2k-bedroom.jpg'), 'yumeroom bedroom note');
  assert.ok(
    notes.get('wipeout_ui/references/wipEout-Omega-Collection07202024-090133-25398.mp4'),
    'wipeout clip note',
  );
  assert.equal(notes.get('harry_potter_moodboard_ui/references/harry-potter-moodboard.jpg'), undefined);
  assert.equal(notes.get('yumeroom_ui/references/y2k-bedroom-source.jpg'), undefined);
  assert.equal(notes.get('references/wip3out/'), undefined, 'multi-path cell never matches');
  for (const note of notes.values()) {
    assert.ok(!note.includes('`') && !note.includes('**'), 'note is plain text');
  }
});

test('clip row: play glyph, encoded href and type badge; no poster or placeholder frame', () => {
  const clip = 'cyberpunk_ui/references/threadsdownloader.com_4dd462 (1)_1.mp4';
  const html = renderReferenceSection(entry({ folder: 'cyberpunk_ui', references: [clip] }));
  assert.ok(html.includes('<a class="ref-open ref-clip"'));
  assert.ok(html.includes('threadsdownloader.com_4dd462%20%281%29_1.mp4'));
  assert.ok(html.includes('<span class="ref-play" aria-hidden="true">&#9654;</span>'));
  assert.ok(html.includes('<span class="ref-type">MP4 video</span>'));
  assert.ok(html.includes('aria-label="Open threadsdownloader.com_4dd462 (1)_1.mp4 reference clip (MP4 video)"'));
  assert.ok(!html.includes('<video'));
  assert.ok(!html.includes('poster='));
});

test('source note: rendered only when an INDEX row matches the exact reference path', async () => {
  const assets = await loadReferenceAssets(root, realManifest);
  const harry = realEntry('harry_potter_moodboard_ui');
  const html = renderReferenceSection(harry, assets);
  assert.equal(html.split('class="ref-source"').length - 1, 1, 'only the collage has a note');
  assert.ok(html.includes('Source: A second collage'));

  const gundamHtml = renderReferenceSection(realEntry('gundam_ui'), assets);
  assert.ok(!gundamHtml.includes('ref-source'), 'no note without a matching INDEX row');
});

test('escaping: a hostile basename is inert in src, alt and aria-label', () => {
  const hostile = 'demo_ui/references/"><img src=x onerror=alert(1)>.png';
  const html = renderReferenceSection(entry({ references: [hostile] }));
  const file = '&quot;&gt;&lt;img src=x onerror=alert(1)&gt;.png';
  assert.ok(!html.includes('<img src=x onerror=alert(1)>'));
  assert.ok(html.includes(`alt="${file}"`));
  assert.ok(html.includes(`aria-label="Open ${file} reference image"`));
  assert.ok(!html.includes('src="references/"><img'));
});

test('determinism: two renders are byte-identical and Map insertion order never changes bytes', () => {
  const references = [
    'demo_ui/references/a.jpg',
    'demo_ui/references/b.mp4',
    'demo_ui/references/c.webp',
  ];
  const e = entry({ references });
  const sizes = new Map([
    ['demo_ui/references/a.jpg', { width: 10, height: 20 }],
    ['demo_ui/references/c.webp', { width: 30, height: 40 }],
  ]);
  const notes = new Map([
    ['demo_ui/references/b.mp4', 'first note'],
    ['demo_ui/references/a.jpg', 'second note'],
  ]);
  const first = renderReferenceSection(e, { notes, sizes });
  assert.equal(renderReferenceSection(e, { notes, sizes }), first);

  const reversed = {
    notes: new Map([...notes.entries()].reverse()),
    sizes: new Map([...sizes.entries()].reverse()),
  };
  assert.equal(renderReferenceSection(e, reversed), first);
});

test('no pages: the preview link is omitted, the heading and list stay', () => {
  const html = renderReferenceSection(
    entry({ pages: [], references: ['demo_ui/references/a.png'] }),
  );
  assert.ok(!html.includes('refs-preview'));
  assert.ok(html.includes('<h2 id="refs-heading">Reference vs mockup</h2>'));
  assert.ok(html.includes('<ul class="ref-list">'));
});

test('AVIF reference renders capped by CSS with no width/height attributes', async () => {
  const assets = await loadReferenceAssets(root, realManifest);
  const teenage = realEntry('teenage_engineering_ui');
  assert.equal(teenage.references.length, 1);
  const html = renderReferenceSection(teenage, assets);
  const img = html.match(/<img[^>]*>/)[0];
  assert.ok(img.includes('.avif'));
  assert.ok(!img.includes('width=') && !img.includes('height='));
});

test('injected sizes are emitted only when they are positive finite numbers', () => {
  const e = entry({ references: ['demo_ui/references/a.png'] });
  const hostile = renderReferenceSection(e, {
    sizes: new Map([['demo_ui/references/a.png', { width: '10" onload="x', height: 20 }]]),
  });
  assert.ok(!hostile.includes('onload'));
  assert.ok(!hostile.includes('width='));
  const good = renderReferenceSection(e, {
    sizes: new Map([['demo_ui/references/a.png', { width: 10, height: 20 }]]),
  });
  assert.ok(good.includes('width="10" height="20"'));
});
