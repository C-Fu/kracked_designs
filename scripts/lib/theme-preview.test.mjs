import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  renderThemePreview,
  SECTION_ORDER,
  KIT_CSS,
  EFFECT_DEMO_CSS,
  REDUCE_EFFECTS_CSS,
  formatEffectValue,
  effectSignature,
  signatureText,
  curvatureCaption,
  effectiveTokens,
  exportJsonEntry,
  exportCssBlock,
} from './theme-preview.mjs';
import {
  TOKEN_KEYS,
  TOKEN_SPEC,
  CSS_VARS,
  canonicalTokenValue,
  themeEntries,
  MATRIX,
  contrastRatio,
  round2,
  checkContrast,
  RADIUS_CAPS,
  GRAMMAR,
  THEME_GRAMMAR_JS,
  THEME_CONTRAST_JS,
  EFFECT_PATHS,
  EFFECT_VARS,
  EFFECT_CAPS,
  EFFECT_SPEC,
  EFFECT_DEFAULTS,
  EFFECTS_CSS,
  resolveEffects,
  renderEffectDeclarations,
  curvaturePaint,
} from './themes.mjs';
import { GENERATED_MARK } from './render.mjs';
import { SHARED_LINK_CSS } from './reader.mjs';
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

/** Effect-bearing fixture theme file: the default theme authors every family. */
const EFFECT_TOKENS = Object.freeze({
  ...FIXTURE_TOKENS,
  effects: Object.freeze({
    box: Object.freeze({ style: 'bevel', corner: 'rounded' }),
    crt: Object.freeze({ scanlines: 0.5, glow: 0.25, bloom: 0.1 }),
    grain: Object.freeze({ noise: 0.08, vignette: 0.25 }),
    motion: Object.freeze({ kind: 'roll', intensity: 0.5 }),
  }),
});

const effectFixtureThemeFile = {
  defaultTheme: 'demo_ui',
  themes: { demo_ui: EFFECT_TOKENS, second_ui: FIXTURE_TOKENS },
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
  'effects-box': 'Box effects',
  'effects-crt': 'CRT effects',
  'effects-grain': 'Grain effects',
  'effects-motion': 'Motion effects',
  tokens: 'Tokens',
  editor: 'Token editor',
  contrast: 'Contrast matrix',
};

const sectionIds = (html) => [...html.matchAll(/<section class="kit-section" id="([^"]+)"/g)].map((m) => m[1]);
const pageScripts = (html) => [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const routeScript = (html = render()) => pageScripts(html)[1];

/** The eight contrast rows: pair id, MATRIX sides, threshold, baked ratios and inner markup. */
const contrastRows = (html) =>
  [
    ...html.matchAll(
      /<div class="kit-contrast-row" data-pair="([^"]+)" data-fg="([^"]+)" data-bg="([^"]+)" data-threshold="([^"]+)" data-ratios="([^"]+)">([\s\S]*?)<\/div>/g,
    ),
  ].map((m) => ({ pair: m[1], fg: m[2], bg: m[3], threshold: m[4], ratios: m[5], body: m[6] }));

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

/** Extract one `addEventListener("type", ...)` registration, optionally owned by `owner.`. */
function listenerSource(script, type, owner = '') {
  const start = script.indexOf(`${owner}addEventListener("${type}"`);
  assert.ok(start !== -1, `${owner}${type} listener exists`);
  let depth = 0;
  for (let i = script.indexOf('{', start); i < script.length; i += 1) {
    if (script[i] === '{') depth += 1;
    else if (script[i] === '}') {
      depth -= 1;
      if (depth === 0) return script.slice(start, script.indexOf(');', i) + 2);
    }
  }
  throw new Error(`unbalanced ${type} listener`);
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

/** The applied cap text for one path, re-derived from the engine tables. */
function expectedCap(path) {
  const [family, field] = path.split('.');
  const spec = EFFECT_SPEC[family][field];
  if (spec.kind === 'enum') return spec.values.join('|');
  const cap = EFFECT_CAPS[path];
  // Independent mirror of the fixed key order: alpha, blurPx, shadeAlpha, highlightAlpha, radiusPx, opacitySwing+maxHz.
  const parts = [];
  for (const [key, suffix] of [
    ['alpha', ''],
    ['blurPx', 'px'],
    ['shadeAlpha', ' shade'],
    ['highlightAlpha', ' highlight'],
    ['radiusPx', 'px'],
    ['opacitySwing', ' swing'],
    ['maxHz', ' Hz'],
  ]) {
    if (cap[key] !== undefined) parts.push(`${cap[key]}${suffix}`);
  }
  return `\u2264 ${parts.join(' \u00b7 ')}`;
}

test('effects strip: ten data-effect rows in engine order with engine-derived text', () => {
  const html = render(effectFixtureThemeFile);
  const start = html.indexOf('id="effects-strip-title"');
  assert.ok(start !== -1, 'strip renders inside the tokens section');
  const strip = html.slice(start, html.indexOf('</section>', start));
  const rows = [...strip.matchAll(/<div class="kit-effect" data-effect="([^"]+)">([\s\S]*?)<\/div>/g)];
  assert.deepEqual(rows.map((m) => m[1]), [...EFFECT_PATHS], 'document order equals EFFECT_PATHS');
  assert.equal(rows.length, EFFECT_PATHS.length);
  const resolved = resolveEffects(effectFixtureThemeFile.defaultTheme, EFFECT_TOKENS.effects);
  for (const [, path, body] of rows) {
    const [family, field] = path.split('.');
    assert.ok(!body.includes('data-token'), `${path} is not a token row`);
    const value = /<code class="kit-effect-value" data-effect-value="[^"]+">([^<]*)<\/code>/.exec(body);
    assert.equal(value[1], formatEffectValue(path, resolved[family][field]), `${path} value`);
    const cap = /<span class="kit-effect-cap">([^<]*)<\/span>/.exec(body);
    assert.equal(cap[1], expectedCap(path), `${path} cap`);
    const caps = EFFECT_CAPS[path];
    if (caps) {
      const shown = cap[1].replace(/^\u2264 /, '').split(' \u00b7 ');
      assert.equal(shown.length, Object.keys(caps).length, `${path}: every cap key is displayed`);
      for (const [key, capValue] of Object.entries(caps)) {
        assert.ok(cap[1].includes(String(capValue)), `${path}: cap key ${key} is displayed`);
      }
    }
    assert.ok(body.includes(`<code class="kit-effect-var">${EFFECT_VARS[path]}</code>`), `${path} var`);
  }
  const curvatureRow = rows.find(([, path]) => path === 'crt.curvature');
  assert.ok(curvatureRow, 'the curvature row renders');
  for (const name of ['--kdfx-curvature-radius', '--kdfx-curvature-shade', '--kdfx-curvature-highlight']) {
    assert.ok(curvatureRow[2].includes(`<code class="kit-effect-var">${name}</code>`), `curvature derived var ${name}`);
  }
  const tokensStart = html.indexOf('id="tokens"');
  const tokensSection = html.slice(tokensStart, html.indexOf('</section>', tokensStart));
  assert.deepEqual(
    [...tokensSection.matchAll(/data-token="([^"]+)"/g)].map((m) => m[1]),
    [...TOKEN_KEYS],
    'the ten token rows stay intact',
  );

  const script = routeScript(html);
  const baked = JSON.parse(scriptLine(script, 'var KD_EFFECTS = ').slice('var KD_EFFECTS = '.length, -1));
  const entries = themeEntries(fixtureManifest, effectFixtureThemeFile);
  assert.deepEqual(Object.keys(baked), entries.map((e) => e.key), 'manifest order');
  for (const entry of entries) {
    const fresh = resolveEffects(entry.key, entry.tokens.effects);
    for (const path of EFFECT_PATHS) {
      const [family, field] = path.split('.');
      assert.equal(baked[entry.key][path], formatEffectValue(path, fresh[family][field]), `${entry.key}/${path}`);
    }
  }

  assert.equal(countOf(html, 'querySelectorAll("[data-effect-value]")'), 1, 'readouts collected once');
  const body = routeScript(html);
  const apply = functionSource(body, 'apply');
  assert.equal(countOf(apply, 'updateEffects(next)'), 1, 'one updateEffects call, from apply');
  assert.equal(countOf(body, 'updateEffects(next)'), 1);
  assert.ok(
    apply.indexOf('updateEffects(next)') > apply.indexOf('setAttribute("data-theme")'),
    'readout update follows the theme write',
  );
  const updater = functionSource(body, 'updateEffects');
  for (const banned of [
    'innerHTML',
    'insertAdjacentHTML',
    'outerHTML',
    'document.write',
    'history.',
    'focus(',
    'scrollTo',
    'dispatchEvent',
  ]) {
    assert.equal(countOf(updater, banned), 0, banned);
  }
  assert.ok(updater.includes('textContent'), 'writes text through textContent');
  assert.ok(updater.includes('getAttribute("data-effect-value")'), 'reads the path attribute');
});

test('effects strip: the curvature derived var names cannot drift from the engine', () => {
  const html = render(effectFixtureThemeFile);
  const start = html.indexOf('id="effects-strip-title"');
  const strip = html.slice(start, html.indexOf('</section>', start));
  const row = /<div class="kit-effect" data-effect="crt\.curvature">([\s\S]*?)<\/div>/.exec(strip);
  assert.ok(row, 'the curvature row renders');
  const stripNames = [...row[1].matchAll(/<code class="kit-effect-var">(--kdfx-curvature-[\w-]+)<\/code>/g)].map((m) => m[1]);
  const key = effectFixtureThemeFile.defaultTheme;
  const declared = renderEffectDeclarations(key, EFFECT_TOKENS.effects, effectFixtureThemeFile.themes[key]);
  const engineNames = [...declared.matchAll(/^\s*(--kdfx-curvature-[\w-]+):/gm)].map((m) => m[1]);
  assert.ok(engineNames.length > 0, 'the engine emits curvature vars');
  assert.deepEqual(stripNames, engineNames, 'the strip advertises exactly the engine-emitted curvature names');
});

test('signature caption: one constant line after the effect rows, derived from the baked KD_EFFECTS', () => {
  const html = render(effectFixtureThemeFile);
  const start = html.indexOf('id="effects-strip-title"');
  const strip = html.slice(start, html.indexOf('</section>', start));
  const captions = [
    ...strip.matchAll(
      /<p class="kit-note" id="effects-signature" data-signature="([^"]*)" data-active="([^"]*)">([^<]*)<\/p>/g,
    ),
  ];
  assert.equal(captions.length, 1, 'exactly one caption');
  const lastRow = strip.lastIndexOf('<div class="kit-effect"');
  const between = strip.slice(strip.indexOf('</dl>', lastRow) + '</dl>'.length, strip.indexOf(captions[0][0]));
  assert.equal(between, '\n  ', 'the caption directly follows the effect rows');

  const script = routeScript(html);
  const baked = JSON.parse(scriptLine(script, 'var KD_EFFECTS = ').slice('var KD_EFFECTS = '.length, -1));
  const paths = JSON.parse(scriptLine(script, 'var KD_EFFECT_PATHS = ').slice('var KD_EFFECT_PATHS = '.length, -1));
  const defaults = JSON.parse(scriptLine(script, 'var KD_EFFECT_DEFAULTS = ').slice('var KD_EFFECT_DEFAULTS = '.length, -1));
  assert.deepEqual(paths, [...EFFECT_PATHS], 'the baked path list is the engine order');
  const derived = effectSignature(baked[effectFixtureThemeFile.defaultTheme], paths, defaults);
  assert.equal(captions[0][1], derived.signature, 'data-signature');
  assert.equal(captions[0][2], derived.active.join(', '), 'data-active');
  assert.equal(captions[0][3], esc(signatureText(derived.signature, derived.active)), 'caption copy');

  const flat = /<p class="kit-note" id="effects-signature" data-signature="([^"]*)" data-active="([^"]*)">([^<]*)<\/p>/.exec(
    render(),
  );
  assert.equal(flat[1], 'none');
  assert.equal(flat[2], '');
  assert.equal(flat[3], 'Signature: none \u00b7 flat by design', 'neutral theme yields the flat copy');
});

test('effect sections: readout coverage equals EFFECT_PATHS, each path in its family section', () => {
  const html = render(effectFixtureThemeFile);
  const covered = [];
  for (const family of ['box', 'crt', 'grain', 'motion']) {
    const start = html.indexOf(`<section class="kit-section" id="effects-${family}"`);
    assert.ok(start !== -1, family);
    const slice = html.slice(start, html.indexOf('</section>', start));
    const paths = [...slice.matchAll(/data-effect-value="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(paths, EFFECT_PATHS.filter((path) => path.split('.')[0] === family), family);
    assert.equal([...slice.matchAll(/<h2\b/g)].length, 1, `${family}: one h2`);
    assert.equal([...slice.matchAll(/<p class="kit-note">/g)].length, 1, `${family}: one note`);
    covered.push(...paths);
  }
  assert.equal(covered.length, EFFECT_PATHS.length, 'no path appears twice across sections');
  assert.deepEqual([...covered].sort(), [...EFFECT_PATHS].sort());
  const order = [...SECTION_ORDER];
  assert.ok(order.indexOf('breadcrumb') < order.indexOf('effects-box'), 'sections follow the breadcrumb');
  assert.ok(order.indexOf('effects-motion') < order.indexOf('tokens'), 'sections precede the token strip');
});

test('effect sections: copy is constant and the specimens are decorative', () => {
  const html = render();
  for (const copy of [
    'Box effects',
    'CRT effects',
    'Grain effects',
    'Motion effects',
    'Hard, soft and bevel treatments, plus the corner sample, in the active theme.',
    'Scanlines, phosphor glow, bloom and curvature over one text panel.',
    'Noise and vignette on one card.',
    "One sample animated at the theme's kind, duration and swing.",
    'Phosphor text under scanlines. Glow and bloom ride the same caps.',
    'Noise and vignette inside one card.',
    "Opacity-only motion at the theme's kind.",
  ]) {
    assert.ok(html.includes(copy) || html.includes(esc(copy)), copy);
  }
  for (const caption of ['hard', 'soft', 'bevel', 'corner', 'curvature']) {
    assert.ok(html.includes(`<span class="kit-fx-caption">${caption}</span>`), caption);
  }
  const band = /<span class="kit-fx-motion-band"([^>]*)>/.exec(html);
  assert.ok(band, 'motion band renders');
  assert.ok(band[1].includes('aria-hidden="true"'), 'the motion band is decorative');
});

test('EFFECT_DEMO_CSS is token-pure, bounded and separate from KIT_CSS', () => {
  const css = EFFECT_DEMO_CSS;
  for (const m of css.matchAll(/var\(\s*(--[a-z0-9-]+)/gi)) {
    assert.ok(m[1].startsWith('--kd-') || m[1].startsWith('--kdfx-'), m[1]);
  }
  assert.equal((css.match(/(?:^|[;{]\s*)--[a-z0-9-]+\s*:/gm) ?? []).length, 0, 'declares no custom properties');
  assert.equal((css.match(/#[0-9a-fA-F]{3,8}\b/g) ?? []).length, 0, 'no hex literal');
  assert.ok(!/\b(?:rgba?|hsla?)\(/.test(css), 'no rgb/hsl function');
  for (const m of css.matchAll(/color-mix\(([^)]*)\)/g)) {
    const vars = [...m[1].matchAll(/var\(\s*(--[a-z0-9-]+)/gi)].map((v) => v[1]);
    assert.ok(vars.length > 0, 'color-mix uses token operands');
    for (const name of vars) assert.ok(name.startsWith('--kd-') || name.startsWith('--kdfx-'), name);
  }
  for (const m of css.matchAll(/font-family\s*:\s*([^;}]+)/gi)) {
    assert.match(m[1].trim(), /^var\(--kd-font-(sans|mono)\)$/, m[1]);
  }
  assert.ok(!/@font-face|@import|url\(/.test(css), 'no webfont or external URL');
  assert.ok(!/@keyframes/.test(css), 'no keyframes of its own');
  assert.ok(!/\[data-theme/.test(css), 'no theme selector');
  assert.ok(!/\b(filter|backdrop-filter|transform|will-change)\s*:/.test(css), 'no containing-block maker');
  assert.equal((css.match(/@media \(max-width:640px\)/g) ?? []).length, 1, 'one responsive breakpoint');
  const sizes = [...css.matchAll(/font-size\s*:\s*([^;}]+)/g)].map((m) => m[1].trim());
  assert.ok(sizes.length > 0);
  for (const size of sizes) assert.ok(['32px', '16px', '14px', '12px'].includes(size), size);
  const weights = [...css.matchAll(/font-weight\s*:\s*([^;}]+)/g)].map((m) => m[1].trim());
  for (const weight of weights) assert.ok(['400', '600'].includes(weight), weight);
  for (const m of css.matchAll(/(?:margin|padding|gap)(?:-[a-z]+)?\s*:\s*([^;}]+)/g)) {
    for (const num of m[1].match(/(\d+)px/g) ?? []) {
      assert.equal(Number.parseInt(num, 10) % 4, 0, `spacing ${num} in "${m[1]}"`);
    }
  }
  const specimens = [
    ['kit-fx-box', []],
    ['kit-fx-crt', []],
    ['kit-fx-grain', []],
    ['kit-fx-motion', []],
    ['kit-fx-curve', [
      'border-radius:calc(var(--kdfx-curvature-radius) * 2)',
      'background-image:radial-gradient(ellipse at center,transparent calc(100% - var(--kdfx-curvature-radius)),var(--kdfx-curvature-shade) 100%)',
      'box-shadow:inset 2px 2px var(--kdfx-curvature-radius) var(--kdfx-curvature-highlight)',
    ]],
  ];
  for (const [cls, extra] of specimens) {
    const rule = new RegExp(`\\.${cls}\\{([^}]*)\\}`).exec(css);
    assert.ok(rule, cls);
    for (const declaration of ['position:relative', 'isolation:isolate', 'z-index:2', ...extra]) {
      assert.ok(rule[1].includes(declaration), `${cls} ${declaration}`);
    }
  }
  assert.ok(!KIT_CSS.includes('.kit-fx-'), 'KIT_CSS carries no effect specimen rules');
  assert.ok(!KIT_CSS.includes('.kit-effect'), 'KIT_CSS carries no effect strip rules');
});

test('style block composes engine, base layer, kit and demo CSS in order', () => {
  const html = render();
  const style = /<style>\n([\s\S]*?)\n<\/style>/.exec(html)[1];
  const positions = [
    style.indexOf(':root {'),
    style.indexOf('html::before {'),
    style.indexOf('*{box-sizing:border-box}'),
    style.indexOf('.kit-effects-wrap{'),
  ];
  assert.ok(positions.every((index) => index !== -1), 'all four chunks present');
  assert.deepEqual([...positions].sort((a, b) => a - b), positions, 'engine, EFFECTS_CSS, KIT_CSS, EFFECT_DEMO_CSS');
});

test('twenty sections in the fixed UI-SPEC order with ids, headings and data-component hooks', () => {
  const html = render();
  const sections = [
    ...html.matchAll(
      /<section class="kit-section" id="([^"]+)" data-component="kit-([^"]+)" aria-labelledby="([^"]+)-title"( hidden)?>/g,
    ),
  ];
  assert.deepEqual(sections.map((m) => m[1]), [...SECTION_ORDER]);
  for (const m of sections) {
    assert.equal(m[2], m[1], 'data-component mirrors the section id');
    assert.equal(m[3], m[1], 'aria-labelledby points at the section title');
    assert.equal(m[4] ?? '', m[1] === 'editor' ? ' hidden' : '', `hidden only on #editor (${m[1]})`);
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
  for (const copy of [
    'Token editor',
    'Edit any token; the kit and the contrast matrix update instantly. Edits stay in this page: switching themes or reloading discards them.',
    'Reset tokens',
    "Restores the selected theme's values.",
    'Export the edited theme',
    'Select and copy. Nothing here is saved to themes.json.',
    'themes.json entry',
    'CSS custom properties',
    '6-digit hex, like #1a2b3c',
    '0 or a px/rem length, like 8px',
    'Font stack ending in a generic family',
  ]) {
    assert.ok(html.includes(copy) || html.includes(esc(copy)), `editor copy: ${copy}`);
  }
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
      .replace(/var KD_THEMES = .*;/g, 'var KD_THEMES = X;')
      .replace(/(<input id="editor-[^"]+"[^>]*?) value="[^"]*"/g, '$1 value="X"')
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

test('real data: one option and one theme block per live theme, deterministic bytes', () => {
  const manifest = JSON.parse(readFileSync(join(root, 'mockups.json'), 'utf8'));
  const themeFile = JSON.parse(readFileSync(join(root, 'themes.json'), 'utf8'));
  const html = renderThemePreview(manifest, themeFile);
  assert.equal(
    [...html.matchAll(/<option value="/g)].length,
    themeEntries(manifest, themeFile).length,
    'one theme option per live theme',
  );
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
  const change = listenerSource(script, 'change', 'select.');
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

test('reduce control: bar order, exact markup, independent wiring and one writer pair', () => {
  const html = render();
  const barStart = html.indexOf('<div class="theme-bar">');
  const bar = html.slice(barStart, html.indexOf('</div>\n</div>', barStart));
  const controlIndex = bar.indexOf('<div class="theme-control" hidden>');
  const reduceIndex = bar.indexOf('<label class="effects-control" for="reduce-effects" hidden>');
  const noscriptIndex = bar.indexOf('<noscript>');
  assert.ok(controlIndex !== -1 && reduceIndex !== -1 && noscriptIndex !== -1, 'all three bar children');
  assert.ok(controlIndex < reduceIndex && reduceIndex < noscriptIndex, 'order: theme-control, effects-control, noscript');
  assert.ok(
    bar.includes(
      '<label class="effects-control" for="reduce-effects" hidden>\n    <input type="checkbox" id="reduce-effects">\n    Reduce effects\n  </label>',
    ),
    'exact label markup and copy',
  );
  assert.equal(countOf(html, 'id="reduce-effects"'), 1, 'one input across the page');
  assert.ok(!/<input[^>]*id="reduce-effects"[^>]*checked/.test(html), 'no checked attribute is baked');
  assert.equal(countOf(html, '<html lang="en" data-theme='), 1);
  assert.ok(!/<html[^>]*data-reduce-effects/.test(html), 'no attribute is baked on <html>');
  const script = routeScript();
  const reduce = listenerSource(script, 'change', 'reduceInput.');
  assert.equal(countOf(reduce, 'setAttribute("data-reduce-effects"'), 1, 'one attribute writer');
  assert.equal(countOf(reduce, 'removeAttribute("data-reduce-effects"'), 1, 'one attribute remover');
  assert.ok(
    script.indexOf('reduceInput.addEventListener') < script.indexOf('if (!wired)'),
    'reduce wiring precedes the select early return',
  );
  assert.ok(
    script.indexOf('effectsControl.hidden = false') > script.indexOf('reduceInput.addEventListener'),
    'reveal follows registration',
  );
});

test('reduce CSS: presence selector, one factor site, dims exactly the painted overlays, pauses exactly the animated layers', () => {
  assert.ok(REDUCE_EFFECTS_CSS.includes(':root[data-reduce-effects]'), 'presence selector');
  assert.ok(!REDUCE_EFFECTS_CSS.includes(':root[data-reduce-effects="true"]'), 'never the value form');
  assert.equal(countOf(REDUCE_EFFECTS_CSS, '0.35'), 1, 'the factor appears exactly once');
  const rules = REDUCE_EFFECTS_CSS.split('}')
    .filter((chunk) => chunk.trim() !== '')
    .map((chunk) => {
      const [selector, body] = chunk.split('{');
      return { selectors: selector.split(',').map((s) => s.trim()), body: body.trim() };
    });
  assert.equal(rules.length, 2, 'exactly two rules');
  const dim = rules.find((rule) => rule.body.includes('opacity'));
  assert.ok(dim, 'one dim rule');
  assert.deepEqual(dim.selectors, [
    ':root[data-reduce-effects]::before',
    ':root[data-reduce-effects] body::before',
    ':root[data-reduce-effects] body::after',
    ':root[data-reduce-effects]::after',
  ], 'exactly the four painted overlay pseudo-elements, grouped');
  assert.equal(dim.body, 'opacity:0.35 !important', 'the one factor declaration site');
  const pause = rules.find((rule) => rule.body.includes('animation-play-state'));
  assert.ok(pause, 'one pause rule');
  assert.deepEqual(pause.selectors, [
    ':root[data-reduce-effects] body::before',
    ':root[data-reduce-effects] .kit-fx-motion-band',
  ], 'exactly the animated layers');
  assert.equal(pause.body, 'animation-play-state:paused');
  for (const rule of rules) {
    for (const selector of rule.selectors) {
      assert.notEqual(selector, 'html');
      assert.notEqual(selector, 'body');
      assert.notEqual(selector, ':root[data-reduce-effects]', 'never dims the root itself');
    }
    assert.ok(!/\b(transition|filter|transform|will-change)\s*:/.test(rule.body), 'no transition/filter/transform');
    assert.ok(!/--[\w-]+\s*:/.test(rule.body), 'declares no custom property');
  }
  // Every animated selector of the effects layer is matched by the pause rule.
  const animated = [...new Set(
    [EFFECTS_CSS, EFFECT_DEMO_CSS].join('\n').split('}').flatMap((chunk) => {
      const [selector, body] = chunk.split('{');
      if (!body || !/animation-name\s*:/.test(body)) return [];
      return selector.split(',').map((s) => s.trim());
    }),
  )].sort();
  assert.deepEqual(animated, ['.kit-fx-motion-band', 'body::before']);
  for (const selector of animated) assert.ok(pause.selectors.includes(`:root[data-reduce-effects] ${selector}`), selector);
});

test('reduce wiring: no location/history/storage, apply never touches it, reveal is independent of the select', () => {
  const script = routeScript();
  const reduce = listenerSource(script, 'change', 'reduceInput.');
  for (const banned of ['location.', 'history.', 'localStorage', 'sessionStorage', 'document.cookie']) {
    assert.equal(countOf(reduce, banned), 0, banned);
  }
  const apply = functionSource(script, 'apply');
  assert.equal(countOf(apply, 'reduce'), 0, 'apply never reads or writes the reduce state');
  assert.ok(script.indexOf('var reduceWired =') < script.indexOf('var wired ='), 'reduce check is independent');
  assert.ok(
    script.indexOf('effectsControl.hidden = false') < script.indexOf('if (!wired)'),
    'the reduce reveal is not gated by the select',
  );
  assert.ok(
    script.indexOf('effectsControl.hidden = false') > script.indexOf('reduceInput.addEventListener'),
    'reveal follows registration',
  );
  // The hidden display owner stays the UA rule: no display on the base class.
  for (const rule of KIT_CSS.match(/\.effects-control[^{]*\{[^}]*\}/g) ?? []) {
    if (rule.startsWith('.effects-control:not([hidden])')) {
      assert.ok(rule.includes('display:inline-flex'), 'the one display owner');
    } else {
      assert.ok(!rule.includes('display'), 'the hidden state never gets a display');
    }
  }
});

test('bar CSS: desktop 64px scroll padding and one 160px mobile override in the same media block', () => {
  assert.ok(KIT_CSS.includes('html{scroll-padding-top:64px}'), 'desktop padding kept');
  assert.equal(countOf(KIT_CSS, '@media (max-width:640px)'), 1, 'one media block');
  const block = KIT_CSS.slice(KIT_CSS.indexOf('@media (max-width:640px)'));
  assert.ok(block.includes('html{scroll-padding-top:160px}'), 'the mobile override is inside it');
  assert.equal(countOf(KIT_CSS, 'scroll-padding-top:160px'), 1, 'one override');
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

test('contrast matrix is the last section after the token strip and the editor', () => {
  const html = render();
  assert.deepEqual(SECTION_ORDER.slice(-3), ['tokens', 'editor', 'contrast']);
  assert.equal(SECTION_ORDER[SECTION_ORDER.length - 1], 'contrast');
  assert.ok(html.indexOf('id="tokens"') < html.indexOf('id="editor"'), 'tokens renders before editor');
  assert.ok(html.indexOf('id="editor"') < html.indexOf('id="contrast"'), 'editor renders before contrast');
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

// ---------------------------------------------------------------------------
// Token editor (THEME-14)

/** The editor's own markup slice. */
function editorMarkup(html) {
  const start = html.indexOf('id="editor"');
  assert.ok(start !== -1, 'editor section exists');
  return html.slice(start, html.indexOf('</section>', start));
}

/** One baked data line of the body script, trimmed and parsed by the caller. */
function scriptLine(script, prefix) {
  const line = script
    .split('\n')
    .map((entry) => entry.trim())
    .find((entry) => entry.startsWith(prefix));
  assert.ok(line, `script line ${prefix}`);
  return line;
}

test('editor: section shape, 10 engine-ordered rows and resolved descriptions', () => {
  const html = render();
  const markup = editorMarkup(html);
  const rowTokens = [...markup.matchAll(/<div class="kit-field kit-editor-row" data-token="([^"]+)">/g)].map((m) => m[1]);
  assert.deepEqual(rowTokens, [...TOKEN_KEYS]);
  assert.equal(rowTokens.length, 10);
  const labels = [...markup.matchAll(/<label for="editor-[^"]+"><code>([^<]+)<\/code><\/label>/g)].map((m) => m[1]);
  assert.deepEqual(labels, TOKEN_KEYS.map((token) => CSS_VARS[token]));
  const inputIds = [...markup.matchAll(/<input id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(inputIds).size, 10, 'input ids are distinct');
  for (const [i, id] of inputIds.entries()) assert.equal(id, `editor-${TOKEN_KEYS[i]}`);
  for (const m of markup.matchAll(/aria-describedby="([^"]+)"/g)) {
    for (const id of m[1].split(' ')) assert.ok(markup.includes(`id="${id}"`), `describedby ${id} resolves`);
  }
  for (const m of markup.matchAll(/<input [^>]*>/g)) {
    assert.ok(m[0].includes('type="text"'), 'text input');
    assert.ok(m[0].includes('spellcheck="false"'));
    assert.ok(m[0].includes('autocomplete="off"'));
    assert.ok(m[0].includes('autocapitalize="off"'));
    assert.ok(!m[0].includes('placeholder='), 'no placeholder');
    assert.ok(!m[0].includes('maxlength='), 'no maxlength');
    assert.ok(!m[0].includes(' name='), 'no name');
    assert.match(m[0], / value="[^"]+"/, 'a real value is always present');
  }
  assert.equal((markup.match(/aria-live="polite"/g) ?? []).length, 10, 'one polite error line per row');
  assert.ok(
    markup.includes('<button type="button" class="kit-btn kit-btn-secondary" id="editor-reset" disabled>'),
    'reset starts disabled',
  );
  assert.ok(markup.includes('<pre class="kit-export-pre" id="editor-export-json"></pre>'), 'json export empty');
  assert.ok(markup.includes('<pre class="kit-export-pre" id="editor-export-css"></pre>'), 'css export empty');
  assert.ok(!KIT_CSS.includes('#editor'), 'no rule targets the element carrying hidden');
});

test('editor: KD_THEMES, engine text and pair data are baked from the engine', () => {
  const html = render();
  const script = routeScript(html);
  const kdThemes = JSON.parse(scriptLine(script, 'var KD_THEMES = ').slice('var KD_THEMES = '.length, -1));
  const entries = themeEntries(fixtureManifest, fixtureThemeFile);
  const expected = Object.fromEntries(
    entries.map((entry) => [
      entry.key,
      Object.fromEntries(TOKEN_KEYS.map((token) => [token, canonicalTokenValue(token, entry.tokens[token])])),
    ]),
  );
  assert.deepEqual(kdThemes, expected);
  assert.deepEqual(Object.keys(kdThemes), entries.map((entry) => entry.key), 'manifest order');
  assert.equal(countOf(html, THEME_GRAMMAR_JS), 1, 'grammar text once');
  assert.equal(countOf(html, THEME_CONTRAST_JS), 1, 'contrast text once');
  assert.equal(countOf(html, 'var KD_GRAMMAR = '), 1);
  assert.equal(countOf(html, 'var KD_CONTRAST = '), 1);
  const rows = contrastRows(html);
  for (const [i, row] of rows.entries()) {
    assert.equal(row.fg, MATRIX[i].fg, `${row.pair} fg`);
    assert.equal(row.bg, MATRIX[i].bg, `${row.pair} bg`);
  }
  const inline = (value) => JSON.stringify(value).slice(1, -1);
  assert.equal(countOf(html, inline(GRAMMAR.colour.hex)), 1, 'hex source only in the grammar text');
  for (const constant of ['0.2126', '0.7152', '0.0722', '0.04045', '12.92']) {
    assert.equal(countOf(html, constant), countOf(THEME_CONTRAST_JS, constant), `${constant} only in the contrast text`);
  }
});

test('editor: wiring check precedes the single reveal and fails closed', () => {
  const script = routeScript();
  assert.equal(countOf(script, 'editorSection.hidden = false'), 1);
  const init = functionSource(script, 'initEditor');
  assert.ok(init.indexOf('if (!complete)') !== -1);
  assert.ok(init.indexOf('if (!complete)') < init.indexOf('editorSection.hidden = false'), 'check precedes reveal');
  assert.match(
    init,
    /if \(!complete\) \{\s*return;\s*\}\s*editorWired = true;\s*editorSection\.hidden = false;/,
    'fails closed without a dead control',
  );
});

test('editor: script text adds no router, history, storage, network or markup writer', () => {
  const html = render();
  const script = routeScript(html);
  assert.equal(countOf(html, 'document.documentElement.style'), 0, 'no documentElement style write');
  for (const line of script.split('\n')) {
    if (line.includes('setProperty(') || line.includes('removeProperty(')) {
      assert.ok(line.includes('kit.style'), `inline writes only on #kit: ${line}`);
    }
  }
  assert.equal(countOf(script, 'history.pushState('), 1, 'one push call site');
  assert.equal(countOf(script, 'history.replaceState('), 1, 'one replace call site');
  assert.equal(countOf(script, 'addEventListener("popstate"'), 1, 'one popstate registration');
  assert.equal(countOf(script, 'hashchange'), 0, 'no hashchange');
  assert.equal(countOf(script, 'select.addEventListener("change"'), 1, 'one select change registration');
  assert.equal(countOf(script, 'reduceInput.addEventListener("change"'), 1, 'one reduce change registration');
  assert.equal(countOf(script, 'addEventListener("change"'), 2, 'exactly two change registrations');
  for (const banned of [
    'localStorage',
    'sessionStorage',
    'document.cookie',
    'fetch(',
    'XMLHttpRequest',
    'sendBeacon',
    'innerHTML',
    'insertAdjacentHTML',
    'outerHTML',
    'document.write',
  ]) {
    assert.equal(countOf(html, banned), 0, banned);
  }
  const [head] = pageScripts(html);
  for (const banned of ['editor', 'history', 'localStorage', 'KD_']) {
    assert.equal(countOf(head, banned), 0, `head is inert: ${banned}`);
  }
});

test('export helpers: JSON entry parses back and CSS lines follow TOKEN_KEYS', () => {
  const key = fixtureThemeFile.defaultTheme;
  const authored = fixtureThemeFile.themes[key];
  const edited = { ...authored, accent: '#00ff00', radius: '4px', fontSans: '"New Mono", monospace' };
  for (const values of [authored, edited]) {
    const entryText = exportJsonEntry(key, values, TOKEN_KEYS);
    const parsed = JSON.parse('{' + entryText + '}');
    assert.deepEqual(parsed, { [key]: values });
    assert.deepEqual(Object.keys(parsed[key]), [...TOKEN_KEYS], 'token order preserved');
    assert.equal(entryText.split('\n').length, TOKEN_KEYS.length + 2, 'key line + one per token + closing brace');
    assert.ok(!entryText.trimEnd().endsWith(','), 'no trailing comma');
    assert.deepEqual(
      exportCssBlock(values, TOKEN_KEYS, CSS_VARS).split('\n'),
      TOKEN_KEYS.map((token) => `${CSS_VARS[token]}: ${values[token]};`),
    );
  }
});

test('export helpers: a quoted font family is escaped in JSON and raw in CSS', () => {
  const values = { ...fixtureThemeFile.themes.demo_ui, fontSans: '"Segoe UI", system-ui, sans-serif' };
  const jsonText = exportJsonEntry('demo_ui', values, TOKEN_KEYS);
  assert.ok(jsonText.includes('\\"Segoe UI\\"'), 'quotes escaped in JSON');
  assert.equal(JSON.parse('{' + jsonText + '}').demo_ui.fontSans, values.fontSans);
  assert.ok(
    exportCssBlock(values, TOKEN_KEYS, CSS_VARS).includes('--kd-font-sans: "Segoe UI", system-ui, sans-serif;'),
    'raw in CSS',
  );
});

test('effectiveTokens: edits win without mutating the authored theme', () => {
  const authored = fixtureThemeFile.themes.demo_ui;
  const before = structuredClone(authored);
  assert.deepEqual(effectiveTokens(authored, Object.create(null)), authored, 'empty edits yield the authored theme');
  const edited = effectiveTokens(authored, { accent: '#010203', radius: '3px' });
  assert.equal(edited.accent, '#010203');
  assert.equal(edited.radius, '3px');
  assert.deepEqual(authored, before, 'authored never mutates');
  assert.notEqual(edited, authored, 'returns a copy');
});

test('reset and sync share one discard path over #kit', () => {
  const script = routeScript();
  const reset = functionSource(script, 'resetEditor');
  assert.equal(countOf(reset, 'clearOverrides()'), 1);
  for (const wanted of [
    'KD_THEMES[select.value]',
    'input.parentElement.getAttribute("data-token")',
    'removeAttribute("aria-invalid")',
    'resetButton.disabled = true',
    'refreshBadges(',
    'refreshExport(',
  ]) {
    assert.ok(reset.includes(wanted), wanted);
  }
  const clear = functionSource(script, 'clearOverrides');
  assert.match(
    clear,
    /for \(var i = 0; i < KD_TOKEN_KEYS\.length; i\+\+\) \{\s*kit\.style\.removeProperty\(KD_CSS_VARS\[KD_TOKEN_KEYS\[i\]\]\);/,
    'the one removeProperty call site loops TOKEN_KEYS on #kit',
  );
  const sync = functionSource(script, 'syncEditor');
  assert.ok(sync.includes('if (!editorWired)'), 'sync is a no-op until wired');
  assert.ok(sync.includes('resetEditor()'), 'sync shares the discard path');
});

test('editor input runs the embedded grammar and no hand-written regex', () => {
  const script = routeScript();
  const input = functionSource(script, 'onEditorInput');
  assert.ok(input.includes('row.getAttribute("data-token")'), 'the row owns data-token');
  assert.ok(input.includes('KD_GRAMMAR.check(token, input.value)'));
  assert.ok(input.includes('kit.style.setProperty('));
  assert.ok(input.includes('input.setAttribute("aria-invalid", "true")'));
  assert.ok(input.includes('input.removeAttribute("aria-invalid")'));
  for (const banned of ['#[0-9a-fA-F]', '(px|rem)', 'contrastRatio', 'relativeLuminance', '0.2126', 'innerHTML']) {
    assert.ok(!input.includes(banned), banned);
  }
  const blur = functionSource(script, 'onEditorBlur');
  assert.ok(blur.includes('KD_GRAMMAR.canonical('));
});

test('badge recompute uses the embedded math over pair data', () => {
  const script = routeScript();
  const refresh = functionSource(script, 'refreshBadges');
  assert.ok(refresh.includes('KD_CONTRAST.contrast(tokens[fg], tokens[bg])'));
  assert.ok(refresh.includes('KD_CONTRAST.round2(ratio).toFixed(2)'));
  assert.ok(refresh.includes('data-fg'));
  assert.ok(refresh.includes('data-bg'));
  for (const banned of ['0.2126', 'relativeLuminance', 'innerHTML', 'history.']) {
    assert.ok(!refresh.includes(banned), banned);
  }
  assert.equal(countOf(script, 'querySelectorAll(".kit-contrast-row")'), 1, 'rows still collected once');
});

test('editor copy: one help and one error string per kind, radius caps from the engine', () => {
  const html = render();
  const script = routeScript(html);
  const markup = editorMarkup(html);
  const kinds = new Set(TOKEN_KEYS.map((token) => TOKEN_SPEC[token].kind));
  assert.deepEqual([...kinds].sort(), ['color', 'font', 'length']);
  const helpTexts = [...new Set([...markup.matchAll(/<p class="kit-help" id="editor-[^"]+-help">([^<]*)<\/p>/g)].map((m) => m[1]))];
  assert.deepEqual(
    helpTexts.sort(),
    ['0 or a px/rem length, like 8px', '6-digit hex, like #1a2b3c', 'Font stack ending in a generic family'].sort(),
    'exactly one help string per kind',
  );
  const kdErrors = JSON.parse(scriptLine(script, 'var KD_ERRORS = ').slice('var KD_ERRORS = '.length, -1));
  assert.deepEqual(Object.keys(kdErrors).sort(), [...kinds].sort(), 'exactly one error string per kind and none for another');
  assert.equal(new Set(Object.values(kdErrors)).size, kinds.size);
  assert.match(kdErrors.length, new RegExp(`px up to ${RADIUS_CAPS.px}`));
  assert.match(kdErrors.length, new RegExp(`rem up to ${RADIUS_CAPS.rem}`));
  assert.equal(kdErrors.color, 'Enter a 6-digit hex colour, like #1a2b3c.');
  assert.equal(kdErrors.font, 'Enter a font stack ending in a generic family, like monospace.');
  for (const sentence of Object.values(kdErrors)) assert.equal(countOf(html, sentence), 1, `baked once: ${sentence}`);
});

test('editor applies only canonical values and refreshes export through textContent', () => {
  const script = routeScript();
  const input = functionSource(script, 'onEditorInput');
  assert.ok(input.indexOf('kit.style.setProperty') !== -1);
  assert.ok(input.includes('if (!result.ok)'), 'invalid path exists');
  const invalidIndex = input.indexOf('if (!result.ok)');
  const setIndex = input.indexOf('kit.style.setProperty');
  assert.ok(invalidIndex < setIndex, 'the invalid branch returns before any style write');
  assert.match(input, /if \(!result\.ok\) \{[\s\S]*?\breturn;\s*\}[\s\S]*?kit\.style\.setProperty/);
  const exportRefresh = functionSource(script, 'refreshExport');
  assert.ok(exportRefresh.includes('exportJson.textContent = exportJsonEntry('));
  assert.ok(exportRefresh.includes('exportCss.textContent = exportCssBlock('));
  assert.ok(!exportRefresh.includes('innerHTML'));
});

test('KIT_CSS consumes the one shared link rule (D-01, D-02)', () => {
  assert.ok(KIT_CSS.includes(SHARED_LINK_CSS));
  assert.equal((KIT_CSS.match(/min-height:44px/g) ?? []).length, 1);

  const backRules = [...KIT_CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((m) =>
    m[1]
      .split(',')
      .map((s) => s.trim())
      .includes('.kit-back'),
  );
  assert.equal(backRules.length, 1, 'exactly one rule selects .kit-back');
  assert.deepEqual(backRules[0][1].split(',').map((s) => s.trim()), ['.back', '.kit-back']);
});

// ---------------------------------------------------------------------------
// Signature caption contract (Phase 34, D-01/D-03)

test('signature agreement: the baked KD_EFFECTS derivation equals a fresh resolveEffects derivation for every live theme', () => {
  const manifest = JSON.parse(readFileSync(join(root, 'mockups.json'), 'utf8'));
  const themeFile = JSON.parse(readFileSync(join(root, 'themes.json'), 'utf8'));
  const script = routeScript(renderThemePreview(manifest, themeFile));
  const baked = JSON.parse(scriptLine(script, 'var KD_EFFECTS = ').slice('var KD_EFFECTS = '.length, -1));
  for (const entry of themeEntries(manifest, themeFile)) {
    const fresh = resolveEffects(entry.key, entry.tokens.effects);
    const display = Object.fromEntries(
      EFFECT_PATHS.map((path) => {
        const [family, field] = path.split('.');
        return [path, formatEffectValue(path, fresh[family][field])];
      }),
    );
    assert.deepEqual(
      effectSignature(baked[entry.key], EFFECT_PATHS, EFFECT_DEFAULTS),
      effectSignature(display, EFFECT_PATHS, EFFECT_DEFAULTS),
      entry.key,
    );
  }
});

test('signature order: out-of-order authoring still lists active families box, crt, grain, motion', () => {
  const outOfOrder = {
    defaultTheme: 'demo_ui',
    themes: {
      demo_ui: {
        ...FIXTURE_TOKENS,
        effects: {
          motion: { kind: 'roll', intensity: 0.4 },
          grain: { noise: 0.3 },
          crt: { scanlines: 0.5, glow: 0.2 },
          box: { style: 'bevel' },
        },
      },
      second_ui: FIXTURE_TOKENS,
    },
  };
  const html = render(outOfOrder);
  const derived = effectSignature(
    Object.fromEntries(
      EFFECT_PATHS.map((path) => {
        const [family, field] = path.split('.');
        return [path, formatEffectValue(path, resolveEffects('demo_ui', outOfOrder.themes.demo_ui.effects)[family][field])];
      }),
    ),
    EFFECT_PATHS,
    EFFECT_DEFAULTS,
  );
  assert.deepEqual(derived.active, ['box', 'crt', 'grain', 'motion'], 'fixed family order');
  assert.ok(derived.active.includes(derived.signature), 'the signature is in the active list');
  assert.equal(derived.signature, 'crt');
  const caption = /<p class="kit-note" id="effects-signature" data-signature="([^"]*)" data-active="([^"]*)">([^<]*)<\/p>/.exec(html);
  assert.equal(caption[1], 'crt');
  assert.equal(caption[2], 'box, crt, grain, motion');
  assert.equal(caption[3], 'Signature: CRT \u00b7 active: Box, CRT, Grain, Motion');
});

test('signature reads KD_EFFECTS only, never KD_THEMES', () => {
  const body = routeScript();
  const updater = functionSource(body, 'updateSignature');
  assert.ok(updater.includes('KD_EFFECTS'), 'reads the baked effect map');
  assert.ok(updater.includes('KD_EFFECT_PATHS'), 'reads the baked path list');
  assert.equal(countOf(updater, 'KD_THEMES'), 0, 'the caption never reads the token map');
  for (const line of body.split('\n')) {
    if (line.includes('signatureEl') || line.includes('updateSignature')) {
      assert.ok(!line.includes('KD_THEMES'), line);
    }
  }
});

test('signature wiring: one call in apply after the theme write and no new listener, history or storage', () => {
  const body = routeScript();
  const apply = functionSource(body, 'apply');
  assert.equal(countOf(apply, 'updateSignature(next)'), 1, 'one call, from apply');
  assert.ok(
    apply.indexOf('updateSignature(next)') > apply.indexOf('setAttribute("data-theme")'),
    'the caption update follows the theme write',
  );
  assert.equal(countOf(body, 'updateSignature(next)'), 1, 'one call in the whole route body');
  assert.equal(countOf(body, 'addEventListener("popstate"'), 1, 'the shipped popstate registration');
  assert.equal(countOf(body, 'select.addEventListener("change"'), 1, 'the shipped select change registration');
  assert.equal(countOf(body, 'reduceInput.addEventListener("change"'), 1, 'the shipped reduce change registration');
  assert.equal(countOf(body, 'addEventListener("change"'), 2, 'exactly two change registrations');
  assert.equal(countOf(body, 'history.pushState('), 1, 'the shipped push call site');
  assert.equal(countOf(body, 'history.replaceState('), 1, 'the shipped replace call site');
  assert.equal(countOf(body, 'localStorage'), 0);
  assert.equal(countOf(body, 'sessionStorage'), 0);
  const updater = functionSource(body, 'updateSignature');
  assert.equal(countOf(updater, 'addEventListener'), 0, 'the caption registers nothing');
});

test('signature copy constants are exact', () => {
  assert.equal(signatureText('none', []), 'Signature: none \u00b7 flat by design');
  assert.equal(signatureText('crt', ['box', 'crt', 'grain']), 'Signature: CRT \u00b7 active: Box, CRT, Grain');
  assert.equal(signatureText('motion', ['motion']), 'Signature: Motion \u00b7 active: Motion');
  const source = functionSource(routeScript(), 'signatureText');
  assert.ok(
    source.includes("var labels = { box: 'Box', crt: 'CRT', grain: 'Grain', motion: 'Motion' };"),
    'the fixed display map',
  );
  assert.ok(source.includes("'Signature: none \\u00b7 flat by design'"), 'the flat string');
  assert.ok(source.includes("' \\u00b7 active: '"), 'the themed separator');
});

test('editor note carries the one amendment exactly once', () => {
  const html = render();
  assert.equal(
    countOf(html, 'Effects follow the selected theme, not these edits. The export covers tokens only.'),
    1,
  );
});

test('strip counts stay at ten token rows and ten effect rows', () => {
  const html = render(effectFixtureThemeFile);
  const start = html.indexOf('id="tokens"');
  const tokensSection = html.slice(start, html.indexOf('</section>', start));
  assert.equal([...tokensSection.matchAll(/data-token="/g)].length, 10);
  assert.equal([...tokensSection.matchAll(/data-effect="/g)].length, EFFECT_PATHS.length);
});

// ---------------------------------------------------------------------------
// Curvature caption contract (Phase 37, D-03)

test('curvature agreement: the baked KD_CURVATURE map equals a fresh curvaturePaint derivation for every live theme', () => {
  const manifest = JSON.parse(readFileSync(join(root, 'mockups.json'), 'utf8'));
  const themeFile = JSON.parse(readFileSync(join(root, 'themes.json'), 'utf8'));
  const script = routeScript(renderThemePreview(manifest, themeFile));
  const baked = JSON.parse(scriptLine(script, 'var KD_CURVATURE = ').slice('var KD_CURVATURE = '.length, -1));
  const entries = themeEntries(manifest, themeFile);
  assert.deepEqual(Object.keys(baked), entries.map((e) => e.key), 'manifest order');
  for (const entry of entries) {
    const resolved = resolveEffects(entry.key, entry.tokens.effects);
    assert.equal(
      baked[entry.key],
      curvatureCaption(resolved.crt.curvature, curvaturePaint(entry.tokens, resolved.crt.curvature)),
      entry.key,
    );
  }
});

test('curvature caption: the server-rendered text is the default theme derivation, never a literal', () => {
  const manifest = JSON.parse(readFileSync(join(root, 'mockups.json'), 'utf8'));
  const themeFile = JSON.parse(readFileSync(join(root, 'themes.json'), 'utf8'));
  const html = renderThemePreview(manifest, themeFile);
  const caption = /<p class="kit-fx-caption" id="curvature-caption" data-curvature-caption>([^<]*)<\/p>/.exec(html);
  assert.ok(caption, 'the curvature caption renders');
  const defaultTokens = themeFile.themes[themeFile.defaultTheme];
  const resolved = resolveEffects(themeFile.defaultTheme, defaultTokens.effects);
  const expected = curvatureCaption(resolved.crt.curvature, curvaturePaint(defaultTokens, resolved.crt.curvature));
  assert.ok(expected.startsWith('Curvature: '), 'the UI-SPEC section 6 prefix');
  assert.equal(caption[1], esc(expected));
});

test('curvature wiring: one call from apply after both writes, and a text-only updater', () => {
  const body = routeScript();
  const apply = functionSource(body, 'apply');
  assert.equal(countOf(apply, 'updateCurvature(next)'), 1, 'one call, from apply');
  assert.ok(
    apply.indexOf('updateCurvature(next)') > apply.indexOf('setAttribute("data-theme")'),
    'follows the theme write',
  );
  assert.ok(apply.indexOf('updateCurvature(next)') > apply.indexOf('updateEffects(next)'), 'follows the effect update');
  assert.equal(countOf(body, 'updateCurvature(next)'), 1, 'one call in the whole route body');
  const updater = functionSource(body, 'updateCurvature');
  for (const banned of [
    'innerHTML',
    'insertAdjacentHTML',
    'outerHTML',
    'document.write',
    'history.',
    'addEventListener',
  ]) {
    assert.equal(countOf(updater, banned), 0, banned);
  }
  assert.ok(updater.includes('textContent'), 'writes text through textContent');
  assert.ok(updater.includes('KD_CURVATURE[key] || KD_CURVATURE[def]'), 'reads the baked map with the default fallback');
});
