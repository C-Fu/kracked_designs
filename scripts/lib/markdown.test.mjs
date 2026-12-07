/**
 * Per-construct fixtures for the house-subset markdown renderer.
 * Structural assertions only - no golden snapshots.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { renderMarkdown, slugify } from './markdown.mjs';

test('ATX heading renders with a GitHub id', () => {
  assert.equal(renderMarkdown('# Title'), '<h1 id="title">Title</h1>');
});

test('paragraph with an inline code span renders <code>', () => {
  const html = renderMarkdown('Run `node --test` now.');
  assert.equal(html, '<p>Run <code>node --test</code> now.</p>');
});

test('raw HTML in text is escaped, never passed through', () => {
  const html = renderMarkdown('a <script>alert(1)</script> b');
  assert.ok(!html.includes('<script>'), html);
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'), html);
});

test('slugify matches the GitHub shape for ampersands', () => {
  assert.equal(slugify('Design Language & System'), 'design-language--system');
});

test('duplicate headings get -1 suffixes in document order', () => {
  const html = renderMarkdown('## Original Prompt\n\na\n\n## Original Prompt\n\nb');
  assert.ok(html.includes('id="original-prompt"'), html);
  assert.ok(html.includes('id="original-prompt-1"'), html);
});

test('CRLF and BOM input render identically to LF input', () => {
  const lf = '# Title\n\nA paragraph with `code`.\n';
  const crlf = lf.replace(/\n/g, '\r\n');
  const bom = `\uFEFF${lf}`;
  assert.equal(renderMarkdown(crlf), renderMarkdown(lf));
  assert.equal(renderMarkdown(bom), renderMarkdown(lf));
});
