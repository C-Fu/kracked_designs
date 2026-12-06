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
  assert.ok(!html.includes('seed_ui/variants.html'), 'seed gets no variants anchor in either slice');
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
  assert.ok(
    noscript.includes('<a href="demo_ui/variants.html" aria-label="Open Demo Title variants">Variants</a>'),
    'noscript Variants twin alongside the retained page links',
  );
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
  const quoted = renderCatalogue(manifestOf(entry({ title: 'Bad "Quoted" Title' })));
  assert.ok(
    quoted.includes('aria-label="Open Bad &quot;Quoted&quot; Title variants — 1 page"'),
    'quote-bearing title is &quot;-escaped inside the aria-label',
  );
  assert.ok(!quoted.includes('aria-label="Open Bad "Quoted"'), 'no unescaped attribute breakout');
});

test('hero nav appends Component index then Browse themes after Seeds, with no counts (CATL-19)', () => {
  const html = renderCatalogue(manifestOf(entry()));
  const seeds = html.indexOf('Seeds &amp; reference index');
  const component = html.indexOf('<a href="components.html">Component index</a>');
  const browse = html.indexOf('<a href="#grid">Browse themes</a>');
  assert.ok(seeds >= 0 && component > seeds, 'Component index appended after Seeds & reference index');
  assert.ok(browse > component, 'Browse themes appended after Component index');
  assert.ok(browse < html.indexOf('</nav>', browse), 'both anchors sit inside the hero nav');
  for (const label of ['Component index', 'Browse themes']) {
    assert.ok(!/\d/.test(label), `no count in hero label: ${label}`);
  }
});

test('empty manifest renders both hero links and zero variants anchors (CATL-19, CATL-20)', () => {
  const html = renderCatalogue(manifestOf());
  assert.ok(html.includes('<a href="components.html">Component index</a>'));
  assert.ok(html.includes('<a href="#grid">Browse themes</a>'));
  assert.equal((html.match(/class="variants"/g) ?? []).length, 0);
});
