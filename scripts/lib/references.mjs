/**
 * Reference metadata for the per-theme variants page (CATL-13).
 *
 * Pure render functions plus one async loader: `renderReferenceSection`
 * turns a manifest entry and injected `{ notes, sizes }` into the approved
 * static markup, while `loadReferenceAssets` is the only export that
 * touches disk. No dependency, no image decoder: intrinsic sizes come from
 * a handful of header reads.
 */

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { esc } from './html.mjs';

/** Image extensions the section treats as pictures rather than clips. */
export const IMAGE_EXTS = Object.freeze(
  new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif', '.svg']),
);

/** Extensions badged as video; every other clip is a generic file. */
const VIDEO_EXTS = new Set(['.mp4', '.webm', '.mov', '.m4v', '.ogv']);

function extOf(refPath) {
  return path.posix.extname(String(refPath ?? '')).toLowerCase();
}

/** 'image' when the extension is an image, else 'clip'. */
export function referenceKind(refPath) {
  return IMAGE_EXTS.has(extOf(refPath)) ? 'image' : 'clip';
}

/** Uppercase extension badge: '{EXT} video' or '{EXT} file'. */
export function referenceTypeLabel(refPath) {
  const ext = extOf(refPath);
  const upper = ext.replace('.', '').toUpperCase();
  return VIDEO_EXTS.has(ext) ? `${upper} video` : `${upper} file`;
}

/** encodeURIComponent plus the sub-delims it leaves bare (' ( ) ! *). */
function encodeSegment(segment) {
  return encodeURIComponent(segment).replace(
    /[!'()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

/**
 * The reference path relative to its theme folder, each segment
 * percent-encoded and re-joined. Never starts with '/' or '..' for a
 * manifest-validated path inside the folder.
 */
export function referenceUrl(folder, refPath) {
  const rel = path.posix.relative(
    String(folder ?? '').replace(/\\/g, '/'),
    String(refPath ?? '').replace(/\\/g, '/'),
  );
  return rel.split('/').map(encodeSegment).join('/');
}

// --- intrinsic image sizing -------------------------------------------------

function toBuffer(bytes) {
  if (Buffer.isBuffer(bytes)) return bytes;
  try {
    return Buffer.from(bytes);
  } catch {
    return null;
  }
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function pngSize(b) {
  if (b.length < 24) return null;
  for (let i = 0; i < PNG_SIGNATURE.length; i++) {
    if (b[i] !== PNG_SIGNATURE[i]) return null;
  }
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}

function jpegSize(b) {
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 4 <= b.length) {
    if (b[offset] !== 0xff) {
      offset++;
      continue;
    }
    let marker = b[offset + 1];
    if (marker === 0xff) {
      offset++;
      continue;
    }
    // Standalone markers carry no length field.
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2;
      continue;
    }
    if (marker === 0xd9 || marker === 0xda) return null; // end/scan without SOF
    if (offset + 4 > b.length) return null;
    const length = b.readUInt16BE(offset + 2);
    if (length < 2) return null;
    const isSof =
      marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (isSof) {
      if (offset + 9 > b.length) return null;
      return { width: b.readUInt16BE(offset + 7), height: b.readUInt16BE(offset + 5) };
    }
    offset += 2 + length;
  }
  return null;
}

function gifSize(b) {
  if (b.length < 10) return null;
  const signature = b.toString('latin1', 0, 6);
  if (signature !== 'GIF87a' && signature !== 'GIF89a') return null;
  return { width: b.readUInt16LE(6), height: b.readUInt16LE(8) };
}

function webpSize(b) {
  if (b.length < 20) return null;
  if (b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WEBP') return null;
  const chunk = 12; // fourcc offset; the chunk payload starts at chunk + 8
  const fourcc = b.toString('latin1', chunk, chunk + 4);
  if (fourcc === 'VP8 ') {
    if (b.length < chunk + 18) return null;
    return { width: b.readUInt16LE(chunk + 14) & 0x3fff, height: b.readUInt16LE(chunk + 16) & 0x3fff };
  }
  if (fourcc === 'VP8L') {
    if (b.length < chunk + 13 || b[chunk + 8] !== 0x2f) return null;
    const width = 1 + (((b[chunk + 10] & 0x3f) << 8) | b[chunk + 9]);
    const height =
      1 + (((b[chunk + 12] & 0x0f) << 10) | (b[chunk + 11] << 2) | ((b[chunk + 10] & 0xc0) >> 6));
    return { width, height };
  }
  if (fourcc === 'VP8X') {
    if (b.length < chunk + 18) return null;
    return { width: 1 + b.readUIntLE(chunk + 12, 3), height: 1 + b.readUIntLE(chunk + 15, 3) };
  }
  return null;
}

function svgSize(b) {
  const text = b.toString('utf8');
  const tag = text.match(/<svg\b[^>]*>/i);
  if (!tag) return null;
  const attrs = tag[0];
  const attr = (name) => {
    const m = attrs.match(new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, 'i'));
    return m ? m[1] : null;
  };
  const numeric = (value) => {
    if (value === null) return null;
    const m = value.trim().match(/^(\d+(?:\.\d+)?)\s*(?:px)?$/);
    return m ? Number.parseFloat(m[1]) : null;
  };
  const width = numeric(attr('width'));
  const height = numeric(attr('height'));
  if (width !== null && height !== null && width > 0 && height > 0) return { width, height };
  const viewBox = attr('viewBox');
  if (viewBox) {
    const parts = viewBox.trim().split(/[\s,]+/).map(Number);
    if (parts.length === 4 && parts.every((n) => Number.isFinite(n))) {
      const vbWidth = parts[2];
      const vbHeight = parts[3];
      if (vbWidth > 0 && vbHeight > 0) return { width: vbWidth, height: vbHeight };
    }
  }
  return null;
}

/**
 * Intrinsic { width, height } from an image header, or null when the
 * format is unknown, the bytes are truncated, or either dimension is
 * missing. Accepts Buffer or Uint8Array and never throws.
 */
export function imageSize(bytes) {
  const b = toBuffer(bytes);
  if (!b) return null;
  return pngSize(b) ?? jpegSize(b) ?? gifSize(b) ?? webpSize(b) ?? svgSize(b);
}

// --- references/INDEX.md ----------------------------------------------------

/**
 * Parse the reference index table into a Map of exact path -> note.
 * Only rows starting with '|' count; the header and separator rows are
 * dropped. The note is the 4th cell with backticks removed, bold markers
 * unwrapped and whitespace collapsed.
 */
export function parseReferenceIndex(markdown) {
  const notes = new Map();
  for (const raw of String(markdown ?? '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line.startsWith('|')) continue;
    const cells = line
      .split('|')
      .slice(1, -1)
      .map((cell) => cell.trim());
    if (cells.length < 4) continue;
    if (cells[0] === 'Path') continue;
    if (cells.every((cell) => cell === '' || /^:?-{3,}:?$/.test(cell))) continue;
    const refPath = cells[0].replace(/^`+/, '').replace(/`+$/, '');
    const note = cells[3]
      .replace(/`/g, '')
      .replace(/\*\*/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (refPath && note) notes.set(refPath, note);
  }
  return notes;
}

/**
 * Read the reference index notes and every image reference's intrinsic
 * size. Unreadable or unknown-format files are skipped silently; the
 * result is { notes: Map, sizes: Map } keyed by manifest POSIX path.
 */
export async function loadReferenceAssets(rootDir, manifest) {
  const notes = new Map();
  try {
    const text = await readFile(path.join(rootDir, 'references', 'INDEX.md'), 'utf8');
    for (const [refPath, note] of parseReferenceIndex(text)) notes.set(refPath, note);
  } catch {
    // No INDEX.md: every reference legitimately renders without a note.
  }

  const sizes = new Map();
  for (const entry of manifest?.mockups ?? []) {
    for (const refPath of entry?.references ?? []) {
      if (!IMAGE_EXTS.has(extOf(refPath))) continue;
      let bytes;
      try {
        bytes = await readFile(path.join(rootDir, refPath));
      } catch {
        continue;
      }
      const size = imageSize(bytes);
      if (size) sizes.set(refPath, size);
    }
  }
  return { notes, sizes };
}

// --- section rendering ------------------------------------------------------

function defaultPage(entry) {
  const pages = Array.isArray(entry.pages) ? entry.pages : [];
  return pages.find((page) => page && page.default) ?? pages[0];
}

function renderReferenceItem(folder, refPath, notes, sizes) {
  const file = path.posix.basename(refPath);
  const url = referenceUrl(folder, refPath);
  const note = notes.get(refPath);
  const source = note === undefined ? '' : `\n      <p class="ref-source">Source: ${esc(note)}</p>`;

  if (referenceKind(refPath) === 'image') {
    const size = sizes.get(refPath);
    // Injected sizes are data from a caller: emit dimensions only when they
    // are real positive numbers, so a hostile map cannot break out of the
    // attribute.
    const valid =
      size &&
      Number.isFinite(size.width) &&
      Number.isFinite(size.height) &&
      size.width > 0 &&
      size.height > 0;
    const dims = valid ? ` width="${Number(size.width)}" height="${Number(size.height)}"` : '';
    return `    <li class="ref">
      <a class="ref-open" href="${esc(url)}" aria-label="Open ${esc(file)} reference image">
        <img class="ref-img" loading="lazy" decoding="async" src="${esc(url)}" alt="${esc(file)}"${dims}>
      </a>
      <div class="ref-meta"><span class="ref-name">${esc(file)}</span></div>${source}
    </li>`;
  }

  const type = referenceTypeLabel(refPath);
  return `    <li class="ref">
      <a class="ref-open ref-clip" href="${esc(url)}" aria-label="Open ${esc(file)} reference clip (${esc(type)})">
        <span class="ref-play" aria-hidden="true">&#9654;</span>
        <span class="ref-name">${esc(file)}</span>
        <span class="ref-type">${esc(type)}</span>
      </a>${source}
    </li>`;
}

/**
 * The "Reference vs mockup" section for one theme, or '' when the entry
 * has no references (undefined, null and [] all render nothing - D-02).
 * Pure: the same entry and assets always produce identical bytes.
 */
export function renderReferenceSection(entry, assets = {}) {
  if (!entry || !Array.isArray(entry.references) || entry.references.length === 0) return '';
  const notes = assets.notes instanceof Map ? assets.notes : new Map();
  const sizes = assets.sizes instanceof Map ? assets.sizes : new Map();
  const folder = String(entry.folder ?? '');
  const page = defaultPage(entry);

  const head = [
    '  <div class="refs-head">',
    '    <h2 id="refs-heading">Reference vs mockup</h2>',
    ...(page
      ? [
          `    <a class="refs-preview" href="${esc(`../index.html#/${folder}/${page.path}`)}">Preview the mockup</a>`,
        ]
      : []),
    '  </div>',
  ].join('\n');

  const items = entry.references
    .map((refPath) => renderReferenceItem(folder, refPath, notes, sizes))
    .join('\n');

  return `<section class="refs" aria-labelledby="refs-heading">
${head}
  <ul class="ref-list">
${items}
  </ul>
</section>`;
}
