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

/* ----------------------------------------------------------------------------
 * Rule map - ordered; insertion order is precedence (D-05).
 * Rules only ever see inline tokens, never serialized markup (D-04).
 * ------------------------------------------------------------------------- */

export const RULE_MAP = [
  {
    id: 'prompt',
    kind: 'block',
    className: 'md-prompt',
    applies(block, ctx) {
      return block.type === 'blockquote' && /^(?:original\s+)?prompt$/i.test(ctx.sectionText.trim());
    },
  },
  {
    id: 'hex',
    kind: 'inline',
    className: 'md-hex',
    contexts: ['text', 'code'],
    pattern: /#[0-9a-fA-F]{6}\b/,
    wrap(match) {
      return {
        type: 'rule',
        ruleId: 'hex',
        className: 'md-hex',
        attrs: { style: `--c:${match[0]}` },
        children: [{ type: 'text', value: match[0] }],
      };
    },
  },
  {
    id: 'cmp',
    kind: 'inline',
    className: 'md-cmp',
    contexts: ['text', 'code'],
    pattern: /\bCMP-\d{2}\b/,
    wrap(match) {
      return {
        type: 'rule',
        ruleId: 'cmp',
        className: 'md-cmp',
        children: [{ type: 'text', value: match[0] }],
      };
    },
  },
  {
    id: 'status',
    kind: 'inline',
    className: 'md-status',
    contexts: ['text'],
    pattern: /\b(?:matched|readme-only|html-only|ambiguous)\b/,
    wrap(match, ctx) {
      if (ctx.tableHeader !== 'Status') return null;
      return {
        type: 'rule',
        ruleId: 'status',
        className: 'md-status',
        attrs: { 'data-status': match[0] },
        children: [{ type: 'text', value: match[0] }],
      };
    },
  },
  {
    id: 'page',
    kind: 'inline',
    className: 'md-page',
    contexts: ['code'],
    pattern: /\b(?:[a-z0-9_-]+\/)+[a-z0-9_.-]+\.(?:html|md|json)\b/i,
    wrap(match) {
      return {
        type: 'rule',
        ruleId: 'page',
        className: 'md-page',
        children: [{ type: 'text', value: match[0] }],
      };
    },
  },
];

/** Minimal framework-free CSS: one selector per rule className plus the cell tint. */
export const MARKDOWN_CSS = [
  '.md-prompt{border-left:3px solid #7c6df2;padding:.25rem .75rem;background:rgba(124,109,242,.08)}',
  '.md-hex{font-family:ui-monospace,monospace;border-bottom:1px solid currentColor}',
  '.md-hex::before{content:"";display:inline-block;width:.7em;height:.7em;margin-right:.35em;border-radius:2px;background:var(--c)}',
  '.md-cmp{font-family:ui-monospace,monospace;padding:0 .3em;border:1px solid currentColor;border-radius:3px}',
  '.md-status{font-variant:small-caps;letter-spacing:.04em}',
  '.md-page{font-family:ui-monospace,monospace;text-decoration:underline dotted}',
  '.hex-cell{background:color-mix(in srgb,var(--cell-color) 16%,transparent)}',
].join('\n');


/* ----------------------------------------------------------------------------
 * Block tokenizer
 * ------------------------------------------------------------------------- */

const HEADING_RE = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
const FENCE_RE = /^(\s*)(`{3,})\s*([^`]*)$/;
const FENCE_CLOSE_RE = /^\s*(`{3,})\s*$/;
const QUOTE_RE = /^\s*>\s?/;
const LIST_RE = /^(\s*)([-*+]|\d{1,9}[.)])\s+(.*)$/;
const HR_RE = /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/;
const DELIM_CELL_RE = /^\s*:?-{3,}:?\s*$/;

/**
 * Link reference definitions: `[label]: <dest>` or `[label]: dest`, with an
 * optional title (same line, or alone on the next line) that is discarded.
 */
const DEFINITION_RE = /^ {0,3}\[((?:[^\\\]]|\\.)+)\]:[ \t]*(.*)$/;
const TITLE_RE = /^(?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\((?:[^()\\]|\\.)*\))$/;

const EMPTY_REF_DEFS = new Map();

/** Normalise a reference label: trim, collapse whitespace, lowercase (D-02). */
function normalizeLabel(label) {
  return String(label).trim().replace(/\s+/g, ' ').toLowerCase();
}

/** True when the text is empty (no title) or exactly one complete title. */
function isTitle(text) {
  const t = text.trim();
  return t === '' || TITLE_RE.test(t);
}

/**
 * Recognise a definition at a block start. Returns { label, dest, consumed }
 * (consumed = 1, or 2 when a title sits alone on the following line), else null.
 * A label with no destination is not a definition.
 */
function matchDefinition(lines, i) {
  const m = DEFINITION_RE.exec(lines[i]);
  if (!m) return null;
  const label = m[1];
  if (label.trim() === '') return null;
  const rest = m[2];
  let dest;
  let after;
  if (rest.startsWith('<')) {
    const close = rest.indexOf('>');
    if (close === -1) return null;
    dest = rest.slice(1, close);
    after = rest.slice(close + 1);
  } else {
    const dm = /^(\S+)([\s\S]*)$/.exec(rest);
    if (!dm) return null;
    dest = dm[1];
    after = dm[2];
  }
  if (dest === '') return null;
  if (!isTitle(after)) return null;
  if (after.trim() === '' && i + 1 < lines.length && TITLE_RE.test(lines[i + 1].trim())) {
    return { label, dest, consumed: 2 };
  }
  return { label, dest, consumed: 1 };
}

function isBlank(line) {
  return line.trim() === '';
}

function matchHeading(line) {
  const m = HEADING_RE.exec(line);
  return m ? { level: m[1].length, text: m[2] } : null;
}

/**
 * Standard block-level HTML tag names for the type-6 start condition.
 * One source of truth: the tokenizer reads this set; tests derive from behaviour.
 */
const HTML_BLOCK_TAGS = new Set([
  'address', 'article', 'aside', 'base', 'basefont', 'blockquote', 'body', 'caption',
  'center', 'col', 'colgroup', 'dd', 'details', 'dialog', 'dir', 'div', 'dl', 'dt',
  'fieldset', 'figcaption', 'figure', 'footer', 'form', 'frame', 'frameset', 'h1',
  'h2', 'h3', 'h4', 'h5', 'h6', 'head', 'header', 'hr', 'html', 'iframe', 'legend',
  'li', 'link', 'main', 'menu', 'menuitem', 'nav', 'noframes', 'ol', 'optgroup',
  'option', 'p', 'param', 'search', 'section', 'summary', 'table', 'tbody', 'td',
  'tfoot', 'th', 'thead', 'title', 'tr', 'track', 'ul',
]);

/**
 * Block-level HTML start condition for a line with up to 3 spaces indent:
 * 1 script/pre/style/textarea, 2 comment, 3 processing instruction,
 * 4 declaration, 5 CDATA, 6 standard block tag, 7 a complete tag alone on the
 * line. Returns the kind (1-7) or null.
 */
function htmlBlockStart(line) {
  const m = /^ {0,3}(<[\s\S]*)$/.exec(line);
  if (!m) return null;
  const rest = m[1];
  if (/^<(?:script|pre|style|textarea)(?:\s|>|$)/i.test(rest)) return 1;
  if (rest.startsWith('<!--')) return 2;
  if (rest.startsWith('<?')) return 3;
  if (rest.startsWith('<![CDATA[')) return 5;
  if (/^<![A-Za-z]/.test(rest)) return 4;
  const tag = /^<\/?([A-Za-z][A-Za-z0-9-]*)(?:\s|\/?>|$)/.exec(rest);
  if (tag && HTML_BLOCK_TAGS.has(tag[1].toLowerCase())) return 6;
  if (/^<\/?[A-Za-z][A-Za-z0-9-]*(?:\s+[^<>]*)?\/?>\s*$/.test(rest)) return 7;
  return null;
}

/** End condition for an html block line (kinds 1-5; 6-7 end at a blank line). */
function htmlBlockEnds(kind, line) {
  switch (kind) {
    case 1:
      return /<\/(?:script|pre|style|textarea)>/i.test(line);
    case 2:
      return line.includes('-->');
    case 3:
      return line.includes('?>');
    case 4:
      return line.includes('>');
    case 5:
      return line.includes(']]>');
    default:
      return false;
  }
}

/**
 * Split a table row on unescaped pipes outside code spans. Empty edge cells
 * (from the outer pipes) are dropped; every cell is trimmed.
 */
function splitTableRow(line) {
  const cells = [];
  let cur = '';
  let i = 0;
  while (i < line.length) {
    const ch = line[i];
    if (ch === '\\' && i + 1 < line.length) {
      cur += line.slice(i, i + 2);
      i += 2;
      continue;
    }
    if (ch === '`') {
      const run = countRun(line, i, '`');
      const close = findCodeClose(line, i + run, run);
      if (close !== -1) {
        cur += line.slice(i, close + run);
        i = close + run;
        continue;
      }
      cur += line.slice(i, i + run);
      i += run;
      continue;
    }
    if (ch === '|') {
      cells.push(cur);
      cur = '';
      i += 1;
      continue;
    }
    cur += ch;
    i += 1;
  }
  cells.push(cur);
  if (cells.length && cells[0].trim() === '') cells.shift();
  if (cells.length && cells[cells.length - 1].trim() === '') cells.pop();
  return cells.map((cell) => cell.trim());
}

/** A delimiter row: pipe-bearing line whose every cell is :?-{3,}:? */
function isDelimiterRow(line) {
  if (!line.includes('|')) return false;
  const cells = splitTableRow(line);
  return cells.length > 0 && cells.every((cell) => DELIM_CELL_RE.test(cell));
}

/** Merge overflow cells into the last cell (greedy last-pipe split, D-02). */
function fitRow(cells, width) {
  if (width <= 0 || cells.length <= width) return cells;
  return [...cells.slice(0, width - 1), cells.slice(width - 1).join('|')];
}

/**
 * Parse a list starting at lines[start], nested by indent. Returns the list
 * block and the index of the first line it did not consume.
 */
function parseList(lines, start) {
  const first = LIST_RE.exec(lines[start]);
  const baseIndent = first[1].length;
  const ordered = /^\d/.test(first[2]);
  const root = {
    type: 'list',
    ordered,
    start: ordered ? parseInt(first[2], 10) : 1,
    items: [],
  };
  const stack = [{ indent: baseIndent, list: root }];
  let lastItem = null;
  let i = start;
  while (i < lines.length) {
    const line = lines[i];
    if (isBlank(line)) {
      let j = i + 1;
      while (j < lines.length && isBlank(lines[j])) j += 1;
      if (j >= lines.length) return { block: root, next: j };
      const nextMarker = LIST_RE.exec(lines[j]);
      const indented = /^\s+/.test(lines[j]);
      if ((nextMarker && nextMarker[1].length >= baseIndent) || indented) {
        i = j;
        continue;
      }
      return { block: root, next: i };
    }
    const m = LIST_RE.exec(line);
    if (m) {
      const indent = m[1].length;
      while (stack.length > 1 && indent < stack[stack.length - 1].indent) stack.pop();
      let top = stack[stack.length - 1];
      if (indent > top.indent) {
        const childOrdered = /^\d/.test(m[2]);
        const child = {
          type: 'list',
          ordered: childOrdered,
          start: childOrdered ? parseInt(m[2], 10) : 1,
          items: [],
        };
        const parent = top.list.items[top.list.items.length - 1];
        if (parent) parent.children.push(child);
        else top.list.items.push({ text: '', children: [child] });
        stack.push({ indent, list: child });
        top = stack[stack.length - 1];
      } else if (stack.length === 1 && /^\d/.test(m[2]) !== top.list.ordered) {
        return { block: root, next: i };
      }
      lastItem = { text: m[3], children: [] };
      top.list.items.push(lastItem);
      i += 1;
      continue;
    }
    // Continuation of the previous item: indented text, or lazy text.
    if (/^\s+/.test(line) || !startsBlock(lines, i)) {
      if (lastItem) lastItem.text += `\n${line.trim()}`;
      i += 1;
      continue;
    }
    return { block: root, next: i };
  }
  return { block: root, next: i };
}

/** True when lines[i] begins a block (used to end paragraphs and lazy quotes). */
function startsBlock(lines, i) {
  const line = lines[i];
  if (isBlank(line)) return true;
  if (FENCE_RE.test(line)) return true;
  if (matchHeading(line)) return true;
  if (htmlBlockStart(line)) return true;
  if (line.includes('|') && i + 1 < lines.length && isDelimiterRow(lines[i + 1])) return true;
  if (QUOTE_RE.test(line)) return true;
  if (LIST_RE.test(line)) return true;
  if (HR_RE.test(line)) return true;
  return false;
}

/**
 * Parse lines into block tokens. Fixed precedence per line:
 * fence -> heading -> table lookahead -> blockquote -> list -> hr -> paragraph.
 * Definition lines are consumed into `defs` at block start only; they never
 * interrupt a running paragraph.
 */
export function parseBlocks(lines, defs = new Map()) {
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (isBlank(line)) {
      i += 1;
      continue;
    }

    const fence = FENCE_RE.exec(line);
    if (fence) {
      const marker = fence[2];
      const body = [];
      i += 1;
      while (i < lines.length) {
        const close = FENCE_CLOSE_RE.exec(lines[i]);
        if (close && close[1].length >= marker.length) {
          i += 1;
          break;
        }
        body.push(lines[i]);
        i += 1;
      }
      blocks.push({ type: 'fence', info: fence[3].trim(), lines: body });
      continue;
    }

    const heading = matchHeading(line);
    if (heading) {
      blocks.push({ type: 'heading', level: heading.level, text: heading.text });
      i += 1;
      continue;
    }

    const htmlKind = htmlBlockStart(line);
    if (htmlKind) {
      const htmlLines = [line];
      i += 1;
      if (htmlKind <= 5) {
        let done = htmlBlockEnds(htmlKind, line);
        while (!done && i < lines.length) {
          htmlLines.push(lines[i]);
          done = htmlBlockEnds(htmlKind, lines[i]);
          i += 1;
        }
      } else {
        while (i < lines.length && !isBlank(lines[i])) {
          htmlLines.push(lines[i]);
          i += 1;
        }
      }
      blocks.push({ type: 'html-block', lines: htmlLines });
      continue;
    }

    if (line.includes('|') && i + 1 < lines.length && isDelimiterRow(lines[i + 1])) {
      const header = splitTableRow(line);
      const align = splitTableRow(lines[i + 1]).map((cell) => {
        const left = cell.startsWith(':');
        const right = cell.endsWith(':');
        if (left && right) return 'center';
        if (right) return 'right';
        if (left) return 'left';
        return null;
      });
      i += 2;
      const rows = [];
      while (i < lines.length && !isBlank(lines[i]) && lines[i].includes('|') && !startsBlock(lines, i)) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      blocks.push({ type: 'table', header, align, rows });
      continue;
    }

    if (QUOTE_RE.test(line)) {
      const quoted = [];
      while (i < lines.length) {
        if (QUOTE_RE.test(lines[i])) {
          quoted.push(lines[i].replace(QUOTE_RE, ''));
          i += 1;
          continue;
        }
        // Lazy continuation: non-blank text that starts no other block.
        if (!isBlank(lines[i]) && !startsBlock(lines, i)) {
          quoted.push(lines[i]);
          i += 1;
          continue;
        }
        break;
      }
      // Parse children eagerly so every definition is known before any
      // inline serialization (forward references work) - D-02.
      const children = parseBlocks(quoted, defs);
      if (children.length > 0) blocks.push({ type: 'blockquote', children });
      continue;
    }

    if (LIST_RE.test(line)) {
      const { block, next } = parseList(lines, i);
      blocks.push(block);
      i = next;
      continue;
    }

    if (HR_RE.test(line)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }

    const definition = matchDefinition(lines, i);
    if (definition) {
      const key = normalizeLabel(definition.label);
      if (!defs.has(key)) defs.set(key, definition.dest);
      i += definition.consumed;
      continue;
    }

    // Paragraph: collect until a blank line or a line that starts another block.
    const para = [line];
    i += 1;
    while (i < lines.length && !startsBlock(lines, i)) {
      para.push(lines[i]);
      i += 1;
    }
    blocks.push({ type: 'paragraph', text: para.join('\n') });
  }
  return blocks;
}

/* ----------------------------------------------------------------------------
 * Inline scanner
 * ------------------------------------------------------------------------- */

const ESCAPABLE_RE = /^\\([\\`*_[\]()#+\-.!|<>~])/;

function countRun(src, i, ch) {
  let n = 0;
  while (src[i + n] === ch) n += 1;
  return n;
}

const ASCII_PUNCT = new Set('!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~');

/** Start/end of input counts as whitespace for flanking (CommonMark). */
function isWs(ch) {
  return ch === undefined || /\s/.test(ch);
}

function isPunct(ch) {
  return ch !== undefined && ASCII_PUNCT.has(ch);
}

/** Flanking for a `*` run: canOpen = left-flanking, canClose = right-flanking. */
function classifyStarRun(prev, next) {
  const leftFlanking = !isWs(next) && (!isPunct(next) || isWs(prev) || isPunct(prev));
  const rightFlanking = !isWs(prev) && (!isPunct(prev) || isWs(next) || isPunct(next));
  return { canOpen: leftFlanking, canClose: rightFlanking };
}

/**
 * Pair delimiter runs into strong/em containers (CommonMark-style stack).
 * Mutates `tokens`: matched ranges splice into one container token, rule of 3
 * skips odd matches, leftover delimiters keep their length for a later pairing.
 */
function processEmphasis(tokens) {
  let i = 0;
  while (i < tokens.length) {
    const closer = tokens[i];
    if (closer.type !== 'delim' || !closer.canClose || closer.length === 0) {
      i += 1;
      continue;
    }
    let openerIdx = -1;
    for (let j = i - 1; j >= 0; j -= 1) {
      const candidate = tokens[j];
      if (candidate.type !== 'delim' || candidate.ch !== closer.ch) continue;
      if (candidate.length === 0 || !candidate.canOpen) continue;
      if (
        (candidate.canClose || closer.canOpen) &&
        (candidate.length + closer.length) % 3 === 0 &&
        !(candidate.length % 3 === 0 && closer.length % 3 === 0)
      ) {
        continue;
      }
      openerIdx = j;
      break;
    }
    if (openerIdx === -1) {
      if (!closer.canOpen) tokens[i] = { type: 'text', value: closer.ch.repeat(closer.length) };
      i += 1;
      continue;
    }
    const opener = tokens[openerIdx];
    const use = opener.length >= 2 && closer.length >= 2 ? 2 : 1;
    const children = mergeTextTokens(tokens.slice(openerIdx + 1, i));
    const wrapper = { type: use === 2 ? 'strong' : 'em', children };
    opener.length -= use;
    closer.length -= use;
    const before = tokens.slice(0, openerIdx);
    if (opener.length > 0) before.push(opener);
    const after = tokens.slice(i + 1);
    if (closer.length > 0) after.unshift(closer);
    tokens.length = 0;
    tokens.push(...before, wrapper, ...after);
    i = before.length + 1;
  }
}

/** Convert leftover delimiters to text and merge adjacent text tokens. */
function mergeTextTokens(tokens) {
  const out = [];
  for (const token of tokens) {
    const next = token.type === 'delim' ? { type: 'text', value: token.ch.repeat(token.length) } : token;
    if (next.type === 'text' && out.length > 0 && out[out.length - 1].type === 'text') {
      out[out.length - 1] = { type: 'text', value: out[out.length - 1].value + next.value };
    } else {
      out.push(next);
    }
  }
  return out;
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
export function scanInline(src, ctx = {}) {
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

    if (ch === '!' && src[i + 1] === '[') {
      const image = parseLinkAt(src, i + 1);
      if (image) {
        flush();
        tokens.push({ type: 'image', href: sanitizeHref(image.href, ctx), alt: image.label });
        i = image.end;
        continue;
      }
      const ref = parseReferenceAt(src, i + 1);
      if (ref) {
        const dest = lookupReference(ctx, ref.refLabel);
        if (dest !== undefined) {
          flush();
          tokens.push({ type: 'image', href: sanitizeHref(dest, ctx), alt: ref.label });
        } else {
          text += src.slice(i, ref.end);
        }
        i = ref.end;
        continue;
      }
    }

    if (ch === '[') {
      const link = parseLinkAt(src, i);
      if (link) {
        flush();
        tokens.push({
          type: 'link',
          href: sanitizeHref(link.href, ctx),
          children: scanInline(link.label, ctx),
        });
        i = link.end;
        continue;
      }
      const ref = parseReferenceAt(src, i);
      if (ref) {
        const dest = lookupReference(ctx, ref.refLabel);
        if (dest !== undefined) {
          flush();
          tokens.push({ type: 'link', href: sanitizeHref(dest, ctx), children: scanInline(ref.label, ctx) });
        } else {
          text += src.slice(i, ref.end);
        }
        i = ref.end;
        continue;
      }
    }

    if (ch === '<') {
      const auto = ANGLE_AUTOLINK_RE.exec(src.slice(i));
      if (auto) {
        flush();
        tokens.push({
          type: 'link',
          href: sanitizeHref(auto[1], ctx),
          children: [{ type: 'text', value: auto[1] }],
        });
        i += auto[0].length;
        continue;
      }
    }

    if (ch === '*') {
      const run = countRun(src, i, '*');
      const { canOpen, canClose } = classifyStarRun(src[i - 1], src[i + run]);
      flush();
      tokens.push({ type: 'delim', ch: '*', length: run, canOpen, canClose });
      i += run;
      continue;
    }

    text += ch;
    i += 1;
  }
  flush();
  processEmphasis(tokens);
  return mergeTextTokens(tokens);
}

const ANGLE_AUTOLINK_RE = /^<((?:https?|mailto):[^\s<>]+)>/;

/**
 * Parse a reference construct beginning at the `[` at index i: the first
 * balanced label, then a full `[ref]`, collapsed `[]`, or shortcut form.
 * Returns { label, refLabel, end } or null when no reference shape applies
 * (an inline `(` destination is never a reference).
 */
function parseReferenceAt(src, i) {
  let j = i + 1;
  let depth = 1;
  while (j < src.length) {
    if (src[j] === '\\') {
      j += 2;
      continue;
    }
    if (src[j] === '[') depth += 1;
    else if (src[j] === ']') {
      depth -= 1;
      if (depth === 0) break;
    }
    j += 1;
  }
  if (j >= src.length) return null;
  const label = src.slice(i + 1, j);
  let end = j + 1;
  let refLabel;
  if (src[end] === '[') {
    let k = end + 1;
    while (k < src.length && src[k] !== ']') {
      if (src[k] === '\\') k += 2;
      else k += 1;
    }
    if (k >= src.length) return null;
    refLabel = src.slice(end + 1, k);
    if (refLabel === '') refLabel = label;
    end = k + 1;
  } else if (src[end] === '(') {
    return null;
  } else {
    refLabel = label;
  }
  return { label, refLabel, end };
}

/** Look a normalised reference label up in the per-render definition map. */
function lookupReference(ctx, refLabel) {
  const defs = ctx.defs instanceof Map ? ctx.defs : EMPTY_REF_DEFS;
  return defs.get(normalizeLabel(refLabel));
}

/** Parse `[label](href)` beginning at the `[` at index i. Parens balance in href. */
function parseLinkAt(src, i) {
  let j = i + 1;
  let depth = 1;
  while (j < src.length) {
    if (src[j] === '\\') {
      j += 2;
      continue;
    }
    if (src[j] === '[') depth += 1;
    else if (src[j] === ']') {
      depth -= 1;
      if (depth === 0) break;
    }
    j += 1;
  }
  if (j >= src.length || src[j] !== ']' || src[j + 1] !== '(') return null;
  const label = src.slice(i + 1, j);
  let k = j + 2;
  let parens = 1;
  while (k < src.length) {
    if (src[k] === '\\') {
      k += 2;
      continue;
    }
    if (src[k] === '(') parens += 1;
    else if (src[k] === ')') {
      parens -= 1;
      if (parens === 0) break;
    }
    k += 1;
  }
  if (k >= src.length) return null;
  return { label, href: src.slice(j + 2, k).trim(), end: k + 1 };
}

/**
 * Scheme allowlist for link destinations:
 * http/https/mailto kept; '#slug' becomes '#readme/<key>/<slug>'; relative
 * paths join linkBase (posix, never a leading '/'); anything else -> null.
 */
export function sanitizeHref(href, { key = '', linkBase = '' } = {}) {
  const trimmed = String(href).trim();
  if (trimmed === '') return null;
  const scheme = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(trimmed);
  if (scheme) {
    const name = scheme[1].toLowerCase();
    if (name === 'http' || name === 'https' || name === 'mailto') return trimmed;
    return null;
  }
  if (trimmed.startsWith('#')) {
    const fragment = trimmed.slice(1);
    return key ? `#readme/${key}/${fragment}` : `#${fragment}`;
  }
  const ref = trimmed.startsWith('./') ? trimmed.slice(2) : trimmed;
  const joined = joinPosix(linkBase, ref);
  return joined === '' ? null : joined;
}

/** Join two posix-ish paths without node:path; never emits a leading '/'. */
function joinPosix(base, href) {
  const trailing = href.endsWith('/');
  const out = [];
  for (const part of `${base || ''}/${href}`.split('/')) {
    if (part === '' || part === '.') continue;
    if (part === '..') {
      if (out.length && out[out.length - 1] !== '..') out.pop();
      else out.push('..');
    } else {
      out.push(part);
    }
  }
  let joined = out.join('/');
  if (trailing && joined) joined += '/';
  return joined;
}

/* ----------------------------------------------------------------------------
 * Rule engine
 * ------------------------------------------------------------------------- */

/**
 * Scan one text/code token left to right, testing eligible rules in RULE_MAP
 * order at each position; the first rule whose wrap() returns a token wins.
 * A rule that declines (null) lets the next rule try the same position.
 */
function scanRuleText(value, contextType, ctx, rules) {
  const out = [];
  let pending = '';
  let i = 0;
  while (i < value.length) {
    const slice = value.slice(i);
    let matched = null;
    for (const rule of rules) {
      if (rule.kind !== 'inline' || !rule.contexts.includes(contextType)) continue;
      const m = rule.pattern.exec(slice);
      if (!m || m.index !== 0 || m[0].length === 0) continue;
      const token = rule.wrap(m, ctx);
      if (token) {
        matched = { token, length: m[0].length };
        break;
      }
    }
    if (matched) {
      if (pending) out.push({ type: 'text', value: pending });
      pending = '';
      out.push(matched.token);
      i += matched.length;
    } else {
      pending += value[i];
      i += 1;
    }
  }
  if (pending) out.push({ type: 'text', value: pending });
  return out;
}

/** Walk inline tokens recursively, applying rules to text and code leaves. */
function applyInlineRules(tokens, ctx, rules) {
  const out = [];
  for (const token of tokens) {
    if (token.type === 'text' || token.type === 'code') {
      const children = scanRuleText(token.value, token.type, ctx, rules);
      if (token.type === 'code') {
        out.push({ ...token, children });
      } else if (children.length === 1 && children[0].type === 'text') {
        out.push(token);
      } else {
        out.push(...children);
      }
    } else if (token.children) {
      out.push({ ...token, children: applyInlineRules(token.children, ctx, rules) });
    } else {
      out.push(token);
    }
  }
  return out;
}

const STATUS_VOCAB = new Set(['matched', 'readme-only', 'html-only', 'ambiguous']);

/** Emit only allowlisted attributes: a validated hex custom property or status. */
function serializeRuleAttrs(attrs = {}) {
  let out = '';
  if (typeof attrs.style === 'string' && /^--(?:c|cell-color):#[0-9a-fA-F]{6}$/.test(attrs.style)) {
    out += ` style="${esc(attrs.style)}"`;
  }
  if (typeof attrs['data-status'] === 'string' && STATUS_VOCAB.has(attrs['data-status'])) {
    out += ` data-status="${esc(attrs['data-status'])}"`;
  }
  return out;
}

function serializeRule(token) {
  return `<span class="${esc(token.className)}"${serializeRuleAttrs(token.attrs)}>${serializeInline(token.children)}</span>`;
}

/** The first block rule that applies to this block, or null. */
function blockRuleClass(block, ctx, rules) {
  for (const rule of rules) {
    if (rule.kind !== 'block') continue;
    if (rule.applies(block, ctx)) return rule.className;
  }
  return null;
}

/** Inline pipeline: scan -> rules -> serialize. The only path to markup. */
function renderInline(markdownText, ctx) {
  return serializeInline(applyInlineRules(scanInline(markdownText, ctx), ctx, ctx.rules || []));
}

/** Plain text of a token list (used for the table-cell hex tint, never HTML). */
function tokensText(tokens) {
  return tokens
    .map((token) => {
      if (token.type === 'text' || token.type === 'code') return token.value;
      if (token.children) return tokensText(token.children);
      return '';
    })
    .join('');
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
          return `<code>${token.children ? serializeInline(token.children) : esc(token.value)}</code>`;
        case 'rule':
          return serializeRule(token);
        case 'strong':
          return `<strong>${serializeInline(token.children)}</strong>`;
        case 'em':
          return `<em>${serializeInline(token.children)}</em>`;
        case 'link':
          return token.href == null
            ? serializeInline(token.children)
            : `<a href="${esc(token.href)}">${serializeInline(token.children)}</a>`;
        case 'image':
          return token.href == null
            ? esc(token.alt)
            : `<a class="md-img" href="${esc(token.href)}">${esc(token.alt)}</a>`;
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
      return `<h${block.level} id="${esc(id)}">${renderInline(block.text, ctx)}</h${block.level}>`;
    }
    case 'paragraph':
      return `<p>${renderInline(block.text, ctx)}</p>`;
    case 'fence':
      return `<pre><code>${esc(block.lines.join('\n'))}</code></pre>`;
    case 'html-block':
      // The only output path: escaped literal text, no inline scan, no rules.
      return `<pre class="md-html-block">${esc(block.lines.join('\n'))}</pre>`;
    case 'table':
      return serializeTable(block, ctx);
    case 'blockquote': {
      const inner = block.children
        .map((innerBlock) => serializeBlock(innerBlock, ctx))
        .join('\n');
      const className = blockRuleClass(block, ctx, ctx.rules || []);
      const classAttr = className ? ` class="${esc(className)}"` : '';
      return `<blockquote${classAttr}>${inner}</blockquote>`;
    }
    case 'list':
      return serializeList(block, ctx);
    case 'hr':
      return '<hr>';
    default:
      return '';
  }
}

function serializeTable(block, ctx) {
  const head = block.header
    .map((cell) => `<th>${renderInline(cell, ctx)}</th>`)
    .join('');
  const body = block.rows
    .map((row) => {
      const cells = fitRow(row, block.header.length);
      return `<tr>${cells
        .map((cell, columnIndex) => {
          const cellCtx = {
            ...ctx,
            tableHeader: (block.header[columnIndex] || '').trim(),
            columnIndex,
          };
          const ruled = applyInlineRules(scanInline(cell, cellCtx), cellCtx, ctx.rules || []);
          const hex = /#[0-9a-fA-F]{6}\b/.exec(tokensText(ruled));
          const attrs = hex
            ? ` class="hex-cell" style="--cell-color:${hex[0]}"`
            : '';
          return `<td${attrs}>${serializeInline(ruled)}</td>`;
        })
        .join('')}</tr>`;
    })
    .join('');
  return `<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

function serializeList(block, ctx) {
  const tag = block.ordered ? 'ol' : 'ul';
  const startAttr = block.ordered && block.start !== 1 ? ` start="${block.start}"` : '';
  const items = block.items
    .map((item) => {
      const inner = renderInline(item.text, ctx);
      const children = item.children.map((child) => serializeBlock(child, ctx)).join('');
      return `<li>${inner}${children}</li>`;
    })
    .join('');
  return `<${tag}${startAttr}>${items}</${tag}>`;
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
  const defs = new Map();
  const blocks = parseBlocks(lines, defs);
  const slugger = createSlugger();
  const ctx = { key, linkBase, rules, slugger, sectionText: '', defs };
  const out = [];
  for (const block of blocks) {
    if (block.type === 'heading') ctx.sectionText = block.text;
    out.push(serializeBlock(block, ctx));
  }
  return out.join('\n');
}
