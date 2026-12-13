import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { renderCatalogue, renderLightModeCss, THEME_TOGGLE_HTML, GENERATED_MARK } from './render.mjs';
import { parseHash } from './reader.mjs';
import { liveThemeFolders } from './themes.mjs';
import { ROOT_GENERATED_NAMES } from './artifacts.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const countOf = (haystack, needle) => haystack.split(needle).length - 1;

/** The catalogue script body - the last classic inline script on the page. */
function catalogueScript(html) {
  const bodies = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  assert.ok(bodies.length >= 1, 'at least one classic script');
  return bodies[bodies.length - 1];
}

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

test('seed entries are excluded from the grid but carded on the Upcoming shelf', () => {
  const html = renderCatalogue(
    manifestOf(entry(), entry({ id: 'seed_ui', folder: 'seed_ui', status: 'seed', pages: [], order: 2 })),
  );
  const grid = html.slice(html.indexOf('<main class="grid"'), html.indexOf('</main>'));
  assert.ok(!grid.includes('data-folder="seed_ui"'), 'the seed is not a grid card');
  assert.ok(!grid.includes('seed_ui/variants.html'), 'seed gets no variants anchor in either slice');
  assert.ok(html.includes('shelf-badge-seeded'), 'the seed appears as a Seeded shelf card');
  assert.ok(html.includes('id="seed_ui"'));
  assert.ok(html.includes('href="upcoming.html#seed_ui"'));
  assert.ok(!html.includes('seed theme'), 'the seed note is gone');
});

test('the root shelf is permanent (empty state included) and never borrows grid hooks', () => {
  const empty = renderCatalogue(manifestOf(entry()));
  assert.ok(empty.includes('<div class="shelf-empty">'), 'the empty shelf still renders');
  assert.ok(empty.includes('<h3 class="shelf-empty-heading">Every planned theme is live</h3>'));

  const planned = renderCatalogue(
    manifestOf(
      entry(),
      entry({ id: 'seed_ui', folder: 'seed_ui', status: 'seed', pages: [], order: 2 }),
    ),
    {},
    undefined,
    {
      schemaVersion: 1,
      planned: [
        { id: 'future_ui', title: 'Future', subtitle: 'Queued.', density: 'consumer', tags: ['alpha'], palette: ['#123456'], order: 3 },
      ],
    },
  );
  const cards = [...planned.matchAll(/<li class="shelf-card[^>]*>[\s\S]*?<\/li>/g)].map((m) => m[0]);
  assert.ok(cards.length >= 2, 'shelf cards exist to inspect');
  for (const card of cards) {
    assert.ok(!card.includes('data-folder'), 'shelf cards never carry the grid hook');
    assert.ok(!card.includes('data-density'), 'shelf cards never carry the grid hook');
  }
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

test('hero nav appends Component index then Theme preview then Design atlas then Browse themes then Upcoming, with no counts (CATL-19)', () => {
  const html = renderCatalogue(manifestOf(entry()));
  const seeds = html.indexOf('Seeds &amp; reference index');
  const component = html.indexOf('<a href="components.html">Component index</a>');
  const preview = html.indexOf('<a href="theme-preview.html">Theme preview</a>');
  const atlas = html.indexOf('<a href="atlas.html">Design atlas</a>');
  const browse = html.indexOf('<a href="#grid">Browse themes</a>');
  const upcoming = html.indexOf('<a href="#upcoming">Upcoming themes</a>');
  assert.ok(seeds >= 0 && component > seeds, 'Component index appended after Seeds & reference index');
  assert.ok(preview > component, 'Theme preview appended after Component index');
  assert.ok(atlas > preview, 'Design atlas appended after Theme preview');
  assert.ok(browse > atlas, 'Browse themes appended after Design atlas');
  assert.ok(upcoming > browse, 'Upcoming themes appended after Browse themes');
  assert.ok(upcoming < html.indexOf('</nav>', upcoming), 'both anchors sit inside the hero nav');
  const nav = html.slice(html.indexOf('<nav class="index-nav"'), html.indexOf('</nav>', html.indexOf('<nav class="index-nav"')));
  assert.ok(nav.length > 0, 'the hero nav is rendered');
  assert.ok(!/\d/.test(nav), 'no count in the rendered hero nav');
});

test('empty manifest renders all three hero page links and zero variants anchors (CATL-19, CATL-20)', () => {
  const html = renderCatalogue(manifestOf());
  assert.ok(html.includes('<a href="components.html">Component index</a>'));
  assert.ok(html.includes('<a href="theme-preview.html">Theme preview</a>'));
  assert.ok(html.includes('<a href="atlas.html">Design atlas</a>'));
  assert.ok(html.includes('<a href="#grid">Browse themes</a>'));
  assert.ok(html.includes('<a href="#upcoming">Upcoming themes</a>'));
  assert.equal((html.match(/class="variants"/g) ?? []).length, 0);
});

/* --------------------------------------------------------------------------
 * Real-corpus root contract (Phase 14). Every README is read once from disk.
 * ------------------------------------------------------------------------ */

function realReadmeCorpus() {
  const manifest = JSON.parse(readFileSync(join(root, 'mockups.json'), 'utf8'));
  const corpus = {
    root: readFileSync(join(root, 'README.md'), 'utf8'),
    references: readFileSync(join(root, 'references', 'INDEX.md'), 'utf8'),
  };
  for (const theme of manifest.mockups) {
    if (theme.status === 'seed') continue;
    corpus[theme.folder] = readFileSync(join(root, theme.folder, 'README.md'), 'utf8');
  }
  return { manifest, corpus };
}

function expectedRootKeys(manifest) {
  const themes = manifest.mockups
    .filter((e) => e.status !== 'seed' && e.pages.length > 0)
    .sort((a, b) => a.order - b.order)
    .map((e) => e.folder);
  return ['root', 'references', ...themes];
}

function templateSlices(html) {
  const starts = [...html.matchAll(/<template data-readme="([^"]+)"/g)];
  return starts.map((m, i) => ({
    key: m[1],
    start: m.index,
    html: html.slice(m.index, html.indexOf('</template>', m.index) + '</template>'.length),
    next: i + 1 < starts.length ? starts[i + 1].index : html.indexOf('<dialog'),
  }));
}

test('real corpus: manifest-ordered templates with page-relative raw paths, after the viewer, before the first script (D-03, D-04)', () => {
  const { manifest, corpus } = realReadmeCorpus();
  const html = renderCatalogue(manifest, corpus);
  const keys = expectedRootKeys(manifest);
  // root + references + one template per live theme. Derived from the real
  // manifest, not from expectedRootKeys itself (which keys already is).
  assert.equal(keys.length, 2 + liveThemeFolders(manifest).length);

  const tags = [...html.matchAll(/<template data-readme="([^"]+)" data-readme-title="[^"]*" data-readme-raw="([^"]*)">/g)];
  assert.deepEqual(tags.map((m) => m[1]), keys, 'manifest order: root, references, themes by order');
  const rawFor = (k) => (k === 'root' ? 'README.md' : k === 'references' ? 'references/INDEX.md' : `${k}/README.md`);
  tags.forEach((m, i) => assert.equal(m[2], rawFor(keys[i]), `raw path for ${keys[i]}`));

  const storeStart = html.indexOf('<template data-readme=');
  assert.ok(html.indexOf('id="viewer"') < storeStart, 'store sits after the viewer');
  assert.ok(storeStart < html.indexOf('<script'), 'store sits before the first script');
  for (const slice of templateSlices(html)) {
    assert.match(html.slice(slice.start + slice.html.length, slice.next), /^\s*$/, 'templates separated by whitespace only');
  }
});

test('real corpus: anchor/template set equality, markdown hrefs, dynamic Prompt wiring (D-01, D-02)', () => {
  const { manifest, corpus } = realReadmeCorpus();
  const html = renderCatalogue(manifest, corpus);
  const templateKeys = templateSlices(html).map((s) => s.key);
  const anchorTags = [...html.matchAll(/<a [^>]*data-readme="([^"]+)"[^>]*>/g)];
  assert.equal(
    anchorTags.length,
    3 + 2 * liveThemeFolders(manifest).length,
    '3 hero links + one README anchor per live theme in the cards and noscript',
  );
  const anchorKeys = new Set(anchorTags.map((m) => m[1]));
  assert.deepEqual([...anchorKeys].sort(), [...templateKeys].sort());
  for (const m of anchorTags) {
    const href = /href="([^"]*)"/.exec(m[0])[1];
    assert.match(href, /\.md(?:#.*)?$/, `anchor ${m[1]} keeps a markdown href: ${href}`);
  }

  const vcode = /<a id="vcode"[^>]*>/.exec(html)[0];
  assert.ok(!vcode.includes('data-readme'), 'the Prompt anchor is wired dynamically, not statically');
  assert.ok(html.includes('vcode.setAttribute("data-readme", folder)'));
  assert.ok(html.includes('vcode.setAttribute("data-readme-section", "original-prompt")'));
});

test('real corpus: reader script before the catalogue script, JSON data between, viewer guarded (D-05)', () => {
  const { manifest, corpus } = realReadmeCorpus();
  const html = renderCatalogue(manifest, corpus);
  assert.equal([...html.matchAll(/<script>/g)].length, 2, 'two classic inline scripts');
  assert.equal([...html.matchAll(/<script\b/g)].length, 3, 'plus the JSON data script');
  const scriptTags = [...html.matchAll(/<script\b([^>]*)>/g)].map((m) => m[1].trim());
  assert.deepEqual(scriptTags.filter((t) => t !== ''), ['type="application/json" id="catalogue-data"']);
  const reader = html.indexOf('showModal');
  const json = html.indexOf('JSON.parse(document.getElementById("catalogue-data")');
  const data = html.indexOf('id="catalogue-data"');
  assert.ok(reader >= 0 && data >= 0 && json >= 0);
  assert.ok(reader < data && data < json, 'reader first, then JSON data, then catalogue');
  assert.ok(html.includes('reader && reader.open'), 'viewer shortcuts are suppressed behind the drawer');
});

test('real corpus: counts and duplicate ids are scoped to the chrome slice; per-template ids are inert (D-07)', () => {
  const { manifest, corpus } = realReadmeCorpus();
  const html = renderCatalogue(manifest, corpus);
  const chrome = html.slice(0, html.indexOf('<template data-readme='));
  const ids = [...chrome.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, 'no duplicate id in the chrome');
  assert.equal(countOf(chrome, '<h1'), 1, 'one chrome h1');

  const slices = templateSlices(html).filter((s) => !['root', 'references'].includes(s.key));
  assert.equal(slices.length, liveThemeFolders(manifest).length);
  for (const slice of slices) {
    assert.equal(countOf(slice.html, 'id="original-prompt"'), 1, `${slice.key} has one original-prompt heading`);
  }
  const firstOrder = slices.find((s) => s.key === 'first_order_ui');
  assert.ok(firstOrder.html.includes('id="prompt-1"'), 'duplicate prompt headings get the -1 suffix, legally');
});

test('real corpus: per-depth link bases - root unprefixed, theme prefixed, references present (PITFALLS 5, 8)', () => {
  const { manifest, corpus } = realReadmeCorpus();
  const html = renderCatalogue(manifest, corpus);
  const sliceFor = (key) => templateSlices(html).find((s) => s.key === key).html;

  assert.ok(sliceFor('root').includes('href="appliance_ui/"'), 'root README links stay unprefixed');
  assert.ok(
    sliceFor('harry_potter_moodboard_ui').includes('href="harry_potter_moodboard_ui/references/harry-potter-moodboard.jpg"'),
    'theme README relative links are prefixed with the folder',
  );
  const references = /<template data-readme="references"[^>]*>/.exec(html)[0];
  assert.ok(references.includes('data-readme-raw="references/INDEX.md"'));
  for (const slice of templateSlices(html)) {
    assert.ok(!/href="\//.test(slice.html), `no leading-slash href in ${slice.key}`);
    assert.ok(!/href="\\\\/.test(slice.html), `no backslash href in ${slice.key}`);
  }
});

test('real corpus: deterministic bytes, order-independent corpus, hostile README cannot break out (D-04)', () => {
  const { manifest, corpus } = realReadmeCorpus();
  const first = renderCatalogue(manifest, corpus);
  assert.equal(renderCatalogue(manifest, corpus), first, 'two renders are byte-identical');
  const reversed = {};
  for (const key of Object.keys(corpus).reverse()) reversed[key] = corpus[key];
  assert.equal(renderCatalogue(manifest, reversed), first, 'corpus insertion order does not change bytes');

  const hostile = '# Evil\n\n</template><script>alert(1)</script>\n';
  const html = renderCatalogue(manifestOf(entry()), { demo_ui: hostile });
  const store = html.slice(html.indexOf('<template data-readme='), html.indexOf('</template>') + 11);
  assert.equal(countOf(store, '</template>'), 1, 'exactly one closing template tag');
  assert.ok(!/<script/i.test(store), 'no raw script inside the store');
});

test('empty corpus: no template, no dialog and exactly one classic script', () => {
  const html = renderCatalogue(manifestOf(entry()));
  assert.ok(!html.includes('<template'));
  assert.ok(!html.includes('<dialog'));
  assert.equal([...html.matchAll(/<script>/g)].length, 1, 'the catalogue script only');
});

/* --------------------------------------------------------------------------
 * Root router contract (Phase 15, D-01/D-04/D-05/D-07/D-09).
 * ------------------------------------------------------------------------ */

test('catalogue script: the shared union parser ships verbatim (D-01)', () => {
  const js = catalogueScript(renderCatalogue(manifestOf(entry())));
  assert.ok(js.includes(parseHash.toString()), 'parseHash source is embedded');
  assert.ok(js.includes('parseHash(location.hash, byFolder)'), 'call sites pass the folder map');
  assert.ok(!js.includes('function parseHash(hash, byFolder) {\n  function parseHash'), 'never nested twice');
  assert.equal(countOf(js, 'function parseHash(hash, byFolder)'), 1, 'one parser only');
});

test('catalogue script: one router popstate listener, no hashchange, no hash assignment (ROUT-02)', () => {
  const js = catalogueScript(renderCatalogue(manifestOf(entry())));
  // The only popstate listener on the router's own window; the preview iframe
  // gets its own listener for the dismiss walk, never the router.
  assert.equal(countOf(js, 'window.addEventListener("popstate"'), 1);
  assert.doesNotMatch(js, /addEventListener\("hashchange"/);
  assert.doesNotMatch(js, /location\.hash\s*=(?!=)/);
});

test('catalogue script: route never pushes and delegates the DOM close (D-04, D-07)', () => {
  const js = catalogueScript(renderCatalogue(manifestOf(entry())));
  const routeFn = js.slice(js.indexOf('function route()'));
  const routeBody = routeFn.slice(0, routeFn.indexOf('\n  }') + 4);
  assert.doesNotMatch(routeBody, /pushState\(/, 'never push during popstate');
  assert.ok(routeBody.includes('closeViewerDom'), 'route performs the DOM teardown');
  assert.ok(!routeBody.includes('dismissViewer'), 'route never moves history');
  const readmeAt = routeBody.indexOf('target.kind === "readme"');
  const readmeBranch = routeBody.slice(readmeAt, routeBody.indexOf('} else if', readmeAt));
  assert.ok(readmeBranch.includes('kd:reader-route'));
  assert.ok(!readmeBranch.includes('closeViewerDom'), 'the viewer stays underneath the drawer');
  assert.ok(
    routeBody.indexOf('target.kind === "viewer"') < routeBody.indexOf('target.kind === "readme"'),
    'the viewer branch precedes the readme branch (a README route never closes the viewer)',
  );
  assert.ok(
    routeBody.includes('viewer.hasAttribute("data-closing")'),
    'a dismiss-back onto a foreign hash still closes the viewer',
  );
});

test('catalogue script: viewer session entry, guarded dismiss and base seed (D-05, D-07)', () => {
  const js = catalogueScript(renderCatalogue(manifestOf(entry())));
  assert.ok(js.includes('history.replaceState({ kd: "base" }'));
  const dismiss = js.slice(js.indexOf('function dismissViewer'));
  const dismissBlock = dismiss.slice(0, dismiss.indexOf('\n  }') + 4);
  assert.match(dismissBlock, /if \(viewer\.hasAttribute\("data-closing"\)\) return;/, 'a pending dismiss cannot back twice');
  assert.match(dismissBlock, /history\.state/);
  assert.match(dismissBlock, /s\.kd === "viewer"/);
  assert.match(dismissBlock, /s\.origin !== "seed"/);
  assert.match(dismissBlock, /history\.back\(\)/);
  assert.match(dismissBlock, /history\.replaceState\(\{ kd: "base" \}/);
  assert.match(js, /vclose\.addEventListener\("click", dismissViewer\)/);
  assert.match(js, /e\.target === viewer\) dismissViewer\(\)/);
  assert.match(js, /else dismissViewer\(\)/, 'Esc closes the viewer through the guarded dismiss');
  // One entry per viewer session: stepping replaces, opening from closed pushes.
  assert.match(js, /if \(wasOpen\) history\.replaceState\(history\.state, "", url\);/);
  assert.match(js, /else history\.pushState\(\{ kd: "viewer", origin: "push" \}, "", url\);/);
  assert.ok(js.indexOf('if (opts.push)') < js.indexOf('vclose.focus'), 'the write happens before focus moves');
});

test('catalogue script: preview navigations replace the iframe entry and the dismiss walks past iframe-added ones', () => {
  const js = catalogueScript(renderCatalogue(manifestOf(entry())));
  // The joint session history is shared with the iframe: a src assignment per
  // preview appends an entry and the dismiss back() then traverses into the
  // iframe instead of the viewer's entry.
  const navigate = js.slice(js.indexOf('function navigateFrame'));
  const navigateBlock = navigate.slice(0, navigate.indexOf('\n  }') + 4);
  assert.match(navigateBlock, /frame\.contentWindow\.location\.replace\(src\)/);
  assert.ok(!js.includes('frame.src ='), 'no src assignment: every preview navigation replaces the joint-history entry');
  // A mockup can still add entries of its own: keep walking while dismissing.
  assert.match(js, /function dismissStep\(\) \{\n    if \(viewer\.hasAttribute\("data-closing"\)\) history\.back\(\);/);
  assert.match(js, /frame\.contentWindow\.addEventListener\("popstate", dismissStep\)/, 'same-document iframe entries drive the walk');
  assert.match(js, /frame\.onload = frameLoaded/, 'cross-document iframe entries drive the walk through load');
  const routeFn = js.slice(js.indexOf('function route()'));
  const routeBody = routeFn.slice(0, routeFn.indexOf('\n  }') + 4);
  assert.ok(
    routeBody.indexOf('dismissStep()') < routeBody.indexOf('open(target.folder'),
    'a dismiss that lands on the viewer entry steps past it instead of reopening',
  );
});

/* --------------------------------------------------------------------------
 * Root forward link contract (Phase 28, D-01..D-03).
 * ------------------------------------------------------------------------ */

const FORWARD_MARKUP = [
  '<a class="forward-main" href="components.html">Browse the component index <span aria-hidden="true">&#8594;</span></a>',
  '<span class="forward-json">Machine-readable: <a href="components.json" aria-label="Open components.json, the machine-readable component index">components.json</a></span>',
];

const FORWARD_CSS = [
  '.forward-note{max-width:1180px;margin:0 auto 16px;padding:0 20px;display:flex;flex-wrap:wrap;align-items:baseline;gap:8px 16px;font-size:14px;line-height:1.5}',
  '.forward-main{color:var(--kd-accent);font-size:16px;font-weight:600;text-decoration:none;border-bottom:1px dotted currentColor}',
  '.forward-json{color:var(--kd-text-muted)}',
  '.forward-json a{color:var(--kd-accent);font-family:var(--kd-font-mono);text-decoration:none;border-bottom:1px dotted currentColor}',
  '.forward-main:hover,.forward-main:focus-visible,.forward-json a:hover,.forward-json a:focus-visible{border-bottom-style:solid}',
  '.forward-note a:focus-visible{outline:2px solid var(--kd-accent-alt);outline-offset:2px}',
];

test('forward note: one paragraph after </main> and before the shelf section, never in noscript (D-01)', () => {
  const html = renderCatalogue(
    manifestOf(entry(), entry({ id: 'seed_ui', folder: 'seed_ui', status: 'seed', pages: [], order: 2 })),
  );
  assert.equal(countOf(html, '<p class="forward-note">'), 1, 'exactly one forward note');
  const note = html.indexOf('<p class="forward-note">');
  assert.ok(note > html.indexOf('</main>'), 'after the card grid');
  assert.ok(note < html.indexOf('<section class="shelf'), 'before the shelf section');
  const noscript = html.match(/<noscript>[\s\S]*?<\/noscript>/)[0];
  assert.ok(!noscript.includes('forward-note'), 'not inside noscript');
});

test('forward note: exact UI-SPEC markup with accessible link names (D-01)', () => {
  const html = renderCatalogue(manifestOf(entry()));
  for (const markup of FORWARD_MARKUP) assert.ok(html.includes(markup), `verbatim: ${markup}`);
});

test('forward note: the six UI-SPEC CSS rules are locked into the root style block (D-01)', () => {
  const html = renderCatalogue(manifestOf(entry()));
  const style = html.match(/<style>([\s\S]*?)<\/style>/)[1];
  for (const rule of FORWARD_CSS) assert.ok(style.includes(rule), `locked rule: ${rule}`);
});

test('forward note: 3 components anchors, the two new ones plain and relative (D-01)', () => {
  const html = renderCatalogue(manifestOf(entry()));
  const anchors = [...html.matchAll(/<a\b[^>]*href="[^"]*components[^"]*"/g)];
  assert.equal(anchors.length, 3, 'hero nav + components.html + components.json');

  const start = html.indexOf('<p class="forward-note">');
  const forward = html.slice(start, html.indexOf('</p>', start) + '</p>'.length);
  const forwardTags = [...forward.matchAll(/<a\b[^>]*>/g)].map((m) => m[0]);
  assert.equal(forwardTags.length, 2, 'two forward anchors');
  for (const tag of forwardTags) {
    assert.ok(!tag.includes('data-readme'), `no data-readme: ${tag}`);
    assert.ok(!/\starget=/.test(tag), `no target: ${tag}`);
    assert.ok(!/\srel=/.test(tag), `no rel: ${tag}`);
    assert.ok(!/\sdownload(=|\s|>)/.test(tag), `no download: ${tag}`);
    const href = /href="([^"]*)"/.exec(tag)[1];
    assert.ok(!href.startsWith('/'), `relative href: ${href}`);
  }
});

test('README: the machine-readable index line links components.html and components.json (D-02)', () => {
  const readme = readFileSync(join(root, 'README.md'), 'utf8');
  assert.ok(
    readme.includes(
      '**Machine-readable index:** [components.html](components.html) is the browsable component index; [components.json](components.json) is the same index as JSON.',
    ),
    'exact index line',
  );
  const targets = [...readme.matchAll(/\[([^\]]*)\]\(([^)]*)\)/g)]
    .filter((m) => m[1].includes('components'))
    .map((m) => m[2]);
  assert.deepEqual(targets, ['components.html', 'components.json']);
});

/* --------------------------------------------------------------------------
 * Light mode (WipEout paper console) contract.
 * ------------------------------------------------------------------------ */

const THEME_FILE = {
  defaultTheme: 'demo_ui',
  themes: {
    demo_ui: {
      background: '#040507',
      surface: '#12141a',
      border: '#5a6275',
      text: '#e6ebf0',
      textMuted: '#8b93a8',
      accent: '#ff1e38',
      accentAlt: '#3fe0d0',
      radius: '2px',
      fontSans: 'Arial Narrow, sans-serif',
      fontMono: 'Consolas, monospace',
    },
    wipeout_ui: {
      background: '#f7f9fb',
      surface: '#ffffff',
      border: '#0b0c10',
      text: '#0b0c10',
      textMuted: '#4a5568',
      accent: '#d1001a',
      accentAlt: '#002244',
      radius: '0',
      fontSans: 'Arial Narrow, sans-serif',
      fontMono: 'Consolas, monospace',
      effects: { motion: { kind: 'roll', intensity: 0.1 } },
    },
  },
};

test('light mode: toggle and WipEout token block ship only with a theme file', () => {
  const bare = renderCatalogue(manifestOf(entry()));
  assert.ok(!bare.includes('id="theme-toggle"'), 'no toggle without themes.json');
  assert.ok(!bare.includes(':root[data-mode="light"] {'), 'no light token block without themes.json');

  const html = renderCatalogue(manifestOf(entry()), {}, THEME_FILE);
  assert.equal(html.split(THEME_TOGGLE_HTML).length - 1, 1, 'one real toggle button, light off by default');
  assert.match(THEME_TOGGLE_HTML, /class="toggle-label">Light</);
  assert.ok(!THEME_TOGGLE_HTML.includes('aria-pressed'), 'the toggle is an action button, not a pressed-state toggle');
  assert.ok(html.includes(':root[data-mode="light"] {'), 'the light block is attribute-scoped');
  const lightBlock = renderLightModeCss(THEME_FILE);
  assert.equal(html.split(lightBlock).length - 1, 1, 'the engine light block ships exactly once');
  assert.ok(lightBlock.includes('--kd-background: #f7f9fb;'), 'light ground is the WipEout paper');
  assert.ok(lightBlock.includes('--kd-accent: #d1001a;'), 'light accent is AGRC red');
  assert.ok(lightBlock.includes('--kd-accent-alt: #002244;'), 'light accent-alt is HUD navy');
  assert.ok(lightBlock.includes('--kd-radius: 0;'), 'cut corners, no radius');
  assert.ok(lightBlock.includes('color-scheme: light;'), 'native controls follow the mode');
  assert.ok(!lightBlock.includes('kdfx'), 'the effect layer stays with the page, not the mode');
  assert.ok(html.includes(':root {\n  --kd-background: #040507;'), 'the incumbent dark block stays the default');
});

test('light mode: the client switch sets data-mode and persists the choice', () => {
  const js = catalogueScript(renderCatalogue(manifestOf(entry()), {}, THEME_FILE));
  assert.ok(js.includes('rootEl.setAttribute("data-mode", "light")'));
  assert.ok(js.includes('rootEl.removeAttribute("data-mode")'));
  assert.ok(js.includes('modeLabel.textContent = mode === "light" ? "Dark" : "Light"'), 'the label names the mode you will switch to');
  assert.ok(js.includes('localStorage.getItem("kd-page-mode")'));
  assert.ok(js.includes('localStorage.setItem("kd-page-mode"'));
});

/* --------------------------------------------------------------------------
 * Card slideshow contract (quick task 261213-ipw): the plate stays the
 * server-rendered default, the screenshot ships hidden, and one guarded
 * script reveals and rotates it.
 * ------------------------------------------------------------------------ */

const CARD_SHOT = /<img class="card-shot"[^>]*>/g;

test('slideshow: one hidden screenshot per card, folder-specific, with the plate kept', () => {
  const html = renderCatalogue(manifestOf(entry(), entry({ id: 'b_ui', folder: 'b_ui', order: 2 })));
  const shots = [...html.matchAll(CARD_SHOT)].map((m) => m[0]);
  assert.equal(shots.length, 2, 'one screenshot per card');
  assert.deepEqual(
    shots.map((tag) => /src="([^"]*)"/.exec(tag)[1]),
    ['thumbs/demo_ui.png', 'thumbs/b_ui.png'],
    'each card names its own folder, never a shared file',
  );
  for (const tag of shots) {
    assert.ok(tag.includes('alt=""'), 'the rotating image is decorative');
    assert.ok(tag.includes('aria-hidden="true"'), 'hidden from assistive tech');
    assert.ok(tag.includes('loading="lazy"'));
    assert.ok(tag.includes('width="408" height="194"'), 'matches the capture viewport');
    assert.ok(/\shidden>/.test(tag), 'no-JS keeps the plate: the shot ships hidden');
  }
  const card = html.slice(html.indexOf('data-folder="demo_ui"'), html.indexOf('</article>'));
  assert.ok(card.includes('<svg'), 'the plate stays inside the same card');
});

test('slideshow: one guarded script, reduced motion read before the single interval', () => {
  const js = catalogueScript(renderCatalogue(manifestOf(entry())));
  const start = js.indexOf('// --- Card slideshow');
  assert.ok(start >= 0, 'the slideshow block exists');
  const block = js.slice(start, js.indexOf('// --- Routing', start));
  assert.equal(countOf(block, 'prefers-reduced-motion'), 1, 'one guard only');
  const guard = block.indexOf('matchMedia("(prefers-reduced-motion: reduce)")');
  assert.ok(guard >= 0 && guard < block.indexOf('setInterval'), 'the guard is read before any timer');
  assert.ok(block.includes('clearInterval'), 'pausing clears the timer');
  for (const event of ['mouseenter', 'mouseleave', 'focusin', 'focusout']) {
    assert.ok(block.includes(`"${event}"`), `${event} pauses or resumes`);
  }
  assert.equal(countOf(block, 'setInterval'), 1, 'one interval source');
  assert.equal(countOf(js, 'setInterval'), countOf(block, 'setInterval'), 'the block is the only source');
});

test('slideshow: the overlay rules are locked into the style block and the plate box keeps its aspect', () => {
  const html = renderCatalogue(manifestOf(entry()));
  const style = html.match(/<style>([\s\S]*?)<\/style>/)[1];
  assert.ok(style.includes('.card-shot{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .6s ease}'));
  assert.ok(style.includes('.card-plate.is-shot .card-shot{opacity:1}'));
  assert.ok(style.includes('.card-plate{position:relative;aspect-ratio:21/10'), 'the fixed box is the no-layout-shift guarantee');
});

test('real corpus: every live theme has a 408x194 PNG screenshot under 100 KB', () => {
  const { manifest } = realReadmeCorpus();
  const expected = liveThemeFolders(manifest).map((folder) => `${folder}.png`).sort();
  const onDisk = readdirSync(join(root, 'thumbs')).filter((name) => name.endsWith('.png')).sort();
  assert.deepEqual(onDisk, expected, 'one screenshot per live theme: no missing, no orphans');
  for (const name of onDisk) {
    const buf = readFileSync(join(root, 'thumbs', name));
    assert.deepEqual(
      [...buf.subarray(0, 8)],
      [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
      `${name}: PNG signature`,
    );
    assert.equal(buf.readUInt32BE(16), 408, `${name}: width`);
    assert.equal(buf.readUInt32BE(20), 194, `${name}: height`);
    assert.ok(buf.length < 100 * 1024, `${name}: under 100 KB`);
  }
});

test('real corpus: every card-shot src resolves on disk and stays relative', () => {
  const { manifest, corpus } = realReadmeCorpus();
  const html = renderCatalogue(manifest, corpus);
  const srcs = [...html.matchAll(/<img class="card-shot" src="([^"]*)"/g)].map((m) => m[1]);
  assert.equal(srcs.length, liveThemeFolders(manifest).length);
  for (const src of srcs) {
    assert.ok(!src.startsWith('/'), `project Pages live under /kracked_designs/: ${src}`);
    assert.ok(existsSync(join(root, src)), `exists: ${src}`);
  }
});

test('shoot-thumbs is zero-dependency local tooling, never a generated artifact', () => {
  const script = readFileSync(join(root, 'scripts', 'shoot-thumbs.mjs'), 'utf8');
  const specifiers = [...script.matchAll(/from\s+['"]([^'"]+)['"]/g)].map((m) => m[1]);
  assert.ok(specifiers.length > 0, 'imports were found');
  for (const specifier of specifiers) {
    assert.ok(specifier.startsWith('node:') || specifier.startsWith('./'), `builtin or local only: ${specifier}`);
  }
  assert.ok(!ROOT_GENERATED_NAMES.has('shoot-thumbs.mjs'), 'screenshots are not generated artifacts');
});
