import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { renderThemePreview, SECTION_ORDER, KIT_CSS } from './theme-preview.mjs';
import {
  TOKEN_KEYS,
  CSS_VARS,
  canonicalTokenValue,
  themeEntries,
  MATRIX,
  contrastRatio,
  round2,
  checkContrast,
} from './themes.mjs';
import { GENERATED_MARK } from './render.mjs';
import { esc } from './html.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

/** Complete valid token set: passes the grammars and every contrast pair. */
const FIXTURE_TOKENS = Object.freeze({
  background: '#0b0b0f',
  surface: '#16161d',
  border: '#6b6b78',
  text: '#f2f2f5',
  textMuted: '#a0a0ab',
  accent: '#ff5c00',
  accentAlt: '#00d4ff',
  radius: '8px',
  fontSans: 'Inter, sans-serif',
  fontMono: '"JetBrains Mono", monospace',
});

function entry(overrides = {}) {
  return {
    id: 'demo_ui',
    folder: 'demo_ui',
    title: 'Demo',
    subtitle: 'Demo subtitle',
    density: 'consumer',
    tags: ['demo'],
    palette: ['#FFFFFF'],
    prompt: 'prompt text',
    prompt_reconstructed: false,
    pages: [{ path: 'index.html', label: 'Main', variant: 'default', default: true }],
    references: [],
    order: 1,
    status: 'live',
    ...overrides,
  };
}

const fixtureManifest = {
  schemaVersion: 1,
  mockups: [entry(), entry({ id: 'second_ui', folder: 'second_ui', title: 'Second', order: 2 })],
};

const fixtureThemeFile = {
  defaultTheme: 'demo_ui',
  themes: { demo_ui: FIXTURE_TOKENS, second_ui: FIXTURE_TOKENS },
};

/** A second full token set (light, serif) that also passes the contrast matrix. */
const SECOND_TOKENS = Object.freeze({
  background: '#ffffff',
  surface: '#f4f6f8',
  border: '#111318',
  text: '#111318',
  textMuted: '#4a5058',
  accent: '#1d5fa8',
  accentAlt: '#b8282a',
  radius: '2px',
  fontSans: '"Segoe UI", system-ui, sans-serif',
  fontMono: '"Cascadia Code", Consolas, monospace',
});

const swappedThemeFile = {
  defaultTheme: 'second_ui',
  themes: { demo_ui: FIXTURE_TOKENS, second_ui: SECOND_TOKENS },
};

const render = (themeFile = fixtureThemeFile) => renderThemePreview(fixtureManifest, themeFile);
const countOf = (haystack, needle) => haystack.split(needle).length - 1;

const SECTION_HEADINGS = {
  'type-scale': 'Type scale',
  buttons: 'Buttons',
  forms: 'Form controls',
  cards: 'Cards',
  badges: 'Badges &amp; tags',
  table: 'Data table',
  'header-nav': 'Header &amp; nav',
  alert: 'Alert',
  'empty-state': 'Empty state',
  'prompt-block': 'Prompt block',
  tooltip: 'Tooltip',
  progress: 'Progress',
  breadcrumb: 'Breadcrumb',
  tokens: 'Tokens',
  contrast: 'Contrast matrix',
};

const sectionIds = (html) => [...html.matchAll(/<section class="kit-section" id="([^"]+)"/g)].map((m) => m[1]);
const pageScripts = (html) => [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const routeScript = (html = render()) => pageScripts(html)[1];

/** The eight contrast rows: pair id, threshold, baked ratios and inner markup. */
const contrastRows = (html) =>
  [
    ...html.matchAll(
      /<div class="kit-contrast-row" data-pair="([^"]+)" data-threshold="([^"]+)" data-ratios="([^"]+)">([\s\S]*?)<\/div>/g,
    ),
  ].map((m) => ({ pair: m[1], threshold: m[2], ratios: m[3], body: m[4] }));

/** `key:value` segments of one data-ratios attribute, split on the first colon. */
const ratioSegments = (ratios) =>
  ratios.split(',').map((s) => {
    const i = s.indexOf(':');
    return [s.slice(0, i), s.slice(i + 1)];
  });

const spanText = (body, cls) => {
  const m = new RegExp(`<span class="${cls}">([^<]*)</span>`).exec(body);
  return m ? m[1] : null;
};

/** Extract a `function name(...) {...}` definition with brace balancing. */
function functionSource(script, name) {
  const start = script.indexOf(`function ${name}(`);
  assert.ok(start !== -1, `function ${name} exists`);
  let depth = 0;
  for (let i = script.indexOf('{', start); i < script.length; i += 1) {
    if (script[i] === '{') depth += 1;
    else if (script[i] === '}') {
      depth -= 1;
      if (depth === 0) return script.slice(start, i + 1);
    }
  }
  throw new Error(`unbalanced function ${name}`);
}

/** Extract one `addEventListener("type", ...)` registration up to its closing line. */
function listenerSource(script, type) {
  const start = script.indexOf(`addEventListener("${type}"`);
  assert.ok(start !== -1, `${type} listener exists`);
  const end = script.indexOf('\n  });', start);
  assert.ok(end !== -1, `${type} listener closes`);
  return script.slice(start, end + '\n  });'.length);
}

test('renders a complete deterministic document', () => {
  const html = render();
  assert.equal(html, render(), 'two renders are byte-identical');
  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.endsWith('</html>\n'));
  assert.ok(html.indexOf(GENERATED_MARK) < 2048, 'marker within the first 2048 bytes');
  assert.ok(html.slice(0, 2048).includes(GENERATED_MARK), 'marker inside the head prefix');
});

test('two classic inline scripts: pre-paint head and body route', () => {
  const html = render();
  const matches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(matches.length, 2, 'exactly two script elements');
  assert.ok(!/<script\b[^>]*\bsrc=/.test(html), 'both are classic inline (no src)');
  assert.ok(matches[0].index < html.indexOf('<style>'), 'head script precedes the stylesheet');
  assert.ok(matches[1].index > html.indexOf('</main>'), 'route script follows </main>');
  const [headScript, bodyScript] = matches.map((m) => m[1]);
  assert.equal(countOf(headScript, 'setAttribute("data-theme"'), 1, 'head writes the attribute once');
  assert.equal(countOf(headScript, 'history.'), 0, 'head performs no history calls');
  assert.equal(countOf(headScript, 'localStorage'), 0);
  assert.equal(countOf(headScript, 'hashchange'), 0);
  assert.equal(countOf(headScript, 'document.write'), 0);
  assert.equal(countOf(bodyScript, 'addEventListener("popstate"'), 1, 'one popstate registration');
  assert.equal(countOf(bodyScript, 'hashchange'), 0, 'no hashchange registration');
  const bar = html.indexOf('<div class="theme-bar">');
  assert.ok(bar > html.indexOf('</header>'), 'bar follows the header');
  assert.ok(bar < html.indexOf('<main'), 'bar precedes main');
  assert.match(html, /<div class="theme-control" hidden>/);
  assert.ok(
    html.includes('<p class="theme-noscript">Theme switching needs JavaScript. The default theme is shown.</p>'),
    'exact noscript copy',
  );
});

test('bakes the default theme and one CSS block per theme', () => {
  const html = render();
  assert.ok(html.includes('<html lang="en" data-theme="demo_ui">'), 'default theme baked on <html>');
  assert.ok(html.includes('<style>\n:root {'), 'style starts with the :root fallback block');
  assert.equal(countOf(html, ':root[data-theme="'), Object.keys(fixtureThemeFile.themes).length);
  for (const key of Object.keys(fixtureThemeFile.themes)) {
    assert.ok(html.includes(`:root[data-theme="${key}"]`), `theme block for ${key}`);
  }
});

test('theme select lists every theme in manifest order with the default selected', () => {
  const html = render();
  const options = [...html.matchAll(/<option value="([^"]+)"([^>]*)>([^<]*)<\/option>/g)];
  assert.deepEqual(
    options.map((m) => m[1]),
    themeEntries(fixtureManifest, fixtureThemeFile).map((e) => e.key),
    'option values equal themeEntries order',
  );
  const selected = options.filter((m) => m[2].includes(' selected'));
  assert.equal(selected.length, 1, 'exactly one selected option');
  assert.equal(selected[0][1], 'demo_ui');
  assert.ok(html.includes('<select id="theme-select" data-default="demo_ui">'));
});

test('token strip renders 10 rows in schema order', () => {
  const html = render();
  const start = html.indexOf('id="tokens"');
  assert.ok(start >= 0);
  const tokensSection = html.slice(start, html.indexOf('</section>', start));
  const rows = [...tokensSection.matchAll(/data-token="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(rows, [...TOKEN_KEYS]);
  const defaultTokens = fixtureThemeFile.themes[fixtureThemeFile.defaultTheme];
  for (const token of TOKEN_KEYS) {
    assert.ok(tokensSection.includes(`<code class="kit-token-name">${CSS_VARS[token]}</code>`), `name ${token}`);
    assert.ok(
      tokensSection.includes(
        `<code class="kit-token-value">${esc(canonicalTokenValue(token, defaultTokens[token]))}</code>`,
      ),
      `value ${token}`,
    );
  }
  assert.ok(!tokensSection.includes('<button'), 'no copy button in the token strip');
});

test('fourteen sections in the fixed UI-SPEC order with ids, headings and data-component hooks', () => {
  const html = render();
  const sections = [
    ...html.matchAll(
      /<section class="kit-section" id="([^"]+)" data-component="kit-([^"]+)" aria-labelledby="([^"]+)-title">/g,
    ),
  ];
  assert.deepEqual(sections.map((m) => m[1]), [...SECTION_ORDER]);
  for (const m of sections) {
    assert.equal(m[2], m[1], 'data-component mirrors the section id');
    assert.equal(m[3], m[1], 'aria-labelledby points at the section title');
    assert.ok(html.includes(`<h2 id="${m[1]}-title">${SECTION_HEADINGS[m[1]]}</h2>`), `heading for ${m[1]}`);
  }
});

test('accessibility locks hold', () => {
  const html = render();
  assert.equal([...html.matchAll(/<h1\b/g)].length, 1, 'exactly one h1');
  assert.equal([...html.matchAll(/<h2\b/g)].length, SECTION_ORDER.length, 'one h2 per section');
  assert.equal([...html.matchAll(/<script\b/g)].length, 2, 'two classic inline scripts (head + body)');
  assert.ok(html.includes('<noscript>'), 'noscript note present');
  assert.ok(!html.includes('href="#"'), 'no empty hash link');
  for (const m of html.matchAll(/<button\b([^>]*)>/g)) {
    assert.ok(m[1].includes('type="button"'), `button has type=button: ${m[0]}`);
  }
  const body = html.slice(html.indexOf('<body>'));
  assert.ok(body.match(/<a\b[^>]*>/)[0].includes('class="kit-skip"'), 'skip link is the first anchor in body');

  const tableSlice = html.slice(html.indexOf('<table>'), html.indexOf('</table>'));
  assert.ok(tableSlice.includes('<caption>'), 'table has a caption');
  for (const m of tableSlice.matchAll(/<th\b([^>]*)>/g)) {
    assert.ok(m[1].includes('scope="col"'), 'every th is scoped');
  }

  const invalid = /<input\b[^>]*aria-invalid="true"[^>]*>/.exec(html)[0];
  const describedIds = /aria-describedby="([^"]+)"/.exec(invalid)[1].split(/\s+/);
  for (const id of describedIds) assert.ok(html.includes(`id="${id}"`), `aria-describedby ${id} resolves`);

  assert.match(html, /role="progressbar"[^>]*aria-valuenow="64"[^>]*aria-valuemin="0"[^>]*aria-valuemax="100"/);

  const tipTrigger = /<button\b[^>]*aria-describedby="kit-tip"[^>]*>/.exec(html)[0];
  assert.ok(tipTrigger);
  assert.match(html, /role="tooltip"/);
  assert.ok(html.indexOf('id="kit-tip"') !== -1, 'tooltip id resolves');

  const crumbs = html.slice(html.indexOf('aria-label="Breadcrumb"'), html.indexOf('</nav>', html.indexOf('aria-label="Breadcrumb"')));
  const crumbLinks = [...crumbs.matchAll(/<a\b[^>]*>/g)];
  assert.ok(crumbLinks.length >= 2);
  assert.ok(crumbLinks[crumbLinks.length - 1][0].includes('aria-current="page"'), 'last crumb is the current page');
  for (const m of html.matchAll(/<nav\b([^>]*)>/g)) {
    assert.ok(m[1].includes('aria-label='), 'every nav is labelled');
  }
});

test('copy is constant and project-flavoured', () => {
  const html = render();
  const subtitle =
    "One UI kit, twenty-one themes. Every colour, radius and font on this page comes from the active theme's tokens.";
  assert.ok(html.includes(esc(subtitle)), 'subtitle');
  for (const note of [
    'The four sizes and two weights the kit is allowed to use.',
    'Real buttons: hover, active, focus-visible and disabled.',
    'Real inputs with labels, help text and one invalid state.',
    'Surface, border and radius doing the work.',
    'Status, counts, tags and a keycap.',
    'A caption, scoped headers and a local scroll container.',
    'A sample app bar that wraps at 360px.',
    'One honest severity; the ten tokens have no semantic red.',
    'What \u201cno components indexed\u201d looks like.',
    'The house prompt language in monospace.',
    'CSS-only: hover or focus the trigger.',
    '64% indexed.',
    'Where the preview sits.',
    'All ten tokens, in schema order.',
    'The same engine that gates generation measures every pair, in every theme.',
    'Ratios follow the active theme. Without JavaScript they show the default theme.',
  ]) {
    assert.ok(html.includes(esc(note)), `section note: ${note}`);
  }
  assert.ok(html.includes('<h3>No components indexed</h3>'));
  assert.ok(
    html.includes('This theme has no component records yet. The component index shows what every other theme ships.'),
  );
  assert.ok(html.includes('<h3>Mockups stay frozen</h3>'));
  assert.ok(
    html.includes(
      "Themes are authored from each mockup's palette and type stack. No mockup file is edited to fit a theme.",
    ),
  );
  assert.ok(html.includes('Showing 5 of 203 component records.'));
  assert.ok(html.includes('<caption>Theme records at a glance</caption>'));
  assert.ok(
    html.includes(
      esc(
        'Create a single-file HTML interface for a household inventory HUD. Dark graphite canvas, one signal green, a mono data face, dense tables and squared corners.',
      ),
    ),
  );
});

test('identical DOM across themes', () => {
  const base = render();
  const swapped = render(swappedThemeFile);
  const stripStyle = (html) => html.replace(/<style>[\s\S]*?<\/style>/, '');
  assert.equal(countOf(stripStyle(base), 'data-theme='), 1, 'one data-theme in markup');
  assert.equal(countOf(stripStyle(swapped), 'data-theme='), 1);
  assert.deepEqual(sectionIds(swapped), sectionIds(base), 'section ids unchanged');
  assert.equal(sectionIds(base).length, SECTION_ORDER.length);
  const normalise = (html) =>
    stripStyle(html)
      .replace(/data-theme="[^"]*"/g, 'data-theme="X"')
      .replace(/data-default="[^"]*"/g, 'data-default="X"')
      .replace(/ selected/g, '')
      .replace(/data-ratios="[^"]*"/g, 'data-ratios="X"')
      .replace(/<code class="kit-token-value">[^<]*<\/code>/g, '<code class="kit-token-value">X</code>')
      .replace(/<span class="kit-contrast-ratio">[^<]*<\/span>/g, '<span class="kit-contrast-ratio">X</span>');
  assert.equal(normalise(swapped), normalise(base), 'only theme, default, selection and token values differ');
});

test('KIT_CSS is token-pure', () => {
  const css = KIT_CSS;
  assert.equal((css.match(/#[0-9a-fA-F]{3,8}\b/g) ?? []).length, 0, 'no hex literal');
  assert.ok(!/\b(?:rgba?|hsla?)\(/.test(css), 'no rgb/hsl function');
  assert.equal((css.match(/(?:^|[;{]\s*)--[a-z0-9-]+\s*:/gm) ?? []).length, 0, 'declares no custom properties');
  for (const m of css.matchAll(/var\(\s*(--[a-z0-9-]+)/gi)) assert.ok(m[1].startsWith('--kd-'), m[1]);
  for (const m of css.matchAll(/font-family\s*:\s*([^;}]+)/gi)) {
    assert.match(m[1].trim(), /^var\(--kd-font-(sans|mono)\)$/, m[1]);
  }
  for (const m of css.matchAll(/border-radius\s*:\s*([^;}]+)/gi)) {
    assert.match(m[1].trim(), /^(?:var\(--kd-radius\)|calc\([^)]*var\(--kd-radius\)[^)]*\))$/, m[1]);
  }
  assert.ok(!/\[data-theme/.test(css), 'no theme selector in the kit stylesheet');
  assert.ok(!/color-scheme/.test(css), 'color-scheme stays engine-owned');
  assert.ok(!/@font-face|@import|url\(/.test(css), 'no webfont or external URL');
  assert.ok(!/(?:box-shadow|filter\s*:|linear-gradient|transition\s*:|animation\s*:)/.test(css), 'no shadow, filter, gradient or motion');
  for (const m of css.matchAll(/color-mix\(([^)]*)\)/g)) {
    const vars = [...m[1].matchAll(/var\(\s*(--[a-z0-9-]+)/gi)].map((v) => v[1]);
    assert.ok(vars.length > 0, 'color-mix uses token operands');
    for (const name of vars) assert.ok(name.startsWith('--kd-'), name);
  }
});

test('typography is bounded to four sizes and two weights', () => {
  const sizes = [...KIT_CSS.matchAll(/font-size\s*:\s*([^;}]+)/g)].map((m) => m[1].trim());
  assert.ok(sizes.length > 0);
  for (const size of sizes) assert.ok(['32px', '16px', '14px', '12px'].includes(size), size);
  const weights = [...KIT_CSS.matchAll(/font-weight\s*:\s*([^;}]+)/g)].map((m) => m[1].trim());
  assert.ok(weights.length > 0);
  for (const weight of weights) assert.ok(['400', '600'].includes(weight), weight);
  const families = [...KIT_CSS.matchAll(/font-family\s*:\s*([^;}]+)/g)].map((m) => m[1].trim());
  assert.ok(families.length > 0);
  for (const family of families) {
    assert.ok(['var(--kd-font-sans)', 'var(--kd-font-mono)'].includes(family), family);
  }
});

test('spacing uses the declared 4px scale', () => {
  const declarations = [...KIT_CSS.matchAll(/(?:margin|padding|gap)(?:-[a-z]+)?\s*:\s*([^;}]+)/g)].map((m) => m[1]);
  assert.ok(declarations.length > 0);
  for (const declaration of declarations) {
    for (const num of declaration.match(/(\d+)px/g) ?? []) {
      assert.equal(Number.parseInt(num, 10) % 4, 0, `spacing ${num} in "${declaration}"`);
    }
  }
});

test('every token has exactly one swatch/specimen rule', () => {
  const rulesFor = (className) =>
    [...KIT_CSS.matchAll(new RegExp(`\\.${className}\\{([^}]*)\\}`, 'g'))].map((m) => m[1]);
  let colours = 0;
  for (const token of TOKEN_KEYS) {
    if (token === 'radius') {
      const rules = rulesFor('kit-swatch-radius');
      assert.equal(rules.length, 1, 'one radius sample rule');
      assert.ok(rules[0].includes('border-radius:var(--kd-radius)'));
    } else if (token === 'fontSans' || token === 'fontMono') {
      const kind = token === 'fontSans' ? 'sans' : 'mono';
      const rules = rulesFor(`kit-specimen-${kind}`);
      assert.equal(rules.length, 1, `one ${token} specimen rule`);
      assert.ok(rules[0].includes(`font-family:var(${CSS_VARS[token]})`));
    } else {
      colours += 1;
      const rules = rulesFor(`kit-swatch-${token}`);
      assert.equal(rules.length, 1, `one swatch rule for ${token}`);
      assert.ok(rules[0].includes(`background:var(${CSS_VARS[token]})`), token);
    }
  }
  assert.equal(colours, 7, 'seven colour swatches');
});

test('real data: 21 options, 21 theme blocks, deterministic bytes', () => {
  const manifest = JSON.parse(readFileSync(join(root, 'mockups.json'), 'utf8'));
  const themeFile = JSON.parse(readFileSync(join(root, 'themes.json'), 'utf8'));
  const html = renderThemePreview(manifest, themeFile);
  assert.equal([...html.matchAll(/<option value="/g)].length, 21, '21 theme options');
  for (const entry of themeEntries(manifest, themeFile)) {
    assert.ok(html.includes(`:root[data-theme="${entry.key}"]`), `CSS block for ${entry.key}`);
  }
  for (const token of TOKEN_KEYS) assert.ok(html.includes(CSS_VARS[token]), `token name ${token}`);
  const optionValues = [...html.matchAll(/<option value="([^"]+)"/g)].map((m) => m[1]);
  const headKeys = JSON.parse(/var keys = (\[[^\]]*\]);/.exec(pageScripts(html)[0])[1]);
  assert.deepEqual(headKeys, optionValues, 'head allowlist equals the baked option values');
  assert.equal(countOf(html, 'addEventListener("popstate"'), 1, 'one popstate registration');
  const reversed = {
    defaultTheme: themeFile.defaultTheme,
    themes: Object.fromEntries(Object.entries(themeFile.themes).reverse()),
  };
  assert.equal(renderThemePreview(manifest, reversed), html, 'reversed theme key order yields identical bytes');
});

test('D-09 script-text invariants', () => {
  const html = render();
  const [head, body] = pageScripts(html);
  const apply = functionSource(body, 'apply');

  assert.equal(countOf(html, 'addEventListener("popstate"'), 1, 'one popstate registration');
  assert.equal(countOf(html, 'hashchange'), 0, 'no hashchange');
  assert.equal(countOf(html, 'localStorage'), 0, 'no localStorage');
  assert.equal(countOf(html, 'sessionStorage'), 0, 'no sessionStorage');
  assert.equal(countOf(html, 'innerHTML'), 0, 'no innerHTML');

  for (const line of body.split('\n')) {
    if (line.includes('querySelector')) assert.ok(!line.includes('hash'), `hash never near a selector: ${line}`);
  }

  assert.equal(countOf(body, 'function parseThemeHash'), 1, 'parseThemeHash defined once');
  assert.equal(countOf(html, 'parseHash('), 0, 'shared parseHash never appears');

  assert.equal(countOf(head, 'setAttribute("data-theme"'), 1, 'one head attribute write');
  assert.equal(countOf(apply, 'setAttribute("data-theme"'), 1, 'one apply attribute write');
  assert.equal(countOf(apply, 'addEventListener'), 0, 'apply registers nothing');
  assert.equal(countOf(apply, 'dispatchEvent'), 0, 'apply dispatches nothing');
  assert.equal(countOf(apply, 'focus('), 0, 'apply never moves focus');
  assert.equal(countOf(apply, 'scrollTo'), 0, 'apply never scrolls');
});

test('head allowlist equals the baked option values and the default is baked once', () => {
  const html = render();
  const optionValues = [...html.matchAll(/<option value="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(optionValues, themeEntries(fixtureManifest, fixtureThemeFile).map((e) => e.key));
  const headKeys = JSON.parse(/var keys = (\[[^\]]*\]);/.exec(pageScripts(html)[0])[1]);
  assert.deepEqual(headKeys, optionValues, 'head allowlist deep-equals option values');
  const selected = [...html.matchAll(/<option value="([^"]+)" selected>/g)];
  assert.equal(selected.length, 1, 'exactly one selected option');
  const dataDefault = /<select id="theme-select" data-default="([^"]+)">/.exec(html)[1];
  assert.equal(selected[0][1], dataDefault, 'selected option is data-default');
  assert.ok(html.includes(`<html lang="en" data-theme="${dataDefault}">`), 'baked html theme is data-default');
});

test('bar CSS is fluid and wraps; the old header slot is gone', () => {
  for (const declaration of [
    'flex-wrap:wrap',
    'max-width:100%',
    'min-width:0',
    'overflow-wrap:anywhere',
    'position:sticky;top:0',
  ]) {
    assert.ok(KIT_CSS.includes(declaration), declaration);
  }
  assert.ok(KIT_CSS.includes('.theme-control:not([hidden]){display:flex}'), 'only display owner');
  assert.ok(!KIT_CSS.includes('.kit-theme-slot'), 'old header slot rules removed');
  assert.ok(KIT_CSS.includes('html{scroll-padding-top:64px}'), 'anchored sections clear the bar');
});

test('parseThemeHash grammar table', () => {
  const source = functionSource(routeScript(), 'parseThemeHash');
  const parse = new Function(`return (${source});`)();
  const cases = [
    ['#theme/demo_ui', 'demo_ui'],
    ['#theme/second%5Fui', 'second_ui'],
    ['#theme/a%2Fb', 'a/b'],
    ['#theme/__proto__', '__proto__'],
    ['#theme/', null],
    ['#theme/demo_ui/extra', null],
    ['#theme/demo_ui/', null],
    ['#theme', null],
    ['#Theme/demo_ui', null],
    ['#themefoo', null],
    ['#theme/%E0%A4%A', null],
    ['#buttons', null],
    ['', null],
  ];
  for (const [hash, expected] of cases) assert.equal(parse(hash), expected, JSON.stringify(hash));
});

test('state table: change pushes only when the hash differs; popstate never writes', () => {
  const script = routeScript();
  const change = listenerSource(script, 'change');
  assert.equal(countOf(change, 'pushState'), 1, 'exactly one push in change');
  assert.ok(change.includes('if (location.hash !== target)'), 'push is conditional on the hash differing');
  const pop = listenerSource(script, 'popstate');
  assert.equal(countOf(pop, 'history.'), 0, 'popstate contains no history call');
  assert.equal(countOf(pop, 'pushState'), 0);
  assert.equal(countOf(pop, 'replaceState'), 0);
  assert.ok(script.includes('history.replaceState({ kd: "theme" }, "", location.pathname + location.search)'));
});

test('history is written only through safeHistory', () => {
  const script = routeScript();
  assert.equal(countOf(script, 'history.pushState('), 1, 'one push call site');
  assert.equal(countOf(script, 'history.replaceState('), 1, 'one replace call site');
  const historyLines = script.split('\n').filter((line) => line.includes('history.'));
  assert.equal(historyLines.length, 2, 'no other history use');
  for (const line of historyLines) assert.ok(line.includes('safeHistory(function'), line);
  assert.match(script, /function safeHistory\(fn\) \{\s*try \{\s*fn\(\);\s*\} catch \(e\) \{\}\s*\}/);
});

test('wiring check precedes the single reveal and fails closed', () => {
  const script = routeScript();
  assert.equal(countOf(script, 'control.hidden = false'), 1);
  const wiring = script.indexOf('var wired =');
  assert.ok(wiring !== -1, 'wiring check exists');
  assert.ok(wiring < script.indexOf('control.hidden = false'), 'wiring check precedes reveal');
  assert.match(script, /if \(!wired\) \{\s*return;\s*\}\s*control\.hidden = false;/);
});

test('contrast matrix: one row per MATRIX pair', () => {
  const rows = contrastRows(render());
  assert.equal(rows.length, 8, 'exactly eight rows');
  assert.equal(rows.length, MATRIX.length);
  assert.deepEqual(rows.map((r) => r.pair), MATRIX.map((p) => p.id), 'document order equals MATRIX order');
});

test('contrast matrix: thresholds and roles come from MATRIX', () => {
  const rows = contrastRows(render());
  for (const [i, row] of rows.entries()) {
    const pair = MATRIX[i];
    assert.equal(row.threshold, String(pair.minRatio), `${pair.id} threshold`);
    const role = spanText(row.body, 'kit-contrast-role');
    assert.ok(role.includes(pair.role), `${pair.id} role: ${role}`);
    assert.ok(role.includes(`${pair.minRatio}:1`), `${pair.id} threshold text: ${role}`);
  }
});

test('contrast matrix: baked ratios equal a fresh engine run', () => {
  const entries = themeEntries(fixtureManifest, fixtureThemeFile);
  const rows = contrastRows(render());
  for (const [i, row] of rows.entries()) {
    const pair = MATRIX[i];
    const segments = ratioSegments(row.ratios);
    assert.equal(segments.length, entries.length, `${pair.id}: one segment per theme`);
    assert.deepEqual(segments.map(([key]) => key), entries.map((e) => e.key), `${pair.id}: keys in manifest order`);
    assert.equal(new Set(segments.map(([key]) => key)).size, segments.length, `${pair.id}: no duplicate keys`);
    for (const [key, value] of segments) {
      const tokens = fixtureThemeFile.themes[key];
      const fresh = round2(contrastRatio(tokens[pair.fg], tokens[pair.bg])).toFixed(2);
      assert.equal(value, fresh, `${pair.id}/${key}: baked equals fresh engine run`);
    }
  }
});

test('contrast matrix: default render matches the gate verdict', () => {
  const defaultKey = fixtureThemeFile.defaultTheme;
  const defaultTokens = fixtureThemeFile.themes[defaultKey];
  const gate = checkContrast(defaultKey, defaultTokens);
  const rows = contrastRows(render());
  for (const row of rows) {
    const segment = ratioSegments(row.ratios).find(([key]) => key === defaultKey);
    assert.ok(segment, `${row.pair}: default segment exists`);
    assert.equal(spanText(row.body, 'kit-contrast-ratio'), `${segment[1]}:1`, `${row.pair}: ratio text`);
    const badge = /<span class="kit-contrast-badge ([^"]+)">([^<]+)<\/span>/.exec(row.body);
    assert.ok(badge, `${row.pair}: badge exists`);
    const failing = gate.some((f) => f.pair === row.pair);
    assert.equal(badge[1], failing ? 'kit-contrast-fail' : 'kit-contrast-pass', `${row.pair}: badge class`);
    assert.equal(badge[2], failing ? 'FAIL' : 'PASS', `${row.pair}: badge word`);
  }
});

test('contrast matrix is the last section after the token strip', () => {
  const html = render();
  assert.deepEqual(SECTION_ORDER.slice(-2), ['tokens', 'contrast']);
  assert.ok(html.indexOf('id="tokens"') < html.indexOf('id="contrast"'), 'tokens renders before contrast');
});

test('badge updates ride apply', () => {
  const body = routeScript();
  const apply = functionSource(body, 'apply');
  assert.equal(countOf(apply, 'updateBadges(next)'), 1, 'exactly one badge update call');
  assert.ok(
    apply.indexOf('updateBadges(next)') > apply.indexOf('setAttribute("data-theme"'),
    'badge update follows the data-theme write',
  );
  assert.equal(countOf(body, 'addEventListener("popstate"'), 1, 'one popstate registration');
  assert.equal(countOf(body, 'hashchange'), 0, 'no hashchange');
  assert.equal(countOf(body, 'localStorage'), 0, 'no localStorage');
});

test('rows are collected once', () => {
  const body = routeScript();
  assert.equal(countOf(body, 'querySelectorAll(".kit-contrast-row")'), 1);
});

test('updateBadges duplicates no engine math and injects no markup', () => {
  const source = functionSource(routeScript(), 'updateBadges');
  for (const banned of [
    'contrastRatio',
    'relativeLuminance',
    '0.2126',
    'Math.pow',
    'innerHTML',
    'history.',
    'focus(',
    'scrollTo',
    'dispatchEvent',
  ]) {
    assert.equal(countOf(source, banned), 0, `updateBadges must not contain ${banned}`);
  }
  assert.ok(source.includes('textContent'), 'writes text through textContent');
});

test('updateBadges reads baked segments and falls back to the default theme', () => {
  const source = functionSource(routeScript(), 'updateBadges');
  const makeRow = (ratios, threshold) => {
    const badge = {
      toggles: [],
      textContent: '',
      classList: {
        toggle(name, on) {
          badge.toggles.push([name, on]);
        },
      },
    };
    const ratio = { textContent: '' };
    return {
      badge,
      ratio,
      row: {
        getAttribute: (name) => (name === 'data-ratios' ? ratios : name === 'data-threshold' ? threshold : null),
        querySelector: (sel) =>
          sel === '.kit-contrast-badge' ? badge : sel === '.kit-contrast-ratio' ? ratio : null,
      },
    };
  };
  const fake = makeRow('demo_ui:12.00,second_ui:4.00', '4.5');
  const run = new Function('rows', 'def', `return (${source});`)([fake.row], 'demo_ui');

  run('second_ui');
  assert.equal(fake.ratio.textContent, '4.00:1');
  assert.equal(fake.badge.textContent, 'FAIL');
  assert.deepEqual(fake.badge.toggles.slice(-2), [
    ['kit-contrast-pass', false],
    ['kit-contrast-fail', true],
  ]);

  run('demo_ui');
  assert.equal(fake.ratio.textContent, '12.00:1');
  assert.equal(fake.badge.textContent, 'PASS');
  assert.deepEqual(fake.badge.toggles.slice(-2), [
    ['kit-contrast-pass', true],
    ['kit-contrast-fail', false],
  ]);

  run('unknown_ui');
  assert.equal(fake.ratio.textContent, '12.00:1', 'falls back to the default theme segment');

  const build = (rows, def) => new Function('rows', 'def', `return (${source});`)(rows, def);
  const noRatios = makeRow(null, '4.5');
  build([noRatios.row], 'demo_ui')('demo_ui');
  assert.equal(noRatios.ratio.textContent, '', 'a row without baked data keeps its server-rendered text');

  const noThreshold = makeRow('demo_ui:12.00', null);
  build([noThreshold.row], 'demo_ui')('demo_ui');
  assert.equal(noThreshold.ratio.textContent, '', 'a row without a threshold is never judged');
});

test('badge treatments stay legible', () => {
  const realManifest = JSON.parse(readFileSync(join(root, 'mockups.json'), 'utf8'));
  const realThemeFile = JSON.parse(readFileSync(join(root, 'themes.json'), 'utf8'));
  const sets = [themeEntries(fixtureManifest, fixtureThemeFile), themeEntries(realManifest, realThemeFile)];
  for (const entries of sets) {
    for (const { key, tokens } of entries) {
      for (const pair of MATRIX) {
        assert.ok(
          contrastRatio(tokens.accent, tokens.background) >= pair.minRatio,
          `${key}/${pair.id}: PASS treatment (accent on background) meets ${pair.minRatio}:1`,
        );
        assert.ok(
          contrastRatio(tokens.background, tokens.accent) >= pair.minRatio,
          `${key}/${pair.id}: FAIL treatment (label on accent) meets ${pair.minRatio}:1`,
        );
      }
    }
  }
});

test('contrast CSS uses only MATRIX-ledger tokens', () => {
  const rules = [...KIT_CSS.matchAll(/\.kit-contrast[^{]*\{([^}]*)\}/g)].map((m) => m[1]).join('\n');
  assert.ok(rules.length > 0, 'contrast rules exist in KIT_CSS');
  const used = new Set([...rules.matchAll(/var\(\s*(--kd-[a-z-]+)/g)].map((m) => m[1]));
  const ledgerColours = ['--kd-background', '--kd-border', '--kd-accent', '--kd-text-muted'];
  for (const name of ledgerColours) assert.ok(used.has(name), `${name} is referenced`);
  const allowedOther = new Set(['--kd-radius', '--kd-font-sans', '--kd-font-mono']);
  for (const name of used) {
    assert.ok(ledgerColours.includes(name) || allowedOther.has(name), `unexpected token ${name}`);
  }
  const usedColours = [...used].filter((n) => !allowedOther.has(n));
  assert.deepEqual(usedColours.sort(), [...ledgerColours].sort(), 'colour tokens are exactly the ledger four');
});
