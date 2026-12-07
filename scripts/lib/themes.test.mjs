import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  TOKEN_KEYS,
  TOKEN_SPEC,
  CSS_VARS,
  ThemeError,
  validateTheme,
} from './themes.mjs';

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
