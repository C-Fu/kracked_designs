import { test } from 'node:test';
import assert from 'node:assert/strict';

import { renderThemePreview } from './theme-preview.mjs';
import { TOKEN_KEYS, CSS_VARS, canonicalTokenValue, themeEntries } from './themes.mjs';
import { GENERATED_MARK } from './render.mjs';
import { esc } from './html.mjs';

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

const render = (themeFile = fixtureThemeFile) => renderThemePreview(fixtureManifest, themeFile);
const countOf = (haystack, needle) => haystack.split(needle).length - 1;

test('renders a complete deterministic document', () => {
  const html = render();
  assert.equal(html, render(), 'two renders are byte-identical');
  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.endsWith('</html>\n'));
  assert.ok(html.indexOf(GENERATED_MARK) < 2048, 'marker within the first 2048 bytes');
  assert.ok(html.slice(0, 2048).includes(GENERATED_MARK), 'marker inside the head prefix');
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
