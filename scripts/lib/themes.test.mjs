import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  TOKEN_KEYS,
  TOKEN_SPEC,
  CSS_VARS,
  ThemeError,
  validateTheme,
  ROLE_THRESHOLDS,
  MATRIX,
  hexToRgb,
  relativeLuminance,
  contrastRatio,
  checkContrast,
  CONTRAST_EXEMPTIONS,
  KIT_SECTIONS,
  KIT_USAGE,
  validateThemeShape,
  validateThemeFile,
  loadThemes,
  themeEntries,
  liveThemeFolders,
  canonicalTokenValue,
  colorSchemeFor,
  renderDeclarations,
  renderThemeCss,
  THEME_GRAMMAR_JS,
  THEME_CONTRAST_JS,
  GRAMMAR,
  RADIUS_CAPS,
  GENERIC_FAMILIES,
  round2,
  EFFECT_SPEC,
  EFFECT_PATHS,
  EFFECT_VARS,
  EFFECT_FLAG_VARS,
  EFFECT_DEFAULTS,
  EFFECT_CAPS,
  REDUCE_EFFECTS_ATTRIBUTE,
  REDUCE_EFFECTS_SELECTOR,
  validateEffects,
  resolveEffects,
  isNeutralEffects,
  renderEffectDeclarations,
  EFFECTS_CSS,
  EFFECT_MOTION_NAMES,
  CURVATURE_DARKEN,
  curvaturePaint,
  pageTheme,
  EFFECT_READER_RESET_CSS,
  renderPageEffectCss,
  renderPageThemeCss,
} from './themes.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const realManifest = JSON.parse(readFileSync(join(root, 'mockups.json'), 'utf8'));

/** Complete valid token set, overridable per case. */
function tokens(overrides = {}) {
  return {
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
    ...overrides,
  };
}

test('token contract: fixed keys, specs and CSS var names', () => {
  assert.deepEqual([...TOKEN_KEYS], [
    'background',
    'surface',
    'border',
    'text',
    'textMuted',
    'accent',
    'accentAlt',
    'radius',
    'fontSans',
    'fontMono',
  ]);
  assert.equal(TOKEN_SPEC.textMuted.kind, 'color');
  assert.equal(TOKEN_SPEC.radius.kind, 'length');
  assert.equal(TOKEN_SPEC.fontSans.kind, 'font');
  assert.equal(CSS_VARS.textMuted, '--kd-text-muted');
  assert.equal(CSS_VARS.accentAlt, '--kd-accent-alt');
  assert.equal(CSS_VARS.fontMono, '--kd-font-mono');
});

test('colour grammar accepts only full 6-digit hex', () => {
  for (const value of ['#000000', '#ffffff', '#AbCdEf']) {
    assert.equal(validateTheme('demo_ui', tokens({ background: value })), true, value);
  }
  for (const value of [
    'fff',
    '#fff',
    '#ffff',
    '#1234567',
    'red',
    'rgb(0,0,0)',
    'transparent',
    '#gggggg',
  ]) {
    assert.throws(
      () => validateTheme('demo_ui', tokens({ background: value })),
      (err) =>
        err instanceof ThemeError &&
        err.code === 'theme-invalid-hex' &&
        err.theme === 'demo_ui' &&
        err.token === 'background' &&
        /demo_ui/.test(err.message) &&
        /background/.test(err.message),
      value,
    );
  }
});

/** The embedded page-side grammar, evaluated exactly as the page does. */
const embeddedGrammar = new Function(`return (${THEME_GRAMMAR_JS});`)();

/** The Node engine's verdict for one token value, in the same shape as the text's. */
function nodeVerdict(token, value) {
  try {
    validateTheme('demo_ui', tokens({ [token]: value }));
    return { ok: true, value: canonicalTokenValue(token, value) };
  } catch (err) {
    assert.ok(err instanceof ThemeError, String(err));
    return { ok: false, code: err.code };
  }
}

/** The evaluated text's verdict for one token value. */
function embeddedVerdict(token, value) {
  const result = embeddedGrammar.check(token, value);
  return result.ok ? { ok: true, value: result.value } : { ok: false, code: result.code };
}

/** Node and the embedded text must agree on accept/reject, code and canonical value. */
function assertParity(token, value) {
  assert.deepEqual(embeddedVerdict(token, value), nodeVerdict(token, value), `${token} ${JSON.stringify(value)}`);
}

test('serialized grammar: colour parity between the Node engine and the evaluated text', () => {
  for (const value of ['#000000', '#ffffff', '#AbCdEf']) assertParity('background', value);
  for (const value of [
    'fff',
    '#fff',
    '#ffff',
    '#1234567',
    'red',
    'rgb(0,0,0)',
    'transparent',
    '#gggggg',
    '#ffffff;',
    'url(x)',
  ]) {
    assertParity('background', value);
    assert.equal(embeddedVerdict('background', value).ok, false, value);
  }
  assert.deepEqual(embeddedGrammar.check('background', '#AbCdEf'), { ok: true, value: '#abcdef' });
});

test('serialized grammar text is self-contained and rebuilds identically', async () => {
  assert.ok(THEME_GRAMMAR_JS.startsWith('(function () {'));
  assert.ok(THEME_GRAMMAR_JS.endsWith('})()'));
  for (const banned of ['require(', 'process.', 'ThemeError', 'document.', 'localStorage', 'history', '`']) {
    assert.ok(!THEME_GRAMMAR_JS.includes(banned), `no ${banned}`);
  }
  assert.ok(!/\bimport\b/.test(THEME_GRAMMAR_JS), 'no import statement');
  assert.ok(!/\$\{/.test(THEME_GRAMMAR_JS), 'no template-interpolation opener');
  const again = await import(new URL('./themes.mjs', import.meta.url).href + '?build=grammar');
  assert.equal(again.THEME_GRAMMAR_JS, THEME_GRAMMAR_JS, 'two builds are identical');
  assert.equal(again.THEME_CONTRAST_JS, THEME_CONTRAST_JS, 'two builds are identical');
});

/** The embedded page-side contrast core, evaluated exactly as the page does. */
const embeddedContrast = new Function(`return (${THEME_CONTRAST_JS});`)();

/** The GRAMMAR data literal parsed back out of the embedded grammar text. */
function embeddedGrammarData() {
  const line = THEME_GRAMMAR_JS.split('\n').find((entry) => entry.startsWith('var GRAMMAR = '));
  assert.ok(line, 'the GRAMMAR literal is a single line');
  return JSON.parse(line.slice('var GRAMMAR = '.length, -1));
}

test('serialized grammar: every kind matches the Node engine on boundary fixtures', () => {
  const fixtures = {
    radius: {
      valid: ['0', '0.5px', '1px', '128px', '8rem', '0.5rem'],
      invalid: ['0px', '-1px', '4', '4em', '129px', '8.5rem', '1e2px', '04px'],
    },
    fontSans: {
      valid: ['Inter, sans-serif', '"JetBrains Mono", monospace', 'system-ui', 'ui-monospace', 'Inter, ui-sans-serif'],
      invalid: [
        'Inter',
        'A',
        '"Inter", "sans-serif"',
        'Inter, 123',
        'a, b, c, d, e, f, g, h, i',
        'Inter, serif"',
        `${'x'.repeat(61)}, sans-serif`,
        `${'x'.repeat(190)}, sans-serif`,
        '',
      ],
    },
  };
  for (const [token, table] of Object.entries(fixtures)) {
    for (const value of table.valid) {
      assertParity(token, value);
      assert.equal(embeddedVerdict(token, value).ok, true, `${token} ${value}`);
    }
    for (const value of table.invalid) {
      assertParity(token, value);
      assert.equal(embeddedVerdict(token, value).ok, false, `${token} ${JSON.stringify(value)}`);
    }
  }
  // Every token of a kind shares the branch: one representative per token agrees.
  for (const token of TOKEN_KEYS) {
    const sample = token === 'radius' ? '8px' : token.startsWith('font') ? 'Inter, sans-serif' : '#123456';
    assertParity(token, sample);
  }
});

test('serialized grammar: banned characters and sequences reject every kind identically', () => {
  const banned = [';', '}', '<', '@', '!', '\\', '\n', 'url(', 'var(', 'expression('];
  const bases = { background: '#12345', radius: '8px', fontSans: 'Inter, sans-serif' };
  for (const [token, base] of Object.entries(bases)) {
    for (const fragment of banned) {
      const value = base + fragment;
      assertParity(token, value);
      assert.deepEqual(
        embeddedVerdict(token, value),
        { ok: false, code: 'theme-banned-character' },
        `${token} ${JSON.stringify(fragment)}`,
      );
    }
  }
});

test('serialized grammar data equals the engine caps, family list and kinds', () => {
  const data = embeddedGrammarData();
  assert.deepEqual(data.length.caps, { ...RADIUS_CAPS });
  assert.deepEqual(data.font.genericFamilies, [...GENERIC_FAMILIES]);
  assert.deepEqual(data.kinds, Object.fromEntries(TOKEN_KEYS.map((token) => [token, TOKEN_SPEC[token].kind])));
  assert.equal(GRAMMAR.length.caps.px, RADIUS_CAPS.px, 'the engine reads the same caps');
});

test('serialized contrast: identical two-decimal ratios for every MATRIX pair', () => {
  const realThemeFile = JSON.parse(readFileSync(join(root, 'themes.json'), 'utf8'));
  const sets = [
    tokens(),
    tokens({
      background: '#ffffff',
      surface: '#f4f6f8',
      border: '#111318',
      text: '#111318',
      textMuted: '#4a5058',
      accent: '#1d5fa8',
      accentAlt: '#b8282a',
    }),
    realThemeFile.themes.imperial_ui,
  ];
  for (const set of sets) {
    for (const pair of MATRIX) {
      const node = round2(contrastRatio(set[pair.fg], set[pair.bg])).toFixed(2);
      const page = embeddedContrast.round2(embeddedContrast.contrast(set[pair.fg], set[pair.bg])).toFixed(2);
      assert.equal(page, node, `${pair.id} ${node}`);
    }
  }
  assert.equal(embeddedContrast.contrast('red', '#ffffff'), null);
  assert.equal(embeddedContrast.contrast('#ffffff', 'red'), null);
  assert.equal(embeddedContrast.round2(4.567), 4.57);
});

test('serialized contrast text is self-contained and owns the math constants', () => {
  assert.ok(THEME_CONTRAST_JS.startsWith('(function () {'));
  for (const constant of ['0.2126', '0.7152', '0.0722', '0.04045', '12.92']) {
    assert.ok(THEME_CONTRAST_JS.includes(constant), constant);
    assert.ok(!THEME_GRAMMAR_JS.includes(constant), `${constant} exists only in the contrast text`);
  }
  for (const text of [THEME_GRAMMAR_JS, THEME_CONTRAST_JS]) {
    for (const banned of ['innerHTML', 'document.', 'localStorage', 'history', 'ThemeError', '`']) {
      assert.ok(!text.includes(banned), banned);
    }
    assert.ok(!/\bimport\b/.test(text), 'no import statement');
  }
});

test('token exact set rejects a missing and an extra token together', () => {
  const t = tokens();
  delete t.radius;
  t.shadow = '#000000';
  assert.throws(
    () => validateTheme('demo_ui', t),
    (err) =>
      err instanceof ThemeError &&
      err.code === 'theme-token-set' &&
      /radius/.test(err.message) &&
      /shadow/.test(err.message),
  );
});

test('radius grammar boundaries', () => {
  for (const value of ['0', '0.5px', '1px', '128px', '8rem', '0.5rem', '4.25rem']) {
    assert.equal(validateTheme('demo_ui', tokens({ radius: value })), true, value);
  }
  for (const value of ['0px', '-1px', '4', '4em', '129px', '8.5rem', '1e2px', '04px']) {
    assert.throws(
      () => validateTheme('demo_ui', tokens({ radius: value })),
      (err) =>
        err instanceof ThemeError &&
        err.code === 'theme-invalid-radius' &&
        err.token === 'radius' &&
        /demo_ui/.test(err.message) &&
        /radius/.test(err.message),
      value,
    );
  }
});

test('font stack grammar boundaries', () => {
  for (const value of [
    'Inter, sans-serif',
    '"JetBrains Mono", monospace',
    'system-ui',
    'ui-monospace',
    'Inter, ui-sans-serif',
  ]) {
    assert.equal(validateTheme('demo_ui', tokens({ fontSans: value })), true, value);
  }
  for (const value of [
    'Inter',
    'A',
    '"Inter", "sans-serif"',
    'Inter, 123',
    'a, b, c, d, e, f, g, h, i',
    'Inter, serif"',
    `${'x'.repeat(61)}, sans-serif`,
    `${'x'.repeat(190)}, sans-serif`,
    '',
  ]) {
    assert.throws(
      () => validateTheme('demo_ui', tokens({ fontSans: value })),
      (err) =>
        err instanceof ThemeError &&
        err.code === 'theme-invalid-font' &&
        err.token === 'fontSans' &&
        /demo_ui/.test(err.message),
      value,
    );
  }
});

test('shared character ban rejects injection before any grammar', () => {
  const cases = [
    ['semicolon', 'Inter; } body{display:none}'],
    ['closing brace', 'Inter}'],
    ['style close', '</style><script>'],
    ['url(', 'url(https://example.test/x), sans-serif'],
    ['var(', 'var(--kd-text), sans-serif'],
    ['expression(', 'expression(alert(1)), sans-serif'],
    ['at sign', 'Inter @import, sans-serif'],
    ['backslash', 'Inter\\, sans-serif'],
    ['bang', 'Inter !important, sans-serif'],
    ['newline', 'Inter,\nsans-serif'],
  ];
  for (const [label, value] of cases) {
    assert.throws(
      () => validateTheme('demo_ui', tokens({ fontSans: value })),
      (err) =>
        err instanceof ThemeError &&
        err.code === 'theme-banned-character' &&
        err.token === 'fontSans' &&
        /demo_ui/.test(err.message),
      label,
    );
  }
  // The ban runs before the colour grammar too.
  assert.throws(
    () => validateTheme('demo_ui', tokens({ background: '#ffffff;' })),
    (err) => err instanceof ThemeError && err.code === 'theme-banned-character',
  );
});

test('contrast math', () => {
  assert.equal(relativeLuminance('#ffffff'), 1);
  assert.equal(relativeLuminance('#000000'), 0);
  assert.equal(contrastRatio('#000000', '#ffffff'), 21);
  assert.equal(contrastRatio('#123456', '#abcdef'), contrastRatio('#abcdef', '#123456'));
  assert.equal(Math.round(contrastRatio('#777777', '#ffffff') * 100) / 100, 4.48);
  assert.deepEqual(hexToRgb('#102030'), { r: 16, g: 32, b: 48 });
  assert.throws(() => hexToRgb('red'), (err) => err instanceof ThemeError && err.code === 'theme-invalid-hex');
});

/** Token set where every MATRIX pair passes, overridable per case. */
function passingContrastTokens(overrides = {}) {
  return tokens({
    background: '#ffffff',
    surface: '#ffffff',
    text: '#000000',
    textMuted: '#767676',
    accent: '#000000',
    accentAlt: '#767676',
    border: '#767676',
    ...overrides,
  });
}

test('contrast check reports a failing pair with theme, pair, ratio and threshold', () => {
  assert.deepEqual(checkContrast('demo_ui', passingContrastTokens()), []);

  const findings = checkContrast('demo_ui', passingContrastTokens({ text: '#777777', surface: '#000000' }));
  assert.equal(findings.length, 1);
  const [finding] = findings;
  assert.equal(finding.code, 'contrast-fail');
  assert.equal(finding.pair, 'text-on-background');
  assert.equal(finding.role, 'body-text');
  assert.equal(finding.ratio, 4.48);
  assert.equal(finding.minRatio, 4.5);
  assert.match(finding.message, /demo_ui/);
  assert.match(finding.message, /text-on-background/);
  assert.match(finding.message, /4\.48/);
  assert.match(finding.message, /4\.5/);
});

function singlePairMatrix(fg, bg, role) {
  return [{ id: `${fg}-on-${bg}`, fg, bg, role, minRatio: ROLE_THRESHOLDS[role] }];
}

test('role thresholds: one pass and one fail case per role', () => {
  for (const pair of MATRIX) assert.equal(pair.minRatio, ROLE_THRESHOLDS[pair.role]);

  const grey = tokens({ text: '#777777', background: '#ffffff' });
  assert.equal(checkContrast('demo_ui', grey, { matrix: singlePairMatrix('text', 'background', 'body-text') }).length, 1);
  assert.equal(checkContrast('demo_ui', grey, { matrix: singlePairMatrix('text', 'background', 'large-text') }).length, 0);
  assert.equal(checkContrast('demo_ui', grey, { matrix: singlePairMatrix('text', 'background', 'focus-indicator') }).length, 0);

  const uiPass = tokens({ text: '#949494', background: '#ffffff' });
  assert.equal(checkContrast('demo_ui', uiPass, { matrix: singlePairMatrix('text', 'background', 'ui-component') }).length, 0);
  const uiFail = tokens({ text: '#999999', background: '#ffffff' });
  assert.equal(checkContrast('demo_ui', uiFail, { matrix: singlePairMatrix('text', 'background', 'ui-component') }).length, 1);
  assert.equal(checkContrast('demo_ui', uiFail, { matrix: singlePairMatrix('text', 'background', 'focus-indicator') }).length, 1);
});

test('exemptions are honoured only on exact measured matches', () => {
  const matrix = singlePairMatrix('text', 'background', 'body-text');
  const failing = tokens({ text: '#777777', background: '#ffffff' });

  const honoured = checkContrast('demo_ui', failing, {
    matrix,
    exemptions: [{ theme: 'demo_ui', pair: 'text-on-background', reason: 'brand accent', ratio: 4.48 }],
  });
  assert.deepEqual(honoured, []);

  const mismatch = checkContrast('demo_ui', failing, {
    matrix,
    exemptions: [{ theme: 'demo_ui', pair: 'text-on-background', reason: 'x', ratio: 4.5 }],
  });
  assert.equal(mismatch.length, 2);
  assert.ok(mismatch.some((f) => f.code === 'contrast-fail'));
  assert.ok(mismatch.some((f) => f.code === 'exemption-ratio'));

  const stale = checkContrast('demo_ui', tokens({ text: '#000000', background: '#ffffff' }), {
    matrix,
    exemptions: [{ theme: 'demo_ui', pair: 'text-on-background', reason: 'x', ratio: 21 }],
  });
  assert.equal(stale.length, 1);
  assert.equal(stale[0].code, 'exemption-stale');

  const unknown = checkContrast('demo_ui', failing, {
    matrix,
    exemptions: [{ theme: 'demo_ui', pair: 'not-a-pair', reason: 'x', ratio: 4.48 }],
  });
  assert.ok(unknown.some((f) => f.code === 'exemption-unknown-pair'));

  const invalid = checkContrast('demo_ui', failing, {
    matrix,
    exemptions: [{ theme: 'demo_ui', pair: 'text-on-background', reason: 'x', ratio: 4.567 }],
  });
  assert.ok(invalid.some((f) => f.code === 'exemption-invalid'));

  const duplicate = checkContrast('demo_ui', failing, {
    matrix,
    exemptions: [
      { theme: 'demo_ui', pair: 'text-on-background', reason: 'x', ratio: 4.48 },
      { theme: 'demo_ui', pair: 'text-on-background', reason: 'y', ratio: 4.48 },
    ],
  });
  assert.equal(duplicate.length, 1);
  assert.equal(duplicate[0].code, 'exemption-duplicate');
});

test('real exemption entries are well formed', () => {
  const liveKeys = realManifest.mockups
    .filter((entry) => entry.status !== 'seed' && entry.pages.length > 0)
    .map((entry) => entry.folder);
  const matrixIds = new Set(MATRIX.map((pair) => pair.id));
  for (const exemption of CONTRAST_EXEMPTIONS) {
    assert.ok(liveKeys.includes(exemption.theme), exemption.theme);
    assert.ok(matrixIds.has(exemption.pair), exemption.pair);
    assert.ok(typeof exemption.reason === 'string' && exemption.reason.length > 0);
    assert.equal(Math.round(exemption.ratio * 100) / 100, exemption.ratio);
  }
});

test('kit matrix is bidirectional', () => {
  const matrixIds = MATRIX.map((pair) => pair.id);
  const usagePairs = new Set(KIT_USAGE.map((usage) => usage.pair));
  for (const id of matrixIds) assert.ok(usagePairs.has(id), `matrix pair ${id} has no kit usage`);
  for (const usage of KIT_USAGE) assert.ok(matrixIds.includes(usage.pair), `kit pair ${usage.pair} is not in MATRIX`);
  assert.deepEqual([...usagePairs].sort(), [...matrixIds].sort(), 'MATRIX ids and kit pair ids must be the same set');

  const sectionPairs = KIT_USAGE.map((usage) => `${usage.section}\u0000${usage.pair}`);
  assert.equal(new Set(sectionPairs).size, sectionPairs.length, 'duplicate section+pair record');

  const sections = new Set(KIT_USAGE.map((usage) => usage.section));
  for (const section of KIT_SECTIONS) assert.ok(sections.has(section), `section ${section} has no usage`);
  for (const section of sections) assert.ok(KIT_SECTIONS.includes(section), `unknown section ${section}`);

  const tokenUnion = new Set(MATRIX.flatMap((pair) => [pair.fg, pair.bg]));
  assert.deepEqual([...tokenUnion].sort(), [
    'accent',
    'accentAlt',
    'background',
    'border',
    'surface',
    'text',
    'textMuted',
  ]);
});

test('validateThemeFile aggregates contrast findings into one ThemeError', () => {
  const file = completeThemeFile(realManifest);
  const key = Object.keys(file.themes)[0];
  file.themes[key] = tokens({
    background: '#ffffff',
    surface: '#ffffff',
    text: '#777777',
    textMuted: '#767676',
    accent: '#000000',
    accentAlt: '#767676',
    border: '#767676',
  });
  assert.throws(
    () => validateThemeFile(file, realManifest),
    (err) =>
      err instanceof ThemeError &&
      err.code === 'theme-contrast' &&
      err.message.includes(key) &&
      err.message.includes('text-on-background'),
  );
});

/** The full live theme map in manifest order, with valid tokens per theme. */
function completeThemeFile(manifest) {
  const live = [...manifest.mockups]
    .filter((entry) => entry.status !== 'seed' && entry.pages.length > 0)
    .sort((a, b) => a.order - b.order || (a.folder < b.folder ? -1 : a.folder > b.folder ? 1 : 0));
  return {
    defaultTheme: live[0].folder,
    themes: Object.fromEntries(live.map((entry) => [entry.folder, tokens()])),
  };
}

test('theme file coverage is exact against the real manifest', () => {
  const file = completeThemeFile(realManifest);
  assert.equal(validateThemeFile(file, realManifest), true);
  assert.equal(Object.keys(file.themes).length, liveThemeFolders(realManifest).length);
  assert.ok(!('abstract_brutalist_ui' in file.themes));
});

test('theme file coverage names missing and extra keys', () => {
  const missingFile = completeThemeFile(realManifest);
  const missingKey = Object.keys(missingFile.themes)[3];
  delete missingFile.themes[missingKey];
  assert.throws(
    () => validateThemeFile(missingFile, realManifest),
    (err) => err instanceof ThemeError && err.code === 'theme-coverage' && err.message.includes(missingKey),
  );

  const extraFile = completeThemeFile(realManifest);
  extraFile.themes.abstract_brutalist_ui = tokens();
  assert.throws(
    () => validateThemeFile(extraFile, realManifest),
    (err) =>
      err instanceof ThemeError &&
      err.code === 'theme-coverage' &&
      err.message.includes('abstract_brutalist_ui'),
  );
});

test('defaultTheme must be a catalogue-visible theme', () => {
  const file = completeThemeFile(realManifest);
  file.defaultTheme = 'abstract_brutalist_ui';
  assert.throws(
    () => validateThemeFile(file, realManifest),
    (err) => err instanceof ThemeError && err.code === 'theme-default',
  );
});

test('theme file shape rejects missing and extra top-level keys', () => {
  assert.throws(
    () => validateThemeShape({ defaultTheme: 'demo_ui' }),
    (err) => err instanceof ThemeError && err.code === 'theme-schema' && /themes/.test(err.message),
  );
  assert.throws(
    () => validateThemeShape({ defaultTheme: 'demo_ui', themes: { demo_ui: tokens() }, extra: 1 }),
    (err) => err instanceof ThemeError && err.code === 'theme-schema' && /extra/.test(err.message),
  );
  assert.throws(
    () => validateThemeShape({ defaultTheme: '', themes: { demo_ui: tokens() } }),
    (err) => err instanceof ThemeError && err.code === 'theme-default',
  );
  assert.throws(
    () => validateThemeShape({ defaultTheme: 'demo_ui', themes: {} }),
    (err) => err instanceof ThemeError && err.code === 'theme-schema',
  );
});

test('loadThemes round-trips a themes.json file', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'kd-themes-'));
  try {
    const file = completeThemeFile(realManifest);
    await writeFile(join(dir, 'themes.json'), JSON.stringify(file), 'utf8');
    assert.deepEqual(await loadThemes(dir), file);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('loadThemes names unreadable and invalid files', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'kd-themes-'));
  try {
    await assert.rejects(
      loadThemes(dir),
      (err) => err instanceof ThemeError && err.code === 'theme-load' && /themes\.json/.test(err.message),
    );
    await writeFile(join(dir, 'themes.json'), '{ not json', 'utf8');
    await assert.rejects(
      loadThemes(dir),
      (err) => err instanceof ThemeError && err.code === 'theme-load' && /not valid JSON/.test(err.message),
    );
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

function fakeEntry(folder, order, overrides = {}) {
  return {
    folder,
    title: folder.replace(/_ui$/, ''),
    order,
    status: 'live',
    pages: [{ path: 'index.html' }],
    ...overrides,
  };
}

test('theme entries are manifest ordered and predicate exact', () => {
  const file = completeThemeFile(realManifest);
  const entries = themeEntries(realManifest, file);
  assert.equal(entries.length, liveThemeFolders(realManifest).length);
  assert.ok(!entries.some((entry) => entry.key === 'abstract_brutalist_ui'));
  const expectedKeys = [...realManifest.mockups]
    .filter((entry) => entry.status !== 'seed' && entry.pages.length > 0)
    .sort((a, b) => a.order - b.order)
    .map((entry) => entry.folder);
  assert.deepEqual(entries.map((entry) => entry.key), expectedKeys);
  assert.equal(entries[0].title, realManifest.mockups.find((entry) => entry.folder === expectedKeys[0]).title);
  assert.deepEqual(entries[0].tokens, file.themes[expectedKeys[0]]);
});

test('theme entries re-order a reversed fake manifest without mutating it', () => {
  const manifest = {
    schemaVersion: 1,
    mockups: [fakeEntry('b_ui', 2), fakeEntry('a_ui', 1)],
  };
  const before = structuredClone(manifest);
  const entries = themeEntries(manifest, {
    defaultTheme: 'a_ui',
    themes: { a_ui: tokens(), b_ui: tokens() },
  });
  assert.deepEqual(entries.map((entry) => entry.key), ['a_ui', 'b_ui']);
  assert.deepEqual(manifest, before);
});

test('theme entries tie-break equal orders bytewise by folder', () => {
  const manifest = { mockups: [fakeEntry('z_ui', 1), fakeEntry('a_ui', 1)] };
  const entries = themeEntries(manifest, {
    defaultTheme: 'a_ui',
    themes: { a_ui: tokens(), z_ui: tokens() },
  });
  assert.deepEqual(entries.map((entry) => entry.key), ['a_ui', 'z_ui']);
});

test('theme entries throw on a missing theme with the key in the message', () => {
  const file = completeThemeFile(realManifest);
  const key = Object.keys(file.themes)[0];
  delete file.themes[key];
  assert.throws(
    () => themeEntries(realManifest, file),
    (err) => err instanceof ThemeError && err.code === 'theme-missing' && err.message.includes(key),
  );
});

function cssBlocks(css) {
  const blocks = [];
  let current = null;
  for (const line of css.split('\n')) {
    if (/^:root(?:\[data-theme="[^"]+"\])? \{$/.test(line)) {
      current = { header: line, lines: [] };
      blocks.push(current);
    } else if (line === '}') {
      current = null;
    } else if (current) {
      current.lines.push(line);
    }
  }
  return blocks;
}

test('theme css structure: :root fallback then one block per theme', () => {
  const file = completeThemeFile(realManifest);
  const css = renderThemeCss(realManifest, file);
  const blocks = cssBlocks(css);
  assert.equal(blocks.length, 1 + Object.keys(file.themes).length);
  assert.equal(blocks[0].header, ':root {');
  assert.equal(blocks[1].header, `:root[data-theme="${file.defaultTheme}"] {`);
  for (const block of blocks) {
    assert.equal(block.lines.filter((line) => line.startsWith('  --kd-')).length, 10, block.header);
    assert.equal(block.lines.filter((line) => line.startsWith('  color-scheme: ')).length, 1, block.header);
  }
  assert.match(css, /--kd-text-muted:/);
  assert.match(css, /--kd-accent-alt:/);
});

test('theme css canonicalises hex and derives color-scheme', () => {
  const file = completeThemeFile(realManifest);
  const [first, second] = Object.keys(file.themes);
  file.defaultTheme = first;
  file.themes[first] = tokens({ background: '#000000', accent: '#FF5C00' });
  file.themes[second] = tokens({ background: '#ffffff' });
  const css = renderThemeCss(realManifest, file);
  assert.match(css, /--kd-accent: #ff5c00;/);
  assert.match(css, /--kd-background: #000000;/);
  const blocks = cssBlocks(css);
  assert.ok(blocks[0].lines.includes('  color-scheme: dark;'));
  const secondBlock = blocks.find((block) => block.header === `:root[data-theme="${second}"] {`);
  assert.ok(secondBlock.lines.includes('  color-scheme: light;'));
  assert.equal(colorSchemeFor('#000000'), 'dark');
  assert.equal(colorSchemeFor('#ffffff'), 'light');
  assert.equal(canonicalTokenValue('textMuted', '  #AbCdEf '), '#abcdef');
  assert.equal(canonicalTokenValue('radius', ' 8px '), '8px');
  assert.equal(renderDeclarations(tokens()).split('\n').length, 10);
});

test('theme css validates before interpolating', () => {
  const badDefault = completeThemeFile(realManifest);
  badDefault.defaultTheme = 'nope_ui';
  assert.throws(
    () => renderThemeCss(realManifest, badDefault),
    (err) => err instanceof ThemeError && err.code === 'theme-default',
  );

  for (const key of ['bad"key_ui', 'bad key_ui']) {
    const manifest = { mockups: [fakeEntry(key, 1)] };
    assert.throws(
      () => renderThemeCss(manifest, { defaultTheme: key, themes: { [key]: tokens() } }),
      (err) => err instanceof ThemeError && err.code === 'theme-key',
      key,
    );
  }

  const file = completeThemeFile(realManifest);
  file.themes[file.defaultTheme] = tokens({ fontSans: 'Inter;} body{display:none}, sans-serif' });
  assert.throws(
    () => renderThemeCss(realManifest, file),
    (err) => err instanceof ThemeError && err.code === 'theme-banned-character',
  );
});

test('determinism: repeat and shuffled key order render byte-identically', () => {
  const file = completeThemeFile(realManifest);
  const baseline = renderThemeCss(realManifest, file);
  assert.equal(renderThemeCss(realManifest, file), baseline);

  for (const key of Object.keys(file.themes)) {
    const shuffled = {
      ...file,
      themes: {
        ...file.themes,
        [key]: Object.fromEntries(Object.entries(file.themes[key]).reverse()),
      },
    };
    assert.equal(renderThemeCss(realManifest, shuffled), baseline, key);
  }

  assert.ok(!baseline.includes('\r'));
  assert.ok(baseline.endsWith('\n'));
  assert.ok(!baseline.endsWith('\n\n'));

  let last = -1;
  for (const entry of themeEntries(realManifest, file)) {
    const header = `:root[data-theme="${entry.key}"] {`;
    const index = baseline.indexOf(header);
    assert.ok(index > last, header);
    last = index;
  }
});

test('determinism: LF, CRLF and BOM+CRLF themes.json load and render identically', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'kd-themes-'));
  try {
    const file = completeThemeFile(realManifest);
    const lf = JSON.stringify(file, null, 2);
    const renderers = {
      lf,
      crlf: lf.replace(/\n/g, '\r\n'),
      'bom-crlf': `\uFEFF${lf.replace(/\n/g, '\r\n')}`,
    };
    const loaded = {};
    for (const [label, text] of Object.entries(renderers)) {
      await writeFile(join(dir, 'themes.json'), text, 'utf8');
      loaded[label] = await loadThemes(dir);
      assert.deepEqual(loaded[label], loaded.lf, label);
    }
    const baseline = renderThemeCss(realManifest, loaded.lf);
    assert.equal(renderThemeCss(realManifest, loaded.crlf), baseline);
    assert.equal(renderThemeCss(realManifest, loaded['bom-crlf']), baseline);

    // Only the file-leading BOM is normalised: an interior U+FEFF still fails.
    const interior = completeThemeFile(realManifest);
    interior.themes[Object.keys(interior.themes)[0]] = tokens({
      background: '#ff\uFEFFff',
    });
    await writeFile(join(dir, 'themes.json'), JSON.stringify(interior), 'utf8');
    const fromInterior = await loadThemes(dir);
    assert.throws(
      () => validateTheme(Object.keys(interior.themes)[0], fromInterior.themes[Object.keys(interior.themes)[0]]),
      (err) => err instanceof ThemeError && err.code === 'theme-invalid-hex',
    );
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('effect contract: partial effects validate and resolve to the complete neutral shape', () => {
  const base = tokens();
  assert.equal(validateTheme('demo_ui', { ...base, effects: {} }), true);

  const resolved = resolveEffects('demo_ui', { crt: { scanlines: 0.5 } });
  assert.deepEqual(resolved, {
    box: { style: 'soft', corner: 'sharp' },
    crt: { scanlines: 0.5, glow: 0, bloom: 0, curvature: 0 },
    grain: { noise: 0, vignette: 0 },
    motion: { kind: 'pulse', intensity: 0 },
  });
  assert.equal(EFFECT_PATHS.length, 10);

  const missing = tokens();
  delete missing.radius;
  assert.throws(
    () => validateTheme('demo_ui', { ...missing, effects: {} }),
    (err) => err instanceof ThemeError && err.code === 'theme-token-set' && /radius/.test(err.message),
  );
});
/** Assert one effect failure: named error with the exact path and a structural reason. */
function assertEffectFailure(effects, expectedPath) {
  assert.throws(
    () => validateEffects('demo_ui', effects),
    (err) => {
      assert.ok(err instanceof ThemeError, String(err));
      assert.equal(err.code, 'theme-invalid-effect', err.message);
      assert.equal(err.path, expectedPath, err.message);
      assert.ok(typeof err.reason === 'string' && err.reason.length > 0, err.message);
      assert.match(err.message, /demo_ui/);
      assert.ok(err.message.includes(expectedPath), err.message);
      assert.ok(err.message.includes(err.reason), err.message);
      return true;
    },
  );
}

test('effect grammar: every enum value and canonical strength is accepted', () => {
  for (const path of EFFECT_PATHS) {
    const [family, field] = path.split('.');
    const spec = EFFECT_SPEC[family][field];
    const values = spec.kind === 'enum' ? spec.values : [0, 1, 0.5, 0.01, 0.99];
    for (const value of values) {
      assert.equal(
        validateTheme('demo_ui', { ...tokens(), effects: { [family]: { [field]: value } } }),
        true,
        `${path}=${JSON.stringify(value)}`,
      );
    }
  }
});

const INVALID_EFFECT_VALUES = [-1, 1.01, 2, NaN, Infinity, -Infinity, '0.5', true, null, [0.5], {}, 0.555, 0.30000000000000004, -0, 1e-7];

test('effect grammar: every invalid type, range, precision and -0 is rejected per path', () => {
  for (const path of EFFECT_PATHS) {
    const [family, field] = path.split('.');
    for (const raw of INVALID_EFFECT_VALUES) {
      assertEffectFailure({ [family]: { [field]: raw } }, `effects.${path}`);
    }
    if (EFFECT_SPEC[family][field].kind === 'enum') {
      assertEffectFailure({ [family]: { [field]: 'not-a-value' } }, `effects.${path}`);
      const wrongCase = EFFECT_SPEC[family][field].values[0].toUpperCase();
      assertEffectFailure({ [family]: { [field]: wrongCase } }, `effects.${path}`);
    }
  }
});

test('effect grammar: injection canaries are rejected on every field', () => {
  const canaries = ['</style>', ';', '}', 'url(', '"', "'", '\\'];
  for (const path of EFFECT_PATHS) {
    const [family, field] = path.split('.');
    for (const canary of canaries) assertEffectFailure({ [family]: { [field]: canary } }, `effects.${path}`);
  }
});

test('effect grammar: shape, unknown names and prototype keys fail by name', () => {
  for (const bad of [null, [], 'x', 1, true, undefined]) assertEffectFailure(bad, 'effects');
  assertEffectFailure({ shadow: {} }, 'effects.shadow');
  assertEffectFailure({ zeta: {}, alpha: {} }, 'effects.alpha');
  assertEffectFailure({ crt: [] }, 'effects.crt');
  assertEffectFailure({ crt: { fringe: 0.5, aura: 0.5 } }, 'effects.crt.aura');
  for (const key of ['__proto__', 'constructor', 'prototype']) {
    assertEffectFailure(JSON.parse(`{"${key}": {}}`), `effects.${key}`);
    assertEffectFailure(JSON.parse(`{"crt": {"${key}": 0.5}}`), `effects.crt.${key}`);
  }
});

test('effect grammar: the first error is identical under shuffled key order', () => {
  const firstMessage = (effects) => {
    try {
      validateEffects('demo_ui', effects);
      return null;
    } catch (err) {
      return err.message;
    }
  };
  const familyForward = { zeta: {}, alpha: {} };
  const familyReversed = { alpha: {}, zeta: {} };
  assert.equal(firstMessage(familyForward), firstMessage(familyReversed));
  assert.match(firstMessage(familyForward), /effects\.alpha/);

  const fieldForward = { crt: { zeta: 1, aura: 2 } };
  const fieldReversed = { crt: { aura: 2, zeta: 1 } };
  assert.equal(firstMessage(fieldForward), firstMessage(fieldReversed));
  assert.match(firstMessage(fieldForward), /effects\.crt\.aura/);
});
test('effect vocabulary: EFFECT_PATHS is the literal flatten of EFFECT_SPEC', () => {
  const expected = [
    'box.style',
    'box.corner',
    'crt.scanlines',
    'crt.glow',
    'crt.bloom',
    'crt.curvature',
    'grain.noise',
    'grain.vignette',
    'motion.kind',
    'motion.intensity',
  ];
  assert.deepEqual([...EFFECT_PATHS], expected);
  const derived = Object.entries(EFFECT_SPEC).flatMap(([family, fields]) =>
    Object.keys(fields).map((field) => `${family}.${field}`),
  );
  assert.deepEqual([...EFFECT_PATHS], derived);
  assert.equal(new Set(EFFECT_PATHS).size, EFFECT_PATHS.length);
});

test('effect vocabulary: base and flag variables are unique --kdfx- names', () => {
  const all = [];
  for (const path of EFFECT_PATHS) {
    assert.ok(EFFECT_VARS[path].startsWith('--kdfx-'), path);
    assert.ok(!EFFECT_VARS[path].startsWith('--kd-'), path);
    assert.ok(!Object.values(CSS_VARS).includes(EFFECT_VARS[path]), path);
    all.push(EFFECT_VARS[path]);
  }
  for (const path of EFFECT_PATHS) {
    const [family, field] = path.split('.');
    const spec = EFFECT_SPEC[family][field];
    if (spec.kind === 'enum') {
      assert.deepEqual(Object.keys(EFFECT_FLAG_VARS[path]), spec.values);
      for (const value of spec.values) {
        const name = EFFECT_FLAG_VARS[path][value];
        assert.ok(name.startsWith('--kdfx-'));
        assert.equal(name, `${EFFECT_VARS[path]}-${value}`);
        all.push(name);
      }
    } else {
      assert.equal(EFFECT_FLAG_VARS[path], undefined, path);
    }
  }
  assert.equal(new Set(all).size, all.length);
});

test('effect vocabulary: caps cover exactly the strength paths with the roadmap values', () => {
  const strengthPaths = EFFECT_PATHS.filter((path) => {
    const [family, field] = path.split('.');
    return EFFECT_SPEC[family][field].kind === 'strength';
  });
  assert.deepEqual(Object.keys(EFFECT_CAPS), strengthPaths);
  for (const path of EFFECT_PATHS) {
    const [family, field] = path.split('.');
    if (EFFECT_SPEC[family][field].kind === 'enum') assert.equal(EFFECT_CAPS[path], undefined, path);
  }
  assert.deepEqual(EFFECT_CAPS['crt.scanlines'], { alpha: 0.15 });
  assert.deepEqual(EFFECT_CAPS['crt.glow'], { blurPx: 10 });
  assert.deepEqual(EFFECT_CAPS['crt.bloom'], { alpha: 0.1 });
  assert.deepEqual(EFFECT_CAPS['crt.curvature'], { radiusPx: 32, shadeAlpha: 0.1, highlightAlpha: 0.04 });
  assert.deepEqual(EFFECT_CAPS['grain.noise'], { alpha: 0.08 });
  assert.deepEqual(EFFECT_CAPS['grain.vignette'], { alpha: 0.25 });
  assert.deepEqual(EFFECT_CAPS['motion.intensity'], { opacitySwing: 0.05, maxHz: 0.5 });
  for (const cap of Object.values(EFFECT_CAPS)) {
    assert.ok(Object.isFrozen(cap));
    for (const value of Object.values(cap)) assert.ok(Number.isFinite(value) && value > 0);
  }
});

test('effect vocabulary: every table is deeply frozen', () => {
  const assertDeepFrozen = (value, label) => {
    if (value === null || typeof value !== 'object') return;
    assert.ok(Object.isFrozen(value), label);
    for (const [key, child] of Object.entries(value)) assertDeepFrozen(child, `${label}.${key}`);
  };
  const tables = { EFFECT_SPEC, EFFECT_PATHS, EFFECT_DEFAULTS, EFFECT_CAPS, EFFECT_VARS, EFFECT_FLAG_VARS };
  for (const [label, table] of Object.entries(tables)) assertDeepFrozen(table, label);
});

test('effect pause contract is reserved as data', () => {
  assert.equal(REDUCE_EFFECTS_ATTRIBUTE, 'data-reduce-effects');
  assert.equal(REDUCE_EFFECTS_SELECTOR, ':root[data-reduce-effects="true"]');
  assert.ok(REDUCE_EFFECTS_SELECTOR.startsWith(':root['));
  assert.ok(REDUCE_EFFECTS_SELECTOR.includes(REDUCE_EFFECTS_ATTRIBUTE));
});

test('effect defaults are the complete neutral D-01 shape', () => {
  assert.deepEqual(EFFECT_DEFAULTS, {
    box: { style: 'soft', corner: 'sharp' },
    crt: { scanlines: 0, glow: 0, bloom: 0, curvature: 0 },
    grain: { noise: 0, vignette: 0 },
    motion: { kind: 'pulse', intensity: 0 },
  });
});

test('effect resolution is complete, ordered, fresh and never mutates input', () => {
  const flattened = (resolved) =>
    Object.entries(resolved).flatMap(([family, fields]) => Object.keys(fields).map((field) => `${family}.${field}`));
  const authored = { motion: { kind: 'roll' }, crt: { scanlines: 0.5 } };
  const authoredBefore = structuredClone(authored);
  const resolved = resolveEffects('demo_ui', authored);
  assert.deepEqual(authored, authoredBefore, 'input untouched');
  assert.deepEqual(flattened(resolved), [...EFFECT_PATHS], 'resolved key order is schema order');
  for (const path of EFFECT_PATHS) {
    const [family, field] = path.split('.');
    const has = Object.prototype.hasOwnProperty.call(authored[family] ?? {}, field);
    assert.equal(resolved[family][field], has ? authored[family][field] : EFFECT_DEFAULTS[family][field], path);
  }
  assert.deepEqual(resolveEffects('demo_ui', authored), resolved, 'double resolve');
  assert.deepEqual(
    resolveEffects('demo_ui', { crt: { bloom: 0.1, scanlines: 0.5 } }),
    resolveEffects('demo_ui', { crt: { scanlines: 0.5, bloom: 0.1 } }),
    'reversed field order',
  );
  assert.deepEqual(resolveEffects('demo_ui', { crt: { scanlines: 0.5 }, motion: { kind: 'roll' } }), resolved);
  resolved.crt.scanlines = 1;
  resolved.box.style = 'bevel';
  assert.equal(EFFECT_DEFAULTS.crt.scanlines, 0);
  assert.equal(EFFECT_DEFAULTS.box.style, 'soft');
  const neutral = resolveEffects('demo_ui', undefined);
  neutral.grain.noise = 1;
  assert.equal(EFFECT_DEFAULTS.grain.noise, 0);
});

test('effect neutrality: defaults are neutral, any deviation is not', () => {
  const cases = [
    [{}, true],
    [EFFECT_DEFAULTS, true],
    [{ crt: { scanlines: 0, glow: 0 }, grain: { noise: 0 } }, true],
    [{ crt: { scanlines: 0.01 } }, false],
    [{ box: { style: 'hard' } }, false],
    [{ motion: { kind: 'flicker' } }, false],
    [{ motion: { intensity: 0.01 } }, false],
  ];
  for (const [effects, expected] of cases) {
    assert.equal(isNeutralEffects('demo_ui', effects), expected, JSON.stringify(effects));
  }
  assert.equal(isNeutralEffects('demo_ui', undefined), true);
});

test('determinism: effects survive LF, CRLF and BOM+CRLF themes.json', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'kd-themes-'));
  try {
    const file = completeThemeFile(realManifest);
    const key = Object.keys(file.themes)[0];
    file.themes[key] = { ...file.themes[key], effects: { crt: { scanlines: 0.5 }, box: { style: 'bevel' } } };
    const lf = JSON.stringify(file, null, 2);
    const texts = { lf, crlf: lf.replace(/\n/g, '\r\n'), 'bom-crlf': `\uFEFF${lf.replace(/\n/g, '\r\n')}` };
    let baseline;
    for (const [label, text] of Object.entries(texts)) {
      await writeFile(join(dir, 'themes.json'), text, 'utf8');
      const loaded = await loadThemes(dir);
      baseline = baseline ?? loaded;
      assert.deepEqual(loaded, baseline, label);
      assert.deepEqual(
        resolveEffects(key, loaded.themes[key].effects),
        resolveEffects(key, baseline.themes[key].effects),
        label,
      );
    }
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('effect vocabulary: generated exhaustive table covers every EFFECT_PATH', () => {
  const samples = Object.fromEntries(
    EFFECT_PATHS.map((path) => {
      const [family, field] = path.split('.');
      const spec = EFFECT_SPEC[family][field];
      return [
        path,
        spec.kind === 'enum'
          ? { valid: spec.values[spec.values.length - 1], invalid: 'not-a-value' }
          : { valid: 0.5, invalid: 1.5 },
      ];
    }),
  );
  assert.deepEqual(Object.keys(samples), [...EFFECT_PATHS], 'a new field without a fixture row fails here');
  for (const path of EFFECT_PATHS) {
    const [family, field] = path.split('.');
    assert.equal(validateEffects('demo_ui', { [family]: { [field]: samples[path].valid } }), true, path);
    assertEffectFailure({ [family]: { [field]: samples[path].invalid } }, `effects.${path}`);
  }
});

/** Theme file with every live theme valid; `themed` overrides one theme's effects entry. */
function effectThemeFile(themed = {}) {
  const file = completeThemeFile(realManifest);
  for (const [key, effects] of Object.entries(themed)) {
    file.themes[key] = { ...file.themes[key], effects };
  }
  return file;
}

test('effect css: neutral file emits nothing, one themed theme completes every block', () => {
  const neutral = renderThemeCss(realManifest, effectThemeFile());
  assert.equal(neutral.match(/ --kdfx-/g), null, 'all-neutral emits no effect declaration');

  const file = effectThemeFile();
  const themedKey = Object.keys(file.themes)[3];
  file.defaultTheme = themedKey;
  file.themes[themedKey] = { ...file.themes[themedKey], effects: { crt: { scanlines: 0.6 } } };
  const css = renderThemeCss(realManifest, file);
  const blocks = cssBlocks(css);
  assert.equal(blocks.length, 1 + Object.keys(file.themes).length);
  for (const block of blocks) {
    assert.equal(block.lines.filter((line) => line.startsWith('  --kd-')).length, 10, block.header);
    assert.ok(
      block.lines.some((line) => line.startsWith('  --kdfx-crt-scanlines:')),
      `complete set in ${block.header}`,
    );
  }
  assert.ok(blocks[0].lines.includes('  --kdfx-crt-scanlines: 0.6;'), ':root carries the default theme');
  const themedBlock = blocks.find((block) => block.header === `:root[data-theme="${themedKey}"] {`);
  assert.ok(themedBlock.lines.includes('  --kdfx-crt-scanlines: 0.6;'));
  assert.ok(
    themedBlock.lines.includes('  --kdfx-scanline-color: rgba(11,11,15,0.09);'),
    'alpha is round2(s * EFFECT_CAPS alpha), from the theme background',
  );
  const neutralBlock = blocks.find(
    (block) => block.header !== ':root {' && block.header !== `:root[data-theme="${themedKey}"] {`,
  );
  assert.ok(neutralBlock.lines.includes('  --kdfx-crt-scanlines: 0;'), 'a neutral theme keeps its default');
  assert.ok(neutralBlock.lines.includes('  --kdfx-scanline-color: rgba(11,11,15,0);'));
  assert.ok(EFFECTS_CSS.includes('var(--kdfx-scanline-color)'));
  assert.ok(!EFFECTS_CSS.includes('--kd-'), 'EFFECTS_CSS never references the kit tokens');
});

/** One declaration value from a rendered effect block. */
function effectDeclaration(css, name) {
  const line = css.split('\n').find((entry) => entry.startsWith(`  ${name}: `));
  assert.ok(line, name);
  return line.slice(`  ${name}: `.length, -1);
}

/** The alpha component of a rendered rgba() paint string. */
function paintAlpha(value) {
  const match = /^rgba\(\d+,\d+,\d+,([0-9.]+)\)$/.exec(value);
  assert.ok(match, value);
  return Number(match[1]);
}

test('effect css: at full strength every magnitude equals its exported cap', () => {
  const full = {
    crt: { scanlines: 1, glow: 1, bloom: 1, curvature: 1 },
    grain: { noise: 1, vignette: 1 },
    motion: { intensity: 1 },
  };
  const css = renderEffectDeclarations('demo_ui', full, tokens());
  assert.equal(paintAlpha(effectDeclaration(css, '--kdfx-scanline-color')), EFFECT_CAPS['crt.scanlines'].alpha);
  assert.equal(effectDeclaration(css, '--kdfx-glow-blur'), `${EFFECT_CAPS['crt.glow'].blurPx}px`);
  assert.equal(paintAlpha(effectDeclaration(css, '--kdfx-bloom-color')), EFFECT_CAPS['crt.bloom'].alpha);
  assert.equal(paintAlpha(effectDeclaration(css, '--kdfx-grain-color')), EFFECT_CAPS['grain.noise'].alpha);
  assert.equal(paintAlpha(effectDeclaration(css, '--kdfx-vignette-color')), EFFECT_CAPS['grain.vignette'].alpha);
  assert.equal(Number(effectDeclaration(css, '--kdfx-motion-swing')), EFFECT_CAPS['motion.intensity'].opacitySwing);
  assert.equal(effectDeclaration(css, '--kdfx-motion-duration'), '2s');
  const curveCap = EFFECT_CAPS['crt.curvature'];
  assert.equal(effectDeclaration(css, '--kdfx-curvature-radius'), `${curveCap.radiusPx}px`);
  assert.equal(paintAlpha(effectDeclaration(css, '--kdfx-curvature-shade')), curveCap.shadeAlpha);
  assert.equal(paintAlpha(effectDeclaration(css, '--kdfx-curvature-highlight')), curveCap.highlightAlpha);
});

test('effect css: zero strengths are honest - zero-alpha paints and inert motion', () => {
  const css = renderEffectDeclarations('demo_ui', {}, tokens());
  for (const name of [
    '--kdfx-scanline-color',
    '--kdfx-glow-color',
    '--kdfx-bloom-color',
    '--kdfx-grain-color',
    '--kdfx-vignette-color',
    '--kdfx-curvature-shade',
    '--kdfx-curvature-highlight',
  ]) {
    assert.equal(paintAlpha(effectDeclaration(css, name)), 0, name);
  }
  assert.equal(effectDeclaration(css, '--kdfx-glow-blur'), '0px');
  assert.equal(effectDeclaration(css, '--kdfx-curvature-radius'), '0px');
  assert.equal(effectDeclaration(css, '--kdfx-motion-swing'), '0');
  assert.equal(effectDeclaration(css, '--kdfx-motion-duration'), '0s');
  assert.equal(effectDeclaration(css, '--kdfx-motion-name'), 'none');
});

test('curvaturePaint: one derivation of radius, darkened shade and white highlight', () => {
  const base = tokens({ background: '#040507' });
  const cap = EFFECT_CAPS['crt.curvature'];
  const half = curvaturePaint(base, 0.5);
  assert.equal(half.radiusPx, round2(0.5 * cap.radiusPx));
  const background = hexToRgb(base.background);
  for (const channel of ['r', 'g', 'b']) {
    assert.equal(half.shade[channel], Math.round(background[channel] * (1 - CURVATURE_DARKEN)), channel);
  }
  assert.equal(half.shade.a, round2(0.5 * cap.shadeAlpha));
  assert.deepEqual(half.highlight, { r: 255, g: 255, b: 255, a: round2(0.5 * cap.highlightAlpha) });
  const none = curvaturePaint(base, 0);
  assert.equal(none.radiusPx, 0);
  assert.equal(none.shade.a, 0);
  assert.equal(none.highlight.a, 0);
});

/** A theme file whose one theme carries a multi-family effects entry. */
function mixedEffectThemeFile() {
  const file = effectThemeFile();
  const key = Object.keys(file.themes)[5];
  file.defaultTheme = key;
  file.themes[key] = {
    ...file.themes[key],
    effects: { crt: { scanlines: 0.5, glow: 0.25 }, box: { style: 'bevel' }, motion: { kind: 'roll', intensity: 0.5 } },
  };
  return { file, key };
}

test('effect css completeness: every block carries the identical complete set', () => {
  const { file, key } = mixedEffectThemeFile();
  const blocks = cssBlocks(renderThemeCss(realManifest, file));
  const counts = blocks.map((block) => block.lines.filter((line) => line.startsWith('  --kdfx-')).length);
  assert.equal(new Set(counts).size, 1, 'identical declaration count in every block');
  assert.ok(counts[0] >= 9);
  const rootBlock = blocks[0];
  const defaultBlock = blocks.find((block) => block.header === `:root[data-theme="${key}"] {`);
  assert.deepEqual(rootBlock.lines, defaultBlock.lines, ':root equals the default theme');
  const neutralKey = Object.keys(file.themes).find((entry) => entry !== key);
  const neutralBlock = blocks.find((block) => block.header === `:root[data-theme="${neutralKey}"] {`);
  for (const path of EFFECT_PATHS) {
    const [family, field] = path.split('.');
    assert.ok(
      neutralBlock.lines.includes(`  ${EFFECT_VARS[path]}: ${EFFECT_DEFAULTS[family][field]};`),
      `neutral ${path}`,
    );
  }
});

test('effect css structure: :root headers, ten --kd- lines and separate --kdfx- lines per block', () => {
  const { file } = mixedEffectThemeFile();
  const css = renderThemeCss(realManifest, file);
  assert.equal((css.match(/:root\[data-theme="/g) || []).length, Object.keys(file.themes).length);
  for (const block of cssBlocks(css)) {
    assert.equal(block.lines.filter((line) => line.startsWith('  --kd-')).length, 10, block.header);
    assert.ok(block.lines.filter((line) => line.startsWith('  --kdfx-')).length >= 9, block.header);
  }
  assert.equal(renderDeclarations(tokens()).split('\n').length, 10);
});

test('effect declarations: every emitted name is a unique --kdfx- name', () => {
  const { file, key } = mixedEffectThemeFile();
  const block = cssBlocks(renderThemeCss(realManifest, file)).find(
    (entry) => entry.header === `:root[data-theme="${key}"] {`,
  );
  const names = block.lines
    .filter((line) => line.startsWith('  --kdfx-'))
    .map((line) => line.slice(2, line.indexOf(':')));
  assert.equal(new Set(names).size, names.length, 'all names unique');
  for (const name of names) {
    assert.ok(name.startsWith('--kdfx-'), name);
    assert.ok(!Object.values(CSS_VARS).includes(name), name);
  }
  const flagCount = EFFECT_PATHS.reduce(
    (count, path) => count + (EFFECT_FLAG_VARS[path] ? Object.keys(EFFECT_FLAG_VARS[path]).length : 0),
    0,
  );
  assert.equal(
    names.length,
    EFFECT_PATHS.length + flagCount + 6 + 12,
    'base + flags + rebaked + paint/motion (9 existing + 3 curvature lines)',
  );
});

test('effect css motion: name maps through the frozen table and duration is the clamped formula', () => {
  for (const kind of ['flicker', 'roll', 'pulse']) {
    for (const intensity of [0, 0.1, 0.5, 1]) {
      const css = renderEffectDeclarations('demo_ui', { motion: { kind, intensity } }, tokens());
      const expectedName = intensity === 0 ? 'none' : EFFECT_MOTION_NAMES[kind];
      assert.equal(effectDeclaration(css, '--kdfx-motion-name'), expectedName, `${kind} ${intensity}`);
      const expectedDuration =
        intensity === 0
          ? '0s'
          : `${round2(Math.max(1 / EFFECT_CAPS['motion.intensity'].maxHz, 1 / (intensity * EFFECT_CAPS['motion.intensity'].maxHz)))}s`;
      assert.equal(effectDeclaration(css, '--kdfx-motion-duration'), expectedDuration, `${kind} ${intensity}`);
    }
  }
  assert.deepEqual(Object.values(EFFECT_MOTION_NAMES), ['kdfx-flicker', 'kdfx-roll', 'kdfx-pulse']);
});

test('effect css determinism: double render and reversed effect key order are byte-identical', () => {
  const { file } = mixedEffectThemeFile();
  const baseline = renderThemeCss(realManifest, file);
  assert.equal(renderThemeCss(realManifest, file), baseline);
  const reversed = {
    ...file,
    themes: Object.fromEntries(
      Object.entries(file.themes).map(([key, entry]) => {
        if (!entry.effects) return [key, entry];
        const effects = Object.fromEntries(
          Object.entries(entry.effects)
            .reverse()
            .map(([family, fields]) => [family, Object.fromEntries(Object.entries(fields).reverse())]),
        );
        return [key, { ...entry, effects }];
      }),
    ),
  };
  assert.equal(renderThemeCss(realManifest, reversed), baseline);
  assert.ok(!baseline.includes('\r'));
  assert.ok(baseline.endsWith('\n'));
  assert.ok(!baseline.endsWith('\n\n'));
});

/**
 * Split a stylesheet into top-level rules ({ selector, body }) by brace depth.
 * Nested blocks (media guards, keyframe steps) stay inside their parent body.
 */
function cssRules(css) {
  const rules = [];
  let depth = 0;
  let selector = '';
  let body = '';
  let inRule = false;
  for (const char of css) {
    if (!inRule) {
      if (char === '{') {
        inRule = true;
        body = '';
      } else {
        selector += char;
      }
    } else if (char === '{') {
      depth += 1;
      body += char;
    } else if (char === '}') {
      if (depth === 0) {
        rules.push({ selector: selector.trim(), body });
        selector = '';
        inRule = false;
      } else {
        depth -= 1;
        body += char;
      }
    } else {
      body += char;
    }
  }
  return rules;
}

test('effect css purity: variables only, no literals, no assets, no containing-block makers', () => {
  for (const match of EFFECTS_CSS.matchAll(/var\((--[a-z0-9-]+)/g)) assert.ok(match[1].startsWith('--kdfx-'), match[1]);
  assert.equal((EFFECTS_CSS.match(/(^|[{;\s])--[a-z0-9-]+\s*:/g) || []).length, 0, 'no custom property declaration');
  assert.ok(!/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i.test(EFFECTS_CSS), 'no colour literal');
  const namedColours = ['black', 'white', 'red', 'green', 'blue', 'gray', 'grey', 'orange', 'yellow', 'purple', 'pink', 'teal', 'navy', 'lime', 'magenta', 'cyan', 'maroon', 'olive', 'silver', 'aqua', 'fuchsia'];
  for (const colour of namedColours) assert.ok(!new RegExp(`\\b${colour}\\b`, 'i').test(EFFECTS_CSS), colour);
  assert.ok(!/url\(|@import|@font-face|image-set\(|element\(|paint\(/.test(EFFECTS_CSS), 'no asset');
  assert.ok(!/\b(filter|backdrop-filter|transform|will-change)\s*:/.test(EFFECTS_CSS), 'no containing-block maker');
  assert.ok(!/mix-blend-mode|background-blend-mode/.test(EFFECTS_CSS), 'no blend mode');
  for (const rule of cssRules(EFFECTS_CSS)) assert.ok(!rule.selector.includes('*'), rule.selector);
  assert.ok(!EFFECTS_CSS.includes(':root[data-theme'), 'no theme selector');
});

test('effect css purity: the four overlay rules carry the shared declarations', () => {
  const rules = cssRules(EFFECTS_CSS);
  const overlays = [
    ['html::before', 'inset: 0;', []],
    ['body::before', 'inset: 0;', []],
    ['body::after', 'inset: 0;', []],
    ['html::after', 'inset: -24px;', [
      'border-radius: 3% / 4%;',
      'background-image: radial-gradient(ellipse at center, transparent calc(100% - var(--kdfx-curvature-radius)), var(--kdfx-curvature-shade) 100%);',
      'box-shadow: inset 2px 2px var(--kdfx-curvature-radius) var(--kdfx-curvature-highlight);',
    ]],
  ];
  for (const [selector, inset, extra] of overlays) {
    const matching = rules.filter((rule) => rule.selector === selector);
    assert.equal(matching.length, 1, selector);
    for (const pin of ['content: "";', 'position: fixed;', inset, 'z-index: 1;', 'pointer-events: none;', ...extra]) {
      assert.ok(matching[0].body.includes(pin), `${selector} ${pin}`);
    }
  }
  for (const media of ['@media print', '@media (forced-colors: active)']) {
    const rule = rules.find((entry) => entry.selector === media);
    assert.ok(rule && rule.body.includes('html::after'), `${media} suppresses html::after`);
  }
});

test('effect css purity: exactly three shared keyframes, opacity only, no motion escape hatches', () => {
  const keyframes = cssRules(EFFECTS_CSS).filter((rule) => rule.selector.startsWith('@keyframes '));
  assert.deepEqual(
    keyframes.map((rule) => rule.selector.split(' ')[1]),
    Object.values(EFFECT_MOTION_NAMES),
  );
  for (const rule of keyframes) {
    const declarations = [...rule.body.matchAll(/([a-z-]+)\s*:/g)].map((match) => match[1]);
    assert.ok(declarations.length > 0, rule.selector);
    for (const name of declarations) assert.equal(name, 'opacity', `${rule.selector} ${name}`);
  }
  assert.ok(!EFFECTS_CSS.includes('background-position'), 'no animated background-position');
  assert.ok(!/\btransition\s*[:-]/.test(EFFECTS_CSS), 'no transition');
  assert.ok(!EFFECTS_CSS.includes('prefers-reduced-motion'), 'the recorded deviation stays deliberate');
});

test('effect css purity: the pause hook is interpolated exactly once', () => {
  assert.equal(EFFECTS_CSS.split(REDUCE_EFFECTS_SELECTOR).length - 1, 1);
  const matching = cssRules(EFFECTS_CSS).filter((rule) => rule.selector.includes(REDUCE_EFFECTS_SELECTOR));
  assert.equal(matching.length, 1);
  assert.match(matching[0].body, /animation:\s*none;/);
});

// ─── Page effect application ───────────────────────────────────────────────

const realThemes = JSON.parse(readFileSync(join(root, 'themes.json'), 'utf8'));

/** The real theme map with exactly one theme authoring every effect family. */
function themedPageThemeFile() {
  const file = completeThemeFile(realManifest);
  const themedKey = Object.keys(file.themes)[2];
  file.themes[themedKey] = {
    ...file.themes[themedKey],
    effects: {
      box: { style: 'bevel', corner: 'rounded' },
      crt: { scanlines: 0.5, glow: 0.5, bloom: 0.5 },
      grain: { noise: 0.5, vignette: 0.5 },
      motion: { kind: 'roll', intensity: 0.5 },
    },
  };
  return { file, themedKey };
}

/** The --kdfx-* names one CSS text defines and references. */
function effectVarSets(css) {
  return {
    defined: new Set([...css.matchAll(/(--kdfx-[\w-]+)\s*:/g)].map((match) => match[1])),
    referenced: new Set([...css.matchAll(/var\((--kdfx-[\w-]+)/g)].map((match) => match[1])),
  };
}

test('page theme: own key, default fallback, omitted key and undefined safety', () => {
  const file = completeThemeFile(realManifest);
  const [first] = Object.keys(file.themes);
  assert.equal(pageTheme(file, first), first);
  assert.equal(pageTheme(file, 'missing_ui'), file.defaultTheme);
  assert.equal(pageTheme(file), file.defaultTheme);
  assert.equal(pageTheme(undefined, first), undefined);
  assert.equal(pageTheme(null), undefined);
  assert.equal(pageTheme({ defaultTheme: 'x_ui' }), undefined, 'no themes member');
  assert.equal(pageTheme({ defaultTheme: 'x_ui', themes: [] }, first), undefined, 'non-object themes');
});

test('page effect slice: the real file emits for a themed key and a flat key; one themed fixture completes both selectors', () => {
  const realKeys = Object.keys(realThemes.themes);
  const realThemedKey = realKeys.find((key) => !isNeutralEffects(key, realThemes.themes[key].effects));
  const realFlatKey = realKeys.find((key) => isNeutralEffects(key, realThemes.themes[key].effects));
  assert.ok(realThemedKey, 'the real file has a themed key');
  assert.ok(realFlatKey, 'the real file has a flat key');
  const realThemedSlice = renderPageEffectCss(realThemes, realThemedKey);
  assert.ok(realThemedSlice.startsWith(`:root[data-theme="${realThemedKey}"] {\n`));
  const authored = resolveEffects(realThemedKey, realThemes.themes[realThemedKey].effects);
  for (const path of EFFECT_PATHS) {
    const [family, field] = path.split('.');
    const spec = EFFECT_SPEC[family][field];
    const value = spec.kind === 'enum' ? authored[family][field] : String(round2(authored[family][field]));
    assert.ok(realThemedSlice.includes(`${EFFECT_VARS[path]}: ${value};`), `${realThemedKey}/${path}`);
  }
  assert.ok(realThemedSlice.endsWith(EFFECT_READER_RESET_CSS));
  assert.ok(renderPageEffectCss(realThemes).startsWith(':root {\n'));
  const realFlatSlice = renderPageEffectCss(realThemes, realFlatKey);
  assert.ok(realFlatSlice.startsWith(`:root[data-theme="${realFlatKey}"] {\n`));
  for (const path of EFFECT_PATHS) {
    const [family, field] = path.split('.');
    assert.ok(
      realFlatSlice.includes(`${EFFECT_VARS[path]}: ${String(EFFECT_DEFAULTS[family][field])};`),
      `${realFlatKey}/${path}`,
    );
  }
  const { file, themedKey } = themedPageThemeFile();
  const variantsSlice = renderPageEffectCss(file, themedKey);
  const rootSlice = renderPageEffectCss(file);
  assert.ok(variantsSlice.startsWith(`:root[data-theme="${themedKey}"] {\n`));
  assert.ok(rootSlice.startsWith(':root {\n'));
  for (const slice of [variantsSlice, rootSlice]) {
    for (const path of EFFECT_PATHS) assert.ok(slice.includes(`${EFFECT_VARS[path]}:`), path);
    assert.ok(slice.endsWith(EFFECT_READER_RESET_CSS));
  }
  const neutralKey = Object.keys(file.themes).find((key) => key !== themedKey);
  const neutralSlice = renderPageEffectCss(file, neutralKey);
  assert.ok(neutralSlice.startsWith(`:root[data-theme="${neutralKey}"] {\n`), 'neutral page theme still wired');
  for (const path of EFFECT_PATHS) assert.ok(neutralSlice.includes(`${EFFECT_VARS[path]}:`), path);
});

test('page slice self-containment: every referenced --kdfx-* is defined by the slice', () => {
  const { file } = themedPageThemeFile();
  for (const key of [...Object.keys(file.themes), undefined]) {
    const slice = renderPageEffectCss(file, key);
    assert.ok(slice !== '', String(key));
    const { defined, referenced } = effectVarSets(slice);
    assert.ok(referenced.size > 0);
    assert.ok(defined.size > 0);
    for (const name of referenced) assert.ok(defined.has(name), name);
    for (const path of EFFECT_PATHS) assert.ok(defined.has(EFFECT_VARS[path]), path);
    for (const flags of Object.values(EFFECT_FLAG_VARS)) {
      for (const name of Object.values(flags)) assert.ok(defined.has(name), name);
    }
  }
});

test('page slice composition: one header, one verbatim base layer, reset last, no residue', () => {
  const { file } = themedPageThemeFile();
  for (const key of [...Object.keys(file.themes), undefined]) {
    const slice = renderPageEffectCss(file, key);
    const headers = slice.split('\n').filter((line) => /^:root(?:\[data-theme="[^"]+"\])? \{$/.test(line));
    assert.equal(headers.length, 1, String(key));
    assert.equal(slice.split(EFFECTS_CSS).length - 1, 1);
    assert.ok(slice.endsWith(`\n${EFFECT_READER_RESET_CSS}`));
    assert.equal(slice.match(/{\s*}/g), null, 'no empty rule');
    assert.ok(!slice.includes('\n\n'), 'no double newline');
    assert.ok(!slice.endsWith('\n'), 'no trailing newline');
  }
});

test('page slice gate: one global decision, absent key falls back to the default theme', () => {
  const neutral = completeThemeFile(realManifest);
  for (const key of [...Object.keys(neutral.themes), undefined]) {
    assert.equal(renderPageEffectCss(neutral, key), '');
  }
  const { file, themedKey } = themedPageThemeFile();
  for (const key of [...Object.keys(file.themes), undefined]) {
    assert.ok(renderPageEffectCss(file, key) !== '', String(key));
  }
  const neutralKey = Object.keys(file.themes).find((key) => key !== themedKey);
  const neutralSlice = renderPageEffectCss(file, neutralKey);
  const expected = renderEffectDeclarations(
    neutralKey,
    file.themes[neutralKey].effects,
    file.themes[neutralKey],
  );
  assert.ok(neutralSlice.includes(`${expected}\n}`), 'neutral page theme emits its complete default set');
  assert.ok(renderPageEffectCss(file, 'missing_ui').startsWith(`:root[data-theme="${file.defaultTheme}"] {\n`));
});

test('page slice determinism: double render and a reversed theme key order are byte-identical', () => {
  const { file, themedKey } = themedPageThemeFile();
  const reversed = { ...file, themes: Object.fromEntries(Object.entries(file.themes).reverse()) };
  for (const key of [themedKey, undefined]) {
    const baseline = renderPageEffectCss(file, key);
    assert.equal(renderPageEffectCss(file, key), baseline);
    assert.equal(renderPageEffectCss(reversed, key), baseline);
  }
});

test('page slice purity: only the header, base-layer selectors and the reader reset', () => {
  const { file, themedKey } = themedPageThemeFile();
  const slice = renderPageEffectCss(file, themedKey);
  assert.ok(!/url\(|@import|@font-face|image-set\(|element\(|paint\(/.test(slice), 'no asset');
  assert.ok(!/mix-blend-mode|background-blend-mode/.test(slice), 'no blend mode');
  assert.ok(
    !/(?:^|[;{\s])(?:filter|backdrop-filter|transform|will-change|contain|perspective|rotate|scale|translate|mask|mask-image|clip-path)\s*:/.test(
      slice,
    ),
    'no containing-block maker',
  );
  assert.ok(!slice.includes('prefers-reduced-motion'));
  assert.equal(slice.split(REDUCE_EFFECTS_SELECTOR).length - 1, 1, 'pause hook once, inside the base layer');
  assert.equal(EFFECT_READER_RESET_CSS.split('text-shadow: none').length - 1, 1);
  assert.equal(EFFECT_READER_RESET_CSS.split('box-shadow: none').length - 1, 1);
  assert.equal(EFFECT_READER_RESET_CSS.split('animation: none').length - 1, 1);
  assert.ok(
    slice.indexOf(EFFECT_READER_RESET_CSS) > slice.indexOf(EFFECTS_CSS) + EFFECTS_CSS.length - 1,
    'reset after the last base-layer rule',
  );
  const allowed = new Set([
    `:root[data-theme="${themedKey}"]`,
    'html::before',
    'html::after',
    'body::before',
    'body::after',
    ...Object.values(EFFECT_MOTION_NAMES).map((name) => `@keyframes ${name}`),
    '@media print',
    '@media (forced-colors: active)',
    `${REDUCE_EFFECTS_SELECTOR} body::before`,
    '.reader, .reader *',
  ]);
  for (const rule of cssRules(slice)) {
    if (rule.selector.startsWith(':where(')) continue;
    assert.ok(allowed.has(rule.selector), rule.selector);
    if (rule.selector !== '.reader, .reader *') assert.ok(!rule.selector.includes('*'), rule.selector);
  }
});
// --- Page theme block ------------------------------------------------------

test('page theme css: the default block is the complete --kd-* set in canonical order', () => {
  const file = completeThemeFile(realManifest);
  const block = renderPageThemeCss(file);
  const lines = block.split('\n');
  assert.equal(lines[0], ':root {');
  assert.equal(lines[lines.length - 1], '}');
  const body = lines.slice(1, -1);
  assert.deepEqual(body, renderDeclarations(file.themes[file.defaultTheme]).split('\n'));
  assert.deepEqual(
    body.map((line) => line.slice(2, line.indexOf(':'))),
    TOKEN_KEYS.map((token) => CSS_VARS[token]),
    'exactly the ten contract names, in TOKEN_KEYS order',
  );
});

test('page theme css: a keyed page gets its own data-theme block and tokens', () => {
  const file = completeThemeFile(realManifest);
  const key = Object.keys(file.themes)[5];
  const block = renderPageThemeCss(file, key);
  assert.ok(block.startsWith(`:root[data-theme="${key}"] {\n`));
  assert.ok(block.includes(renderDeclarations(file.themes[key])));
});

test('page theme css: an unknown key falls back to the default theme', () => {
  const file = completeThemeFile(realManifest);
  const block = renderPageThemeCss(file, 'missing_ui');
  assert.ok(block.startsWith(`:root[data-theme="${file.defaultTheme}"] {\n`));
  assert.ok(block.includes(renderDeclarations(file.themes[file.defaultTheme])));
});

test('page theme css: no legacy reference - only the ten --kd-* names, no var()', () => {
  const file = completeThemeFile(realManifest);
  const allowed = new Set(Object.values(CSS_VARS));
  for (const key of [undefined, ...Object.keys(file.themes)]) {
    const block = renderPageThemeCss(file, key);
    assert.ok(!block.includes('var(--'), String(key));
    const names = [...block.matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]);
    assert.equal(names.length, TOKEN_KEYS.length, String(key));
    for (const name of names) assert.ok(allowed.has(name), name);
  }
});

test('page theme css: determinism - double render and reversed theme order are byte-identical', () => {
  const file = completeThemeFile(realManifest);
  const reversed = { ...file, themes: Object.fromEntries(Object.entries(file.themes).reverse()) };
  for (const key of [undefined, Object.keys(file.themes)[0]]) {
    const baseline = renderPageThemeCss(file, key);
    assert.equal(renderPageThemeCss(file, key), baseline);
    assert.equal(renderPageThemeCss(reversed, key), baseline);
    assert.ok(!baseline.includes('\r'));
  }
});

test('page theme css: no theme file emits nothing', () => {
  for (const themeFile of [undefined, null, {}, { defaultTheme: 'x_ui' }, { defaultTheme: 'x_ui', themes: [] }]) {
    assert.equal(renderPageThemeCss(themeFile), '');
    assert.equal(renderPageThemeCss(themeFile, 'x_ui'), '');
  }
});

test('page theme css: a malformed theme entry fails by name before emitting', () => {
  const file = completeThemeFile(realManifest);
  const key = file.defaultTheme;
  const malformed = { ...file, themes: { ...file.themes, [key]: { ...file.themes[key] } } };
  delete malformed.themes[key].text;
  assert.throws(
    () => renderPageThemeCss(malformed),
    (err) =>
      err instanceof ThemeError &&
      err.code === 'theme-token-set' &&
      err.theme === key &&
      err.token === null &&
      err.message.includes(key) &&
      err.message.includes('text'),
  );
  assert.throws(
    () => renderPageThemeCss(malformed, key),
    (err) => err instanceof ThemeError && err.code === 'theme-token-set' && err.theme === key,
    'the keyed page path validates too',
  );
});

test('page theme css: the effect slice is appended verbatim after the token block', () => {
  const { file, themedKey } = themedPageThemeFile();
  const css = renderPageThemeCss(file, themedKey);
  const slice = renderPageEffectCss(file, themedKey);
  assert.ok(
    css.startsWith(`:root[data-theme="${themedKey}"] {\n${renderDeclarations(file.themes[themedKey])}\n}`),
    'token block first',
  );
  assert.ok(css.endsWith(`\n${slice}`), 'effect slice last');
  assert.equal(css.split(slice).length - 1, 1);

  const neutral = completeThemeFile(realManifest);
  assert.equal(
    renderPageThemeCss(neutral),
    `:root {\n${renderDeclarations(neutral.themes[neutral.defaultTheme])}\n}`,
    'a neutral file emits the token block with no effect slice',
  );
});
