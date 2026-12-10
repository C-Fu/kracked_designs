import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm, readdir, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  READER_CSS,
  SHARED_LINK_CSS,
  renderReaderShell,
  renderTemplateStore,
  inlineScript,
  READER_CORE_JS,
  READER_CORE_JS_MERGED,
  README_ROUTE_JS,
  parseHash,
  readerTocEntries,
  readerTocNest,
  readerTocOpen,
  readerMatchRanges,
  readerMatchLabel,
  readerStepIndex,
  loadReadmeCorpus,
  readmeTitle,
  readmeTemplateEntries,
  readmeAnchorAttrs,
} from './reader.mjs';
import { esc } from './html.mjs';
import { GENERATED_MARK } from './render.mjs';
import { MARKDOWN_CSS, renderMarkdown } from './markdown.mjs';
import { COMPONENTS_FILTER_JS } from './components.mjs';

const countOf = (haystack, needle) => haystack.split(needle).length - 1;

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
  assert.match(READER_CSS, /\.reader-body h2\{font-size:16px;font-weight:600;line-height:1\.3;margin:32px 0 16px;padding-bottom:8px;border-bottom:1px solid var\(--kd-border\)\}/);
  assert.match(READER_CSS, /\.reader-body h3\{font-size:16px;font-weight:600;line-height:1\.3;margin:24px 0 8px\}/);
  assert.match(READER_CSS, /\.reader-body h4\{font-size:14px;font-weight:600;line-height:1\.3;margin:16px 0 8px;color:var\(--kd-text-muted\)\}/);
});

test('READER_CSS: tables and pre scroll locally, long strings wrap', () => {
  assert.match(READER_CSS, /\.reader-body table\{[^}]*overflow-x:auto/);
  assert.match(READER_CSS, /\.reader-body pre\{[^}]*overflow-x:auto/);
  assert.ok(READER_CSS.includes('overflow-wrap:anywhere'));
  assert.match(READER_CSS, /\.reader-body\{overflow-wrap:break-word\}/);
});

test('READER_CSS: entry-only motion gated on reduced motion, accent allowlisted (D-01, D-02)', () => {
  assert.ok(READER_CSS.includes('@media (prefers-reduced-motion: no-preference)'));
  assert.ok(READER_CSS.includes('@starting-style'));
  assert.ok(READER_CSS.includes('translateX(100%)'));

  const ACCENT_ALLOWED = [
    '.reader-body a',
    '.reader-toc-link[aria-current="location"]',
    '.reader-body mark[data-reader-match]',
  ];
  const accentSelectors = [];
  for (const match of READER_CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!/var\(--kd-accent\)/.test(match[2])) continue;
    for (const part of match[1].split(',')) {
      const selector = part.trim();
      if (selector && !selector.startsWith('@')) accentSelectors.push(selector);
    }
  }
  assert.ok(accentSelectors.length > 0, 'the accent is used by the allowlisted rules');
  for (const selector of accentSelectors) {
    assert.ok(ACCENT_ALLOWED.includes(selector), `unexpected var(--kd-accent) selector: ${selector}`);
  }
  for (const selector of ACCENT_ALLOWED) {
    assert.ok(READER_CSS.includes(`${selector}{`), `allowed accent selector is missing: ${selector}`);
  }
});

test('READER_CSS: no private palette - zero legacy names and no :root block (M2)', () => {
  const legacy = READER_CSS.match(/var\(--(bg|panel|line|text|dim|accent|accent-2|radius|mono|sans)\)/g) || [];
  assert.deepEqual(legacy, [], `legacy names remain: ${legacy.join(', ')}`);
  assert.doesNotMatch(READER_CSS, /:root\s*\{/, 'the drawer inherits the page theme block instead of declaring one');
});

test('renderTemplateStore: caller order is preserved and empty input is empty output', () => {
  const entries = [
    { key: 'b_theme', title: 'B', html: '<h1 id="b">B</h1>' },
    { key: 'a_theme', title: 'A', html: '<h1 id="a">A</h1>' },
  ];
  const out = renderTemplateStore(entries);
  assert.ok(out.indexOf('data-readme="b_theme"') < out.indexOf('data-readme="a_theme"'));
  assert.equal(renderTemplateStore([]), '');
});

test('renderTemplateStore: attribute values are escaped, raw only when provided', () => {
  const title = '"><img src=x onerror=alert(1)>';
  const raw = 'a&b"<c';
  const out = renderTemplateStore([{ key: 'gundam_ui', title, html: '<p>x</p>', raw }]);
  assert.ok(out.includes(`data-readme-title="${esc(title)}"`));
  assert.ok(out.includes(`data-readme-raw="${esc(raw)}"`));
  assert.ok(!out.includes('"><img'));
  assert.ok(!renderTemplateStore([{ key: 'gundam_ui', html: '' }]).includes('data-readme-raw'));
  assert.ok(renderTemplateStore([{ key: 'gundam_ui', html: '' }]).includes('data-readme-title="gundam_ui"'));
});

test('renderTemplateStore: invalid and duplicate keys throw, output is deterministic', () => {
  assert.throws(() => renderTemplateStore([{ key: 'bad key', html: '' }]), TypeError);
  assert.throws(() => renderTemplateStore([{ key: '', html: '' }]), TypeError);
  assert.throws(() => renderTemplateStore('nope'), TypeError);
  assert.throws(
    () => renderTemplateStore([{ key: 'dup', html: '' }, { key: 'dup', html: '' }]),
    /duplicate README key/,
  );
  const entries = [{ key: 'root', title: 'Root', html: '<p>r</p>' }];
  assert.equal(renderTemplateStore(entries), renderTemplateStore(entries));
});

test('inlineScript: one classic script, part order kept, empty parts ignored', () => {
  const out = inlineScript('a', '', 'b');
  assert.equal((out.match(/<script/g) || []).length, 1);
  assert.equal((out.match(/<\/script>/g) || []).length, 1);
  assert.ok(out.indexOf('a') < out.indexOf('b'));
  assert.ok(!/\ssrc=/.test(out));
  assert.ok(!/\stype=/.test(out));
});

test('inlineScript: a hostile payload cannot break out of the script tag', () => {
  const out = inlineScript('x</script><script>alert(1)</script>');
  assert.equal((out.match(/<\/script/gi) || []).length, 1);
  assert.ok(out.includes('x<\\/script>'));
});

test('READER_CORE_JS_MERGED: the same core with only the two writer lines merged (D-05)', () => {
  assert.doesNotThrow(() => new Function(READER_CORE_JS));
  assert.doesNotThrow(() => new Function(READER_CORE_JS_MERGED));
  for (const core of [READER_CORE_JS, READER_CORE_JS_MERGED]) {
    assert.equal(countOf(core, 'history.pushState('), 1);
    assert.equal(countOf(core, 'history.replaceState('), 1);
    assert.equal(countOf(core, 'history.back('), 1);
  }
  assert.equal(countOf(READER_CORE_JS_MERGED, 'Object.assign({}, history.state, state)'), 2);
  assert.ok(!READER_CORE_JS.includes('Object.assign({}, history.state'));
  assert.equal(
    READER_CORE_JS_MERGED.split('Object.assign({}, history.state, state)').join('state'),
    READER_CORE_JS,
    'merging the two writer lines back to the plain ones yields READER_CORE_JS exactly',
  );
});

test('READER_CORE_JS: parses and is a guarded IIFE with the native dialog path (D-09)', () => {
  assert.doesNotThrow(() => new Function(READER_CORE_JS));
  assert.match(READER_CORE_JS, /^\(function \(\) \{/);
  assert.ok(READER_CORE_JS.includes('"use strict"'));
  assert.ok(READER_CORE_JS.includes('showModal()'));
  assert.ok(READER_CORE_JS.includes('replaceChildren('));
  assert.ok(READER_CORE_JS.includes('cloneNode(true)'));
  assert.ok(READER_CORE_JS.includes('Object.create(null)'));
  assert.ok(READER_CORE_JS.includes('data-reader-state'));
  assert.ok(READER_CORE_JS.includes('focus({ preventScroll: true })'));
  assert.ok(READER_CORE_JS.includes('isConnected'));
  assert.match(READER_CORE_JS, /e\.button !== 0 \|\| e\.ctrlKey \|\| e\.metaKey \|\| e\.shiftKey \|\| e\.altKey/);
});

test('READER_CORE_JS: no innerHTML family, one guarded history writer, no globals or storage', () => {
  assert.doesNotMatch(READER_CORE_JS, /innerHTML|insertAdjacentHTML|outerHTML|document\.write/);
  assert.equal(countOf(READER_CORE_JS, 'history.pushState('), 1, 'exactly one push');
  assert.equal(countOf(READER_CORE_JS, 'history.replaceState('), 1, 'exactly one replace');
  assert.equal(countOf(READER_CORE_JS, 'history.back('), 1, 'exactly one back');
  assert.ok(READER_CORE_JS.includes('history.state'), 'the dismiss guard reads history.state');
  assert.doesNotMatch(READER_CORE_JS, /hashchange|location\.hash\s*=/);
  const routeHandler = READER_CORE_JS.slice(READER_CORE_JS.indexOf('addEventListener("kd:reader-route"'));
  const routeBlock = routeHandler.slice(0, routeHandler.indexOf('});') + 3);
  assert.doesNotMatch(routeBlock, /pushState/, 'never pushes from the route handler');
  const dismiss = READER_CORE_JS.slice(READER_CORE_JS.indexOf('function dismissReader'));
  const dismissBlock = dismiss.slice(0, dismiss.indexOf('\n  }') + 4);
  assert.match(dismissBlock, /if \(dialog\.hasAttribute\("data-closing"\)\) return;/, 'a pending dismiss cannot back twice');
  assert.match(dismissBlock, /history\.back\(\)/, 'back lives in dismissReader');
  assert.doesNotMatch(READER_CORE_JS, /window\.[A-Za-z_$]+\s*=/);
  assert.doesNotMatch(READER_CORE_JS, /localStorage|sessionStorage/);
});

test('READER_CORE_JS: one overlay stack owns Esc, routed through the cancel event (D-04)', () => {
  assert.ok(READER_CORE_JS.includes('function pushSurface('));
  assert.ok(READER_CORE_JS.includes('function popSurface('));
  assert.ok(READER_CORE_JS.includes('function topSurface('));
  assert.match(
    READER_CORE_JS,
    /if \(!dialog\.open\) \{\s*dialog\.showModal\(\);\s*pushSurface\(\{ id: "reader", close: closeSurface \}\);\s*lockScroll\(\);/,
  );
  const cancel = READER_CORE_JS.slice(READER_CORE_JS.indexOf('addEventListener("cancel"'));
  const cancelBlock = cancel.slice(0, cancel.indexOf('});') + 3);
  assert.match(cancelBlock, /preventDefault\(\)/);
  assert.match(cancelBlock, /topSurface\(\)/);
  const guard = READER_CORE_JS.slice(READER_CORE_JS.indexOf('function guardEscape'));
  const guardBlock = guard.slice(0, guard.indexOf('\n  }') + 4);
  assert.match(guardBlock, /stopImmediatePropagation\(\)/);
  assert.doesNotMatch(guardBlock, /preventDefault/);
});

test('READER_CORE_JS: scroll lock is refcounted and restores the exact inline values (D-06)', () => {
  for (const needle of [
    'lockCount',
    'savedOverflow',
    'savedPadding',
    'document.documentElement.clientWidth',
    'overflow = "hidden"',
    'paddingRight',
  ]) {
    assert.ok(READER_CORE_JS.includes(needle), `missing ${needle}`);
  }
  assert.match(READER_CORE_JS, /lockCount \+= 1/);
  assert.match(READER_CORE_JS, /lockCount -= 1/);
  assert.match(
    READER_CORE_JS,
    /if \(lockCount === 0\) \{\s*document\.body\.style\.overflow = savedOverflow;\s*document\.body\.style\.paddingRight = savedPadding;/,
  );
});

test('READER_CORE_JS: backdrop closes only on dialog pointerdown + click with no selection (PITFALLS 22)', () => {
  assert.ok(READER_CORE_JS.includes('pointerdown'));
  assert.ok(READER_CORE_JS.includes('getSelection'));
  assert.ok(READER_CORE_JS.includes('e.target === dialog'));
  assert.ok(READER_CORE_JS.includes('pointerOnDialog'));
});

test('READER_CORE_JS: three states, DOM-built copy and scheme-checked hrefs (D-08)', () => {
  for (const state of ['"content"', '"missing"', '"empty"']) {
    assert.ok(READER_CORE_JS.includes(state), `missing state ${state}`);
  }
  assert.ok(READER_CORE_JS.includes('createElement'));
  assert.ok(READER_CORE_JS.includes('textContent'));
  assert.ok(!READER_CORE_JS.includes('innerHTML'));
  assert.ok(READER_CORE_JS.includes('/^([a-z][a-z0-9+.-]*):/i'));
  assert.ok(READER_CORE_JS.includes('/^https?$/i'));
  assert.ok(READER_CORE_JS.includes('querySelectorAll("[id]")'));
  assert.ok(!/querySelector\([^)]*decodeURIComponent/.test(READER_CORE_JS));
});

test('README_ROUTE_JS: readme-only union parse, guarded decode, popstate only, no history writes', () => {
  assert.doesNotThrow(() => new Function(README_ROUTE_JS));
  assert.match(README_ROUTE_JS, /^\(function \(\) \{/);
  assert.ok(README_ROUTE_JS.includes('popstate'));
  assert.ok(README_ROUTE_JS.includes(parseHash.toString()), 'ships the shared parser source');
  assert.ok(README_ROUTE_JS.includes('decodeURIComponent'));
  assert.ok(README_ROUTE_JS.includes('try {'));
  assert.doesNotMatch(README_ROUTE_JS, /history\.|pushState|replaceState|hashchange|location\.hash\s*=(?!=)/);
  assert.doesNotMatch(README_ROUTE_JS, /window\.[A-Za-z_$]+\s*=/);
  const routeFn = README_ROUTE_JS.slice(README_ROUTE_JS.indexOf('function route'));
  const routeBody = routeFn.slice(0, routeFn.indexOf('\n  }') + 4);
  assert.ok(
    routeBody.indexOf('kind === "readme"') < routeBody.indexOf('kd:reader-route-close'),
    'the readme branch precedes any close dispatch',
  );
  assert.match(
    routeBody,
    /location\.hash === "" \|\| location\.hash === "#" \|\| dialog\.hasAttribute\("data-closing"\)/,
    'a close is reachable only for the base hash or a pending dismiss',
  );
});

test('READER_CORE_JS: route events bridge through the DOM and opening announces kd:reader-open', () => {
  assert.ok(READER_CORE_JS.includes('addEventListener("kd:reader-route"'));
  assert.ok(READER_CORE_JS.includes('addEventListener("kd:reader-route-close"'));
  assert.ok(READER_CORE_JS.includes('new CustomEvent("kd:reader-open"'));
});

test('inlineScript: core composes before the route glue into exactly one script', () => {
  const out = inlineScript(READER_CORE_JS, README_ROUTE_JS);
  assert.equal((out.match(/<script/g) || []).length, 1);
  assert.equal((out.match(/<\/script>/g) || []).length, 1);
  assert.ok(out.indexOf(READER_CORE_JS) < out.indexOf(README_ROUTE_JS));
});

test('reader and components filter coexist as separate IIFEs with no shared state (D-07)', () => {
  for (const script of [READER_CORE_JS, README_ROUTE_JS, COMPONENTS_FILTER_JS]) {
    assert.doesNotMatch(script, /window\.[A-Za-z_$]+\s*=/);
  }
  for (const id of [
    'filter-bar',
    'component-search',
    'component-theme',
    'component-status',
    'filter-clear',
    'filter-count',
    'filter-live',
    'filter-empty',
    'filter-empty-echo',
    'filter-empty-clear',
  ]) {
    assert.ok(!READER_CORE_JS.includes(id), `reader core references ${id}`);
  }
  for (const id of ['reader-title', 'reader-badge', 'reader-close', 'reader-body', 'kd:reader']) {
    assert.ok(!COMPONENTS_FILTER_JS.includes(id), `filter references ${id}`);
  }
});

test('parseHash: the shared union table never collides and never throws (D-01)', () => {
  const byFolder = { gundam_ui: { pages: [{ path: 'index.html' }, { path: 'dark.html' }] } };
  const rows = [
    ['', { kind: 'none' }],
    ['#', { kind: 'none' }],
    ['#grid', { kind: 'none' }],
    ['#READMe/x', { kind: 'none' }],
    ['#/gundam_ui/index.html', { kind: 'viewer', folder: 'gundam_ui', pagePath: 'index.html' }],
    ['#/gundam_ui', { kind: 'viewer', folder: 'gundam_ui', pagePath: 'index.html' }],
    ['#/gundam_ui/dark.html', { kind: 'viewer', folder: 'gundam_ui', pagePath: 'dark.html' }],
    ['#readme/gundam_ui', { kind: 'readme', key: 'gundam_ui', section: '' }],
    ['#readme/gundam_ui/original-prompt', { kind: 'readme', key: 'gundam_ui', section: 'original-prompt' }],
    ['#readme/gundam_ui/a/b', { kind: 'readme', key: 'gundam_ui', section: 'a/b' }],
    ['#readme', { kind: 'readme', key: '', section: '' }],
    ['#readme/', { kind: 'readme', key: '', section: '' }],
    ['#readme/gundam_ui#original-prompt', { kind: 'readme', key: 'gundam_ui#original-prompt', section: '' }],
    ['#readme/%E0%A4%A', { kind: 'readme', key: '%E0%A4%A', section: '' }],
    ['#readme/gundam_ui%2Fdark', { kind: 'readme', key: 'gundam_ui/dark', section: '' }],
  ];
  for (const [hash, expected] of rows) {
    assert.deepEqual(parseHash(hash, byFolder), expected, `hash ${JSON.stringify(hash)}`);
  }
  assert.deepEqual(
    parseHash('#readme/gundam_ui%2Fdark', null),
    { kind: 'readme', key: 'gundam_ui/dark', section: '' },
    'the readme grammar needs no folder map',
  );
  assert.equal(parseHash('#/gundam_ui', null).kind, 'none', 'the viewer grammar requires the folder map');
  assert.equal(parseHash('#gundam_ui', null).kind, 'none', "components' folder anchor is foreign, not a route");
  assert.deepEqual(
    parseHash('#gundam_ui', byFolder),
    { kind: 'viewer', folder: 'gundam_ui', pagePath: 'index.html' },
    'on root the same fragment is the folder default-page viewer route',
  );
  assert.doesNotThrow(() => parseHash('%', null));
  assert.doesNotThrow(() => parseHash(undefined, null));
});

test('parseHash: its exact source ships in the drawer core and the route glue', () => {
  assert.ok(READER_CORE_JS.includes(parseHash.toString()));
  assert.ok(README_ROUTE_JS.includes(parseHash.toString()));
});

test('READER_CORE_JS: one writer - push from closed, seed on cold, replace within (D-03, D-05)', () => {
  assert.match(READER_CORE_JS, /if \(mode === "push"\) pushEntry\(entryState\(key, section, "push"\)/);
  assert.match(READER_CORE_JS, /mode === "seed"[^\n]*replaceEntry\(entryState\(key, section, "seed"\)/);
  assert.match(READER_CORE_JS, /mode === "replace"[^\n]*originOf\(\) \|\| "push"/);
  assert.match(READER_CORE_JS, /dialog\.open \? "replace" : "push"/);
  assert.match(READER_CORE_JS, /detail\.cold \? "seed" : "none"/);
});

test('READER_CORE_JS: dismiss is a guarded back, seed replaces to base (D-04, D-05)', () => {
  const dismiss = READER_CORE_JS.slice(READER_CORE_JS.indexOf('function dismissReader'));
  const block = dismiss.slice(0, dismiss.indexOf('\n  }') + 4);
  assert.match(block, /history\.state/);
  assert.match(block, /s\.kd === "readme"/);
  assert.match(block, /s\.origin !== "seed"/);
  assert.match(block, /dialog\.setAttribute\("data-closing", ""\)/);
  assert.match(block, /history\.back\(\)/);
  assert.match(block, /replaceEntry\(\{ kd: "base" \}, location\.pathname \+ location\.search\)/);
  assert.match(READER_CORE_JS, /pushSurface\(\{ id: "reader", close: closeSurface \}\)/, 'the surface keeps closeSurface');
  assert.match(READER_CORE_JS, /closeBtn\.addEventListener\("click", dismissReader\)/);
});

test('READER_CORE_JS: body section links replace the entry and never push (D-06)', () => {
  const handler = READER_CORE_JS.slice(READER_CORE_JS.indexOf('body.addEventListener("click"'));
  const block = handler.slice(0, handler.indexOf('\n  });') + 5);
  assert.match(block, /parseHash\(anchor\.getAttribute\("href"\), null\)/);
  assert.match(block, /replaceEntry\(/);
  assert.doesNotMatch(block, /pushEntry|pushState/);
  assert.match(block, /target\.key === currentKey/);
  assert.match(block, /openReader\(target\.key, target\.section, null, "replace"\)/);
});

test('readerTocEntries: h2-h4 only, id required, trimmed text with the id as fallback (D-01)', () => {
  const make = (tagName, id, textContent) => ({ tagName, id, textContent });
  const headings = [
    make('H2', 're', '  Re  '),
    make('H3', 'details', 'Details'),
    make('H1', 'title', 'Title'),
    make('H4', '', 'No id'),
    make('H4', 'empty', '   '),
  ];
  assert.deepEqual(readerTocEntries(headings), [
    { level: 2, id: 're', text: 'Re' },
    { level: 3, id: 'details', text: 'Details' },
    { level: 4, id: 'empty', text: 'empty' },
  ]);
  assert.deepEqual(readerTocEntries([]), []);
});

test('readerTocNest: relative nesting, a level skip nests under the nearest shallower entry (D-01)', () => {
  const entries = (levels) => levels.map((level, index) => ({ level, id: `h${level}-${index}`, text: `H${level}` }));
  const nested = readerTocNest(entries([2, 3, 3, 4, 2]));
  assert.equal(nested.length, 2);
  assert.equal(nested[0].entry.level, 2);
  assert.equal(nested[0].children.length, 2);
  assert.equal(nested[0].children[0].children.length, 0);
  assert.equal(nested[0].children[1].children.length, 1);
  assert.equal(nested[1].entry.level, 2);
  assert.equal(nested[1].children.length, 0);
  const skip = readerTocNest(entries([2, 4]));
  assert.equal(skip.length, 1);
  assert.equal(skip[0].children[0].entry.level, 4, 'h4 nests directly under h2');
  assert.deepEqual(readerTocNest([]), []);
});

test('readerTocOpen: open for one through ten entries, closed at zero and eleven (D-01)', () => {
  assert.equal(readerTocOpen(0), false);
  assert.equal(readerTocOpen(1), true);
  assert.equal(readerTocOpen(10), true);
  assert.equal(readerTocOpen(11), false);
});

test('READER_CORE_JS: ships the TOC helper sources', () => {
  for (const helper of [readerTocEntries, readerTocNest, readerTocOpen]) {
    assert.ok(READER_CORE_JS.includes(helper.toString()), `${helper.name} source missing`);
  }
});

test('READER_CORE_JS: the TOC is built on the clone only, from routeUrl hrefs', () => {
  for (const write of ['content.appendChild', 'content.replaceChildren', 'content.textContent', 'content.innerHTML']) {
    assert.ok(!READER_CORE_JS.includes(write), `template content write: ${write}`);
  }
  assert.equal(countOf(READER_CORE_JS, 'cloneNode(true)'), 1);
  assert.ok(READER_CORE_JS.includes('body.insertBefore(details, body.firstChild)'));
  assert.ok(READER_CORE_JS.includes('link.setAttribute("href", routeUrl(key, items[i].entry.id))'));
  assert.ok(READER_CORE_JS.includes('"Contents (" + entries.length + ")"'));
  assert.ok(READER_CORE_JS.includes('nav.setAttribute("aria-label", "README sections")'));
});

test('READER_CORE_JS: one IO per session with the locked options, disconnected in teardown (D-02)', () => {
  assert.ok(READER_CORE_JS.includes('typeof IntersectionObserver !== "function"'));
  assert.ok(READER_CORE_JS.includes('root: body, rootMargin: "0px 0px -70% 0px", threshold: 0'));
  assert.ok(READER_CORE_JS.includes('tocObserver = new IntersectionObserver('));
  const teardown = READER_CORE_JS.slice(READER_CORE_JS.indexOf('function teardownReaderUi'));
  const block = teardown.slice(0, teardown.indexOf('\n  }') + 4);
  assert.match(block, /tocObserver\.disconnect\(\)/);
  assert.match(block, /tocObserver = null/);
  assert.match(READER_CORE_JS, /teardownReaderUi\(\);\s*\n\s*if \(!dialog\.open\) l?/, 'torn down before every open');
  assert.match(READER_CORE_JS, /dialog\.close\(\);\s*\n\s*teardownReaderUi\(\)/, 'torn down on close');
});

test('renderReaderShell: the search row hooks, real label and disabled steppers (D-03)', () => {
  const shell = renderReaderShell();
  for (const needle of [
    'id="reader-search"',
    'role="search"',
    'for="reader-search-input"',
    'id="reader-search-input"',
    'type="search"',
    'inputmode="search"',
    'enterkeyhint="search"',
    'autocomplete="off"',
    'spellcheck="false"',
    'placeholder="Search this README"',
    'id="reader-search-count"',
    'role="status"',
    'aria-live="polite"',
    'aria-atomic="true"',
    'id="reader-search-prev"',
    'id="reader-search-next"',
    'aria-label="Previous match"',
    'aria-label="Next match"',
    'title="Previous match (Shift+Enter)"',
    'title="Next match (Enter)"',
  ]) {
    assert.ok(shell.includes(needle), `missing ${needle}`);
  }
  assert.ok(shell.indexOf('class="reader-bar"') < shell.indexOf('id="reader-search"'), 'search follows the header');
  assert.ok(shell.indexOf('id="reader-search"') < shell.indexOf('id="reader-body"'), 'search precedes the body');
  assert.equal(countOf(shell, 'disabled'), 2, 'both steppers start disabled');
});

test('READER_CSS: the search strip is pinned and hidden overrides its flex display (D-03)', () => {
  assert.match(READER_CSS, /\.reader-search\{[^}]*flex:none/);
  assert.ok(READER_CSS.includes('.reader-search[hidden]{display:none}'));
  assert.match(READER_CSS, /\.reader-body\{[^}]*flex:1 1 auto/);
});

test('READER_CSS: mark rules add no type and the 4-size/2-weight scale still holds (D-04)', () => {
  let seen = 0;
  for (const match of READER_CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!match[1].includes('mark[data-reader-match]')) continue;
    seen += 1;
    assert.doesNotMatch(match[2], /font-size|font-weight/, `mark rule declares type: ${match[1].trim()}`);
  }
  assert.ok(seen >= 3, 'every mark rule is checked');
});

test('readerMatchRanges: case-insensitive, non-overlapping, left to right, trimmed query (D-03)', () => {
  assert.deepEqual(readerMatchRanges('Hello hello', 'hello'), [
    { start: 0, end: 5 },
    { start: 6, end: 11 },
  ]);
  assert.deepEqual(readerMatchRanges('aaa', 'aa'), [{ start: 0, end: 2 }], 'non-overlapping');
  assert.deepEqual(readerMatchRanges('a b', ' a '), [{ start: 0, end: 1 }], 'the query is trimmed');
  assert.deepEqual(readerMatchRanges('abc', ''), []);
  assert.deepEqual(readerMatchRanges('abc', '   '), []);
  assert.deepEqual(readerMatchRanges('abc', 'z'), []);
});

test('readerMatchLabel: idle, none, one, many - the query is never echoed (D-03)', () => {
  assert.equal(readerMatchLabel('', 0), '');
  assert.equal(readerMatchLabel('   ', 3), '');
  assert.equal(readerMatchLabel('q', 0), 'No matches');
  assert.equal(readerMatchLabel('q', 1), '1 match');
  assert.equal(readerMatchLabel('q', 2), '2 matches');
  assert.ok(!readerMatchLabel('secret', 2).includes('secret'));
});

test('readerStepIndex: wraps both ways, stays put on one, -1 when empty (D-03)', () => {
  assert.equal(readerStepIndex(0, 1, 1), 0);
  assert.equal(readerStepIndex(4, 5, 1), 0, 'next from last wraps');
  assert.equal(readerStepIndex(0, 5, -1), 4, 'previous from first wraps');
  assert.equal(readerStepIndex(2, 0, 1), -1);
});

test('READER_CORE_JS: ships the search helper sources', () => {
  for (const helper of [readerMatchRanges, readerMatchLabel, readerStepIndex]) {
    assert.ok(READER_CORE_JS.includes(helper.toString()), `${helper.name} source missing`);
  }
});

test('READER_CORE_JS: search walks text nodes only, skipping the TOC and existing marks (D-04)', () => {
  assert.ok(READER_CORE_JS.includes('NodeFilter.SHOW_TEXT'));
  assert.ok(READER_CORE_JS.includes('createTreeWalker(body'));
  assert.ok(READER_CORE_JS.includes('.reader-toc, mark[data-reader-match]'));
});

test('READER_CORE_JS: marks are DOM-built, cleared back to text and normalized (D-04)', () => {
  assert.ok(READER_CORE_JS.includes('createElement("mark")'));
  assert.ok(READER_CORE_JS.includes('setAttribute("data-reader-match"'));
  assert.ok(READER_CORE_JS.includes('replaceChild(frag, node)'));
  assert.ok(READER_CORE_JS.includes('body.normalize()'));
  assert.doesNotMatch(READER_CORE_JS, /innerHTML|insertAdjacentHTML|outerHTML|document\.write/);
});

test('READER_CORE_JS: resetSearch clears the input, count and both steppers (D-06)', () => {
  const reset = READER_CORE_JS.slice(READER_CORE_JS.indexOf('function resetSearch'));
  const block = reset.slice(0, reset.indexOf('\n  }') + 4);
  assert.match(block, /clearMarks\(\)/);
  assert.match(block, /searchInput\.value = ""/);
  assert.match(block, /countEl\.textContent = ""/);
  assert.match(block, /prevBtn\.disabled = true/);
  assert.match(block, /nextBtn\.disabled = true/);
});

test('READER_CORE_JS: Esc clears a non-empty search before the drawer guard (D-05)', () => {
  const handler = READER_CORE_JS.slice(READER_CORE_JS.indexOf('searchInput.addEventListener("keydown"'));
  const escapeBlock = handler.slice(0, handler.indexOf('if (e.key === "Enter")'));
  assert.match(escapeBlock, /e\.key === "Escape"/);
  assert.match(escapeBlock, /if \(searchInput\.value !== ""\) \{/);
  assert.match(escapeBlock, /e\.preventDefault\(\);/);
  assert.match(escapeBlock, /e\.stopPropagation\(\);/);
  assert.match(escapeBlock, /resetSearch\(\);/);
  assert.equal(countOf(escapeBlock, 'preventDefault'), 1, 'only the non-empty branch prevents the default');
  assert.equal(countOf(escapeBlock, 'stopPropagation'), 1);
  const guard = READER_CORE_JS.slice(READER_CORE_JS.indexOf('function guardEscape'));
  const guardBlock = guard.slice(0, guard.indexOf('\n  }') + 4);
  assert.doesNotMatch(guardBlock, /preventDefault/);
});

test('READER_CORE_JS: search writes no history and touches no route state (D-02)', () => {
  for (const name of ['collectTextNodes', 'markTextNode', 'clearMarks', 'resetSearch', 'runSearch', 'activateMatch', 'cycleMatch']) {
    const at = READER_CORE_JS.indexOf(`function ${name}`);
    assert.ok(at >= 0, `${name} exists`);
    const block = READER_CORE_JS.slice(at, READER_CORE_JS.indexOf('\n  }', at) + 4);
    assert.doesNotMatch(block, /pushState|replaceState|history\.|location\.hash/, `${name} writes history`);
  }
});

test('READER_CORE_JS: the search row is hidden outside the content state (D-06)', () => {
  assert.ok(READER_CORE_JS.includes('searchRow.hidden = state !== "content"'));
});



test('READER_CORE_JS: failure copy is textContent-built with the D-10 strings and the notice style', () => {
  assert.ok(READER_CORE_JS.includes('No documentation available for '));
  assert.ok(READER_CORE_JS.includes('"Nothing documented yet"'));
  assert.ok(READER_CORE_JS.includes('"Section "'));
  assert.ok(READER_CORE_JS.includes('" not found"'));
  assert.ok(READER_CORE_JS.includes('notice.className = "reader-notice"'));
  assert.doesNotMatch(READER_CORE_JS, /innerHTML|insertAdjacentHTML|outerHTML|document\.write/);
  assert.ok(READER_CSS.includes('.reader-notice{'));
  assert.match(READER_CSS, /\.reader-notice\{[^}]*font-size:14px/);
});

test('loadReadmeCorpus: every non-seed slot, normalised text, null on a read error, seed excluded', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'kracked-reader-'));
  try {
    await writeFile(join(dir, 'README.md'), '\uFEFF# Root\r\nBody\r\n');
    await mkdir(join(dir, 'references'), { recursive: true });
    await writeFile(join(dir, 'references', 'INDEX.md'), '# Index\n');
    await mkdir(join(dir, 'gundam_ui'), { recursive: true });
    await writeFile(join(dir, 'gundam_ui', 'README.md'), '# Gundam\r\n');
    const manifest = {
      mockups: [
        { folder: 'gundam_ui', status: 'live' },
        { folder: 'missing_ui', status: 'live' },
        { folder: 'reused_ui', status: 'live' },
        { folder: 'seed_ui', status: 'seed' },
      ],
    };
    const corpus = await loadReadmeCorpus(dir, manifest, { reused_ui: '  \r\n# Reused\r\n' });
    assert.deepEqual(Object.keys(corpus), ['root', 'references', 'gundam_ui', 'missing_ui', 'reused_ui']);
    assert.equal(corpus.root, '# Root\nBody\n', 'BOM stripped, CRLF normalised');
    assert.equal(corpus.references, '# Index\n');
    assert.equal(corpus.gundam_ui, '# Gundam\n');
    assert.equal(corpus.missing_ui, null, 'a missing README is null, never a throw');
    assert.equal(corpus.reused_ui, '  \n# Reused\n', 'pre-read theme text is reused and normalised');
    assert.ok(!('seed_ui' in corpus), 'the seed contributes no key');
    const nullTheme = await loadReadmeCorpus(dir, manifest, { gundam_ui: null });
    assert.equal(nullTheme.gundam_ui, null, 'a null corpus text stays null');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('readmeTitle: first ATX h1, else the key; missing text never throws', () => {
  assert.equal(readmeTitle('# Hello *world* #\n\ntext', 'k'), 'Hello *world*');
  assert.equal(readmeTitle('## Not h1\n', 'fallback'), 'fallback');
  assert.equal(readmeTitle(null, 'fallback'), 'fallback');
  assert.equal(readmeTitle('', 'empty'), 'empty');
});

test('readmeTemplateEntries: array order, missing dropped, per-key link base and raw applied', () => {
  const corpus = {
    b_ui: '# B\n\n[ref](references/a.jpg)\n',
    a_ui: '# A\n',
    empty_ui: '',
    missing_ui: null,
  };
  const keys = ['b_ui', 'missing_ui', 'a_ui', 'empty_ui'];
  const options = { linkBaseFor: (k) => k, rawFor: (k) => `${k}/README.md` };
  const entries = readmeTemplateEntries(keys, corpus, options);
  assert.deepEqual(entries.map((e) => e.key), ['b_ui', 'a_ui']);
  assert.equal(entries[0].title, 'B');
  assert.equal(entries[0].raw, 'b_ui/README.md');
  assert.ok(entries[0].html.includes('href="b_ui/references/a.jpg"'), 'link base applied per key');
  assert.equal(entries[1].raw, 'a_ui/README.md');
  const reversed = {};
  for (const k of ['missing_ui', 'empty_ui', 'a_ui', 'b_ui']) reversed[k] = corpus[k];
  assert.deepEqual(
    readmeTemplateEntries(keys, reversed, options),
    entries,
    'corpus insertion order is irrelevant; the keys array is the only order',
  );
});

test('readmeTemplateEntries: a hostile title stays escaped in the rendered store', () => {
  const entries = readmeTemplateEntries(['evil_ui'], { evil_ui: '# "><img src=x onerror=alert(1)>\n' });
  const store = renderTemplateStore(entries);
  assert.ok(!store.includes('"><img'));
  assert.ok(store.includes('data-readme-title="&quot;&gt;&lt;img'));
});

test('readmeAnchorAttrs: gated on the baked set, escaped, section only when non-empty', () => {
  const baked = new Set(['gundam_ui', 'a"b']);
  assert.equal(readmeAnchorAttrs('gundam_ui', '', baked), ' data-readme="gundam_ui"');
  assert.equal(
    readmeAnchorAttrs('gundam_ui', 'original-prompt', baked),
    ' data-readme="gundam_ui" data-readme-section="original-prompt"',
  );
  assert.equal(readmeAnchorAttrs('missing', '', baked), '');
  assert.equal(
    readmeAnchorAttrs('a"b', 'x"><script>', baked),
    ` data-readme="a&quot;b" data-readme-section="x&quot;&gt;&lt;script&gt;"`,
  );
  assert.equal(readmeAnchorAttrs('gundam_ui', '', new Set()), '');
  assert.equal(readmeAnchorAttrs('gundam_ui', '', ['gundam_ui']), '', 'only a Set counts');
});

test('readmeTemplateEntries: never mutates its inputs and two calls are deep-equal', () => {
  const keys = ['b_ui', 'a_ui'];
  const corpus = { a_ui: '# A\n', b_ui: '# B\n' };
  const keysCopy = [...keys];
  const corpusCopy = { ...corpus };
  const first = readmeTemplateEntries(keys, corpus);
  const second = readmeTemplateEntries(keys, corpus);
  assert.deepEqual(first, second);
  assert.deepEqual(keys, keysCopy, 'keys array untouched');
  assert.deepEqual(corpus, corpusCopy, 'corpus object untouched');
});

/* --- Phase 25: reader absorption of the broader markdown constructs ------ */

const BROADER_FRAGMENT =
  '## One\n\n## Two\n\n<div>## not a heading</div>\n\n**a *b* c** [x][r]\n\n[r]: u';

test('absorbing broader markdown: the TOC source still yields exactly the authored h2s', () => {
  const html = renderMarkdown(BROADER_FRAGMENT);
  assert.equal((html.match(/<h2\b/g) || []).length, 2, html);
  assert.ok(!html.includes('<h2 id="not-a-heading"'), html);
});

test('absorbing broader markdown: html-block text stays searchable (skip selector unchanged)', () => {
  const html = renderMarkdown(BROADER_FRAGMENT);
  assert.ok(html.includes('<pre class="md-html-block">'), html);
  assert.ok(html.includes('## not a heading'), html);
  const selector = /\.reader-toc, mark\[data-reader-match\]/.exec(READER_CORE_JS);
  assert.ok(selector, 'the search walker skip selector ships');
  assert.ok(!selector[0].includes('pre'), selector[0]);
  assert.ok(!READER_CORE_JS.includes('md-html-block'), 'the search walker never skips html blocks');
});

test('absorbing broader markdown: MARKDOWN_CSS is unchanged and carries no md-html-block selector', () => {
  assert.ok(READER_CSS.includes(MARKDOWN_CSS));
  assert.ok(!MARKDOWN_CSS.includes('md-html-block'), MARKDOWN_CSS);
});

const here = dirname(fileURLToPath(import.meta.url));

test('SHARED_LINK_CSS: one source carries Rule A and Rule B (D-01, D-02)', () => {
  assert.ok(READER_CSS.includes(SHARED_LINK_CSS));
  assert.equal(countOf(READER_CSS, 'min-height:44px'), 1);
  assert.equal(countOf(READER_CSS, 'min-height:24px'), 1);

  const ruleA = /([^{}]+)\{display:inline-flex;align-items:center;min-height:44px;padding-inline:4px;[^}]*\}/.exec(
    SHARED_LINK_CSS,
  );
  assert.ok(ruleA, 'Rule A is present');
  assert.deepEqual(ruleA[1].split(',').map((s) => s.trim()), ['.back', '.kit-back']);
  assert.ok(SHARED_LINK_CSS.includes('.page > header > p:first-child{margin:0}'));

  const ruleB = /([^{}]+)\{display:inline-flex;align-items:center;min-height:24px\}/.exec(SHARED_LINK_CSS);
  assert.ok(ruleB, 'Rule B is present');
  assert.deepEqual(ruleB[1].split(',').map((s) => s.trim()), [
    '.meta a',
    '.sources a',
    '.theme-readme a',
    '.actions a',
    '.variants',
    '.hero nav a',
    '.card-actions a',
    '.ns-list a',
    '.kit-appbar nav a',
    '.kit-breadcrumb a',
    '.kit-card footer a',
    '.kit-alert a',
    '.kit-empty a',
  ]);

  for (const exempt of [
    '.reader-body a',
    '.kit-body a',
    '.seed-note a',
    '.slow a',
    '.kit-footnote a',
    '.tag',
    '.filter-tag',
    '.card-actions button',
  ]) {
    assert.ok(!SHARED_LINK_CSS.includes(exempt), `inline link or non-link stays out: ${exempt}`);
  }
});

test('the 44px target is declared exactly once in the source tree (D-01)', async () => {
  const files = (await readdir(here)).filter((f) => f.endsWith('.mjs') && !f.endsWith('.test.mjs'));
  let total = 0;
  for (const file of files) {
    total += countOf(await readFile(join(here, file), 'utf8'), 'min-height:44px');
  }
  assert.equal(total, 1);
});

test('every generated HTML artifact carries the shared rule exactly once (D-01, D-02)', async () => {
  const rootDir = join(here, '..', '..');
  const files = [];
  for (const entry of await readdir(rootDir)) {
    if (!entry.endsWith('.html')) continue;
    const text = await readFile(join(rootDir, entry), 'utf8');
    if (text.slice(0, 2048).includes(GENERATED_MARK)) files.push(entry);
  }
  for (const entry of await readdir(rootDir)) {
    if (!entry.endsWith('_ui')) continue;
    const inner = await readdir(join(rootDir, entry));
    if (inner.includes('variants.html')) files.push(`${entry}/variants.html`);
  }
  assert.ok(files.length > 0, 'at least one generated HTML artifact exists');
  for (const file of files) {
    const text = await readFile(join(rootDir, file), 'utf8');
    assert.equal(countOf(text, SHARED_LINK_CSS), 1, `${file} carries the shared rule once`);
    assert.equal(countOf(text, 'min-height:44px'), 1, `${file} declares the 44px target once`);
  }
});
