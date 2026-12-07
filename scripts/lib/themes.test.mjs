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
  validateThemeShape,
  validateThemeFile,
  loadThemes,
} from './themes.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const realManifest = JSON.parse(readFileSync(join(root, 'mockups.json'), 'utf8'));

/** Complete valid token set, overridable per case. */
function tokens(overrides = {}) {
  return {
    background: '#0b0b0f',
    surface: '#16161d',
    border: '#2a2a33',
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
  assert.equal(Object.keys(file.themes).length, 21);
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
