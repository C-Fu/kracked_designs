/**
 * House-subset markdown renderer.
 *
 * Supported: ATX headings, fenced code, tables, lazy blockquotes, nested lists,
 * hr, paragraphs; inline code spans, bold/italic with `*` only, links, angle
 * autolinks, backslash escapes.
 *
 * Two exclusions protect the corpus:
 * - `_` is never emphasis (`CYBER_SYS // LIGHT_HUD` stays literal).
 * - setext headings are not supported (`---` is always an hr).
 *
 * Pure module: `renderMarkdown(text)` returns an escaped HTML fragment. Every
 * leaf text and attribute value is escaped through `./html.mjs` at
 * serialization time; the rule map only ever sees tokens, never markup.
 */

import { esc } from './html.mjs';

/** Strip a BOM and normalize CRLF/CR to LF. Deterministic across checkouts. */
export function normalize(text) {
  return String(text)
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n');
}

/** One GitHub-style base slug: lowercase, strip punctuation, spaces to hyphens. */
export function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_\- ]/g, '')
    .replace(/ /g, '-');
}

/** Per-document slugger: duplicate headings get -1, -2 suffixes in document order. */
export function createSlugger() {
  const seen = new Map();
  return {
    slug(text) {
      const base = slugify(text) || 'section';
      const count = seen.get(base) || 0;
      seen.set(base, count + 1);
      return count === 0 ? base : `${base}-${count}`;
    },
  };
}

/** Ordered rule map. Plan 12-03 fills it; insertion order is precedence. */
export const RULE_MAP = [];

/* ----------------------------------------------------------------------------
 * Block tokenizer
 * ------------------------------------------------------------------------- */

const HEADING_RE = /^(#{1,6})\s+(.*?)\s*#*\s*$/;

function isBlank(line) {
  return line.trim() === '';
}

function matchHeading(line) {
  const m = HEADING_RE.exec(line);
  return m ? { level: m[1].length, text: m[2] } : null;
}

/**
 * Parse lines into block tokens. Precedence per line:
 * fence -> heading -> table lookahead -> blockquote -> list -> hr -> paragraph.
 * In this task only headings and paragraphs exist; later tasks add the rest.
 */
export function parseBlocks(lines) {
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (isBlank(line)) {
      i += 1;
      continue;
    }
    const heading = matchHeading(line);
    if (heading) {
      blocks.push({ type: 'heading', level: heading.level, text: heading.text });
      i += 1;
      continue;
    }
    // Paragraph: collect until a blank line or a line that starts another block.
    const para = [line];
    i += 1;
    while (i < lines.length && !isBlank(lines[i]) && !startsBlock(lines, i)) {
      para.push(lines[i]);
      i += 1;
    }
    blocks.push({ type: 'paragraph', text: para.join('\n') });
  }
  return blocks;
}

/** True when lines[i] begins a block (used to end paragraphs and lazy quotes). */
function startsBlock(lines, i) {
  const line = lines[i];
  if (isBlank(line)) return true;
  return matchHeading(line) !== null;
}

/* ----------------------------------------------------------------------------
 * Inline scanner
 * ------------------------------------------------------------------------- */

const ESCAPABLE_RE = /^\\([\\`*_[\]()#+\-.!|<>~])/;
const SPECIALS = new Set(['\\', '`', '!', '[', '<', '*']);

function countRun(src, i, ch) {
  let n = 0;
  while (src[i + n] === ch) n += 1;
  return n;
}

/** Find a closing backtick run of exactly `n` backticks at or after `from`. */
function findCodeClose(src, from, n) {
  let i = from;
  while (i < src.length) {
    if (src[i] === '`') {
      const run = countRun(src, i, '`');
      if (run === n) return i;
      i += run;
    } else {
      i += 1;
    }
  }
  return -1;
}

/**
 * Recursive inline scanner. Fixed order at each position:
 * backslash escape -> code span -> image/link/autolink -> strong -> emphasis -> text.
 * `_` is never special.
 */
export function scanInline(src) {
  const tokens = [];
  let text = '';
  let i = 0;
  const flush = () => {
    if (text) tokens.push({ type: 'text', value: text });
    text = '';
  };

  while (i < src.length) {
    const ch = src[i];

    if (ch === '\\') {
      const m = ESCAPABLE_RE.exec(src.slice(i));
      if (m) {
        text += m[1];
        i += m[0].length;
        continue;
      }
      text += ch;
      i += 1;
      continue;
    }

    if (ch === '`') {
      const run = countRun(src, i, '`');
      const close = findCodeClose(src, i + run, run);
      if (close !== -1) {
        let value = src.slice(i + run, close).replace(/\n/g, ' ');
        if (value.length > 1 && value.startsWith(' ') && value.endsWith(' ') && value.trim() !== '') {
          value = value.slice(1, -1);
        }
        flush();
        tokens.push({ type: 'code', value });
        i = close + run;
        continue;
      }
      text += src.slice(i, i + run);
      i += run;
      continue;
    }

    if (!SPECIALS.has(ch)) {
      text += ch;
      i += 1;
      continue;
    }

    // Unmatched special: literal.
    text += ch;
    i += 1;
  }
  flush();
  return tokens;
}

/* ----------------------------------------------------------------------------
 * Serializer
 * ------------------------------------------------------------------------- */

/** Serialize inline tokens; every leaf passes through esc(). */
export function serializeInline(tokens) {
  return tokens
    .map((token) => {
      switch (token.type) {
        case 'text':
          return esc(token.value);
        case 'code':
          return `<code>${esc(token.value)}</code>`;
        default:
          return esc(token.value ?? '');
      }
    })
    .join('');
}

/** Serialize one block token. */
function serializeBlock(block, ctx) {
  switch (block.type) {
    case 'heading': {
      const id = ctx.slugger.slug(block.text);
      return `<h${block.level} id="${esc(id)}">${serializeInline(scanInline(block.text))}</h${block.level}>`;
    }
    case 'paragraph':
      return `<p>${serializeInline(scanInline(block.text))}</p>`;
    default:
      return '';
  }
}

/**
 * Render markdown to an escaped HTML fragment.
 *
 * @param {string} text
 * @param {{ key?: string, linkBase?: string, rules?: object[] }} [options]
 * @returns {string}
 */
export function renderMarkdown(text, { key = '', linkBase = '', rules = RULE_MAP } = {}) {
  const lines = normalize(text).split('\n');
  const blocks = parseBlocks(lines);
  const slugger = createSlugger();
  const ctx = { key, linkBase, rules, slugger, sectionText: '' };
  const out = [];
  for (const block of blocks) {
    if (block.type === 'heading') ctx.sectionText = block.text;
    out.push(serializeBlock(block, ctx));
  }
  return out.join('\n');
}
