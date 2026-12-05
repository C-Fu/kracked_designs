import { test } from 'node:test';
import assert from 'node:assert/strict';

import { renderCatalogue, GENERATED_MARK } from './render.mjs';

function entry(over = {}) {
  return {
    id: 'demo_ui',
    folder: 'demo_ui',
    title: 'Demo Title',
    subtitle: 'A demo subtitle.',
    density: 'consumer',
    tags: ['alpha', 'beta'],
    palette: ['#FF0000', '#00FF00'],
    prompt: 'Generate a one page html mockup.',
    prompt_reconstructed: false,
    pages: [{ path: 'index.html', label: 'Main', default: true }],
    references: [],
    order: 1,
    status: 'live',
    ...over,
  };
}

const manifestOf = (...mockups) => ({ schemaVersion: 1, mockups });

test('render is deterministic', () => {
  const a = renderCatalogue(manifestOf(entry(), entry({ id: 'b_ui', folder: 'b_ui', order: 2 })));
  const b = renderCatalogue(manifestOf(entry(), entry({ id: 'b_ui', folder: 'b_ui', order: 2 })));
  assert.equal(a, b);
});

test('a manifest edit changes the rendered page (so --check is not vacuous)', () => {
  const a = renderCatalogue(manifestOf(entry()));
  const b = renderCatalogue(manifestOf(entry({ subtitle: 'Changed.' })));
  assert.notEqual(a, b);
});

test('the page is marked as generated', () => {
  const html = renderCatalogue(manifestOf(entry()));
  assert.ok(html.includes(GENERATED_MARK));
});

test('seed entries are excluded from the grid', () => {
  const html = renderCatalogue(
    manifestOf(entry(), entry({ id: 'seed_ui', folder: 'seed_ui', status: 'seed', pages: [], order: 2 })),
  );
  assert.ok(!html.includes('data-folder="seed_ui"'));
  assert.match(html, /seed theme/);
});

test('cards carry the data discovery needs', () => {
  const html = renderCatalogue(manifestOf(entry()));
  assert.match(html, /data-density="consumer"/);
  assert.match(html, /data-tags="alpha beta"/);
  assert.match(html, /class="tag" data-tag="alpha"/);
  assert.match(html, /href="demo_ui\/README.md"/);
  assert.match(html, /href="#\/demo_ui\/index.html"/);
});

test('exactly one iframe exists, and it is lazy', () => {
  const html = renderCatalogue(manifestOf(entry(), entry({ id: 'b_ui', folder: 'b_ui', order: 2 })));
  const frames = html.match(/<iframe\b/g) ?? [];
  assert.equal(frames.length, 1);
  assert.match(html, /<iframe[^>]*loading="lazy"/);
});

test('noscript lists every page as a real link', () => {
  const html = renderCatalogue(
    manifestOf(entry({ pages: [
      { path: 'index.html', label: 'Main', default: true },
      { path: 'dark.html', label: 'Dark', default: false },
    ] })),
  );
  const noscript = html.match(/<noscript>[\s\S]*?<\/noscript>/)[0];
  assert.ok(noscript.includes('href="demo_ui/index.html"'));
  assert.ok(noscript.includes('href="demo_ui/dark.html"'));
  assert.ok(noscript.includes('href="demo_ui/README.md"'));
});

test('embedded JSON cannot close the script tag', () => {
  const html = renderCatalogue(manifestOf(entry({ title: 'x</script><script>alert(1)</script>' })));
  const data = html.match(/<script type="application\/json" id="catalogue-data">([\s\S]*?)<\/script>/)[1];
  assert.ok(!data.includes('</script'));
  assert.ok(data.includes('\\u003c'));
});

test('heap payloads are escaped in HTML', () => {
  const html = renderCatalogue(manifestOf(entry({ title: '<img src=x onerror=alert(1)>' })));
  assert.ok(!html.includes('<img src=x onerror'));
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
});
