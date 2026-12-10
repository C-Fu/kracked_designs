/**
 * Real-corpus structural test: every committed markdown file must render
 * without throwing and satisfy invariants that hold for ANY correct renderer -
 * no golden snapshots. The corpus is the acceptance suite.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { renderMarkdown } from './markdown.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

const ALLOWED_TAGS = new Set([
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'p', 'pre', 'code', 'table', 'thead', 'tbody', 'tr', 'th', 'td',
  'blockquote', 'ul', 'ol', 'li', 'hr', 'a', 'strong', 'em', 'span',
]);

/** Strip tags and decode the five entities (amp last) to compare text content. */
export function textOf(html) {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

function discoverCorpus() {
  const themeReadmes = readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name.endsWith('_ui'))
    .map((entry) => entry.name)
    .filter((name) => existsSync(join(root, name, 'README.md')))
    .sort()
    .map((name) => `${name}/README.md`);
  return ['README.md', 'references/INDEX.md', ...themeReadmes];
}

const CORPUS = discoverCorpus();
const documents = CORPUS.map((rel) => ({ rel, text: readFileSync(join(root, rel), 'utf8') }));

test('corpus discovery finds all 26 committed markdown files', () => {
  // KEPT literal on purpose: the corpus is discovered from disk, so deriving
  // this count from the same discovery would be tautological. This is the
  // deliberate completeness checkpoint for the committed-markdown surface.
  assert.equal(CORPUS.length, 26, CORPUS.join(', '));
  assert.ok(CORPUS.includes('README.md'));
  assert.ok(CORPUS.includes('references/INDEX.md'));
});

test('every corpus file renders without throwing and emits only allowlisted tags', () => {
  for (const { rel, text } of documents) {
    const html = renderMarkdown(text);
    for (const m of html.matchAll(/<([a-z][a-z0-9]*)\b/gi)) {
      assert.ok(ALLOWED_TAGS.has(m[1].toLowerCase()), `${rel}: unexpected tag <${m[1]}>`);
    }
  }
});

test('every heading in every corpus file carries a unique id', () => {
  for (const { rel, text } of documents) {
    const html = renderMarkdown(text);
    const ids = [];
    for (const m of html.matchAll(/<h([1-6])\b([^>]*)>/g)) {
      const id = /\bid="([^"]*)"/.exec(m[2]);
      assert.ok(id, `${rel}: <h${m[1]}> without id`);
      assert.ok(id[1] !== '', `${rel}: empty heading id`);
      ids.push(id[1]);
    }
    assert.equal(new Set(ids).size, ids.length, `${rel}: duplicate heading ids`);
  }
});

test('rendering is byte-deterministic and CRLF/BOM input equals LF input', () => {
  for (const { rel, text } of documents) {
    const lf = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    const once = renderMarkdown(lf);
    assert.equal(renderMarkdown(lf), once, `${rel}: second render differs`);
    assert.equal(renderMarkdown(lf.replace(/\n/g, '\r\n')), once, `${rel}: CRLF differs`);
    assert.equal(renderMarkdown(`\uFEFF${lf}`), once, `${rel}: BOM differs`);
  }
});

test('rules decorate but never change textContent across the corpus', () => {
  for (const { rel, text } of documents) {
    const ruled = renderMarkdown(text);
    assert.equal(textOf(ruled), textOf(renderMarkdown(text, { rules: [] })), `${rel}: rules changed text`);
    assert.equal(renderMarkdown(text), ruled, `${rel}: rule-on render is not byte-deterministic`);
  }
});

test('known corpus traps render structurally', () => {
  const byRel = new Map(documents.map((d) => [d.rel, d.text]));

  const rootHtml = renderMarkdown(byRel.get('README.md'));
  assert.ok(rootHtml.includes('<strong>'), 'root README multi-line bold is one strong');
  const withoutCode = rootHtml.replace(/<code>[\s\S]*?<\/code>/g, '');
  assert.ok(!withoutCode.includes('**'), 'no leftover ** outside code spans');
  assert.ok(/<pre><code>[\s\S]*# check the tree[\s\S]*<\/code><\/pre>/.test(rootHtml), 'fence body stays code');
  assert.ok(!rootHtml.includes('<h1 id="check-the-tree">'), 'fence comment is never a heading');

  const harryHtml = renderMarkdown(byRel.get('harry_potter_moodboard_ui/README.md'));
  assert.ok(harryHtml.includes('Create a one page html template'), 'multi-line blockquote keeps its second paragraph');
  assert.ok(harryHtml.split('Create a one page html template').length > 1);

  const cyberHtml = textOf(renderMarkdown(byRel.get('cyberpunk_ui/README.md')));
  assert.ok(cyberHtml.includes('|||'), 'bare pipes keep their text');
});

/* --- Phase 25: synthetic all-constructs absorption (D-05) ------------------ */

const BROADER =
  '## Broader\n\nNested **a *b* c** and ***x*** and [text][r].\n\n[r]: https://e.test/u "title"\n\n<div>\n#ffee00\n</div>\n\n<script>alert(1)</script>\n';

test('all-constructs document emits only allowlisted tags', () => {
  const html = renderMarkdown(BROADER);
  for (const m of html.matchAll(/<([a-z][a-z0-9]*)\b/gi)) {
    assert.ok(ALLOWED_TAGS.has(m[1].toLowerCase()), `unexpected tag <${m[1]}>`);
  }
});

test('all-constructs document escapes html blocks and leaves no raw script', () => {
  const html = renderMarkdown(BROADER);
  for (const needle of ['<script', '<style', '<img', 'javascript:']) {
    assert.ok(!html.includes(needle), needle);
  }
  assert.ok(html.includes('&lt;script&gt;'), html);
  assert.ok(html.includes('<pre class="md-html-block">'), html);
});

test('all-constructs document consumes definitions out of the text content', () => {
  assert.equal(textOf(renderMarkdown('[x][r]\n\n[r]: https://e.test')), 'x');
  assert.ok(!textOf(renderMarkdown(BROADER)).includes('[r]:'));
});

test('all-constructs document renders deterministically under LF, CRLF and BOM', () => {
  const once = renderMarkdown(BROADER);
  assert.equal(renderMarkdown(BROADER), once);
  assert.equal(renderMarkdown(BROADER.replace(/\n/g, '\r\n')), once);
  assert.equal(renderMarkdown(`\uFEFF${BROADER}`), once);
});

test('all-constructs document keeps the rule map token-level', () => {
  const html = renderMarkdown(BROADER);
  assert.ok(!html.includes('md-hex'), 'no chip inside the html block');
  const resolved = renderMarkdown('[#ffee00][c]\n\n[c]: x.html');
  assert.ok(resolved.includes('<a href="x.html">'), resolved);
  assert.ok(resolved.includes('md-hex'), resolved);
});

test('all-constructs document keeps fences opaque', () => {
  const html = renderMarkdown('```\n<div>\n[r]: u\n```');
  assert.ok(html.startsWith('<pre><code>'), html);
  assert.ok(!html.includes('md-html-block'), html);
  assert.ok(!html.includes('<a '), html);
});
