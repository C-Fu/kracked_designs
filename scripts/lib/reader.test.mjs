import test from 'node:test';
import assert from 'node:assert/strict';
import { READER_CSS, renderReaderShell } from './reader.mjs';
import { esc } from './html.mjs';
import { MARKDOWN_CSS } from './markdown.mjs';

/** Every rule selector in a CSS string, comma-separated parts flattened. */
function ruleSelectors(css) {
  const selectors = [];
  for (const match of css.matchAll(/([^{}]+)\{/g)) {
    const selector = match[1].trim();
    if (!selector || selector.startsWith('@')) continue;
    for (const part of selector.split(',')) selectors.push(part.trim());
  }
  return selectors;
}

/** A selector that is nothing but a tag name (plus pseudo bits) leaks globally. */
function isBareTagSelector(selector) {
  const stripped = selector
    .replace(/\[[^\]]*\]/g, '')
    .replace(/::?[a-z-]+(\([^)]*\))?/gi, '')
    .trim();
  return /^[a-z][a-z0-9]*$/i.test(stripped);
}

test('READER_CSS: right-edge drawer geometry, backdrop and mobile full-screen (D-01)', () => {
  for (const needle of [
    'width:min(720px,100vw)',
    'height:100dvh',
    'inset:0 0 0 auto',
    'background:rgba(6,8,10,.66)',
    '@media (max-width:640px)',
  ]) {
    assert.ok(READER_CSS.includes(needle), `missing ${needle}`);
  }
  assert.match(READER_CSS, /\.reader-bar\{[^}]*flex:none/);
  assert.match(READER_CSS, /\.reader-body\{[^}]*overflow-y:auto/);
});

test('READER_CSS: the dialog never overrides its own display (UI-SPEC geometry note)', () => {
  const rule = /\.reader\{([^}]*)\}/.exec(READER_CSS);
  assert.ok(rule, '.reader rule exists');
  assert.ok(!/display\s*:/.test(rule[1]), '.reader must not declare display');
});

test('renderReaderShell: dialog hooks, accessible close and autofocus (D-02, D-03)', () => {
  const shell = renderReaderShell();
  for (const needle of [
    'id="reader"',
    'aria-labelledby="reader-title"',
    'id="reader-title"',
    'id="reader-badge"',
    'id="reader-close"',
    'aria-label="Close README"',
    'autofocus',
    'data-reader-state="content"',
    'aria-hidden="true"',
  ]) {
    assert.ok(shell.includes(needle), `missing ${needle}`);
  }
});

test('renderReaderShell: catalogue href is escaped and defaults to index.html', () => {
  assert.ok(renderReaderShell().includes('data-catalogue="index.html"'));
  assert.ok(renderReaderShell({ catalogueHref: '../index.html' }).includes('data-catalogue="../index.html"'));
  const hostile = 'x" onmouseover="alert(1)';
  const shell = renderReaderShell({ catalogueHref: hostile });
  assert.ok(!shell.includes(hostile));
  assert.ok(shell.includes(esc(hostile)));
});

test('READER_CSS: contains the Phase 12 rule map verbatim (REND-03)', () => {
  assert.ok(READER_CSS.includes(MARKDOWN_CSS));
});

test('READER_CSS: every markdown selector is scoped, never a bare tag (no leakage)', () => {
  const bare = ruleSelectors(READER_CSS).filter(isBareTagSelector);
  assert.deepEqual(bare, [], `bare selectors leak: ${bare.join(', ')}`);
  for (const scoped of ['.reader-body h1', '.reader-body h2', '.reader-body h3', '.reader-body h4', '.reader-body table', '.reader-body pre']) {
    assert.ok(READER_CSS.includes(scoped), `missing ${scoped}`);
  }
});

test('READER_CSS: the type scale is exactly 32/16/14/12px and 400/600 weights', () => {
  const sizes = [...READER_CSS.matchAll(/font-size\s*:\s*([^;}]+)/g)].map((m) => m[1].trim());
  assert.ok(sizes.length > 0);
  for (const size of sizes) assert.ok(['32px', '16px', '14px', '12px'].includes(size), `off-scale size ${size}`);
  const weights = [...READER_CSS.matchAll(/font-weight\s*:\s*([^;}]+)/g)].map((m) => m[1].trim());
  assert.ok(weights.length > 0);
  for (const weight of weights) assert.ok(['400', '600'].includes(weight), `off-scale weight ${weight}`);
});

test('READER_CSS: heading hierarchy is distinct by size, weight and rule', () => {
  assert.match(READER_CSS, /\.reader-body h1\{font-size:32px;font-weight:600;line-height:1\.2;margin:0 0 16px\}/);
  assert.match(READER_CSS, /\.reader-body h2\{font-size:16px;font-weight:600;line-height:1\.3;margin:32px 0 16px;padding-bottom:8px;border-bottom:1px solid var\(--line\)\}/);
  assert.match(READER_CSS, /\.reader-body h3\{font-size:16px;font-weight:600;line-height:1\.3;margin:24px 0 8px\}/);
  assert.match(READER_CSS, /\.reader-body h4\{font-size:14px;font-weight:600;line-height:1\.3;margin:16px 0 8px;color:var\(--dim\)\}/);
});

test('READER_CSS: tables and pre scroll locally, long strings wrap', () => {
  assert.match(READER_CSS, /\.reader-body table\{[^}]*overflow-x:auto/);
  assert.match(READER_CSS, /\.reader-body pre\{[^}]*overflow-x:auto/);
  assert.ok(READER_CSS.includes('overflow-wrap:anywhere'));
  assert.match(READER_CSS, /\.reader-body\{overflow-wrap:break-word\}/);
});

test('READER_CSS: entry-only motion gated on reduced motion, accent never used', () => {
  assert.ok(READER_CSS.includes('@media (prefers-reduced-motion: no-preference)'));
  assert.ok(READER_CSS.includes('@starting-style'));
  assert.ok(READER_CSS.includes('translateX(100%)'));
  assert.ok(!READER_CSS.includes('var(--accent)'), '--accent is reserved and unused by the drawer');
});
