/**
 * Escaping is the single security boundary for every renderer's text nodes and
 * attribute values. These pins prove the five replacements, the &-first order,
 * attribute-context quoting, String() coercion and that render.mjs's re-export
 * is the very same function object as html.mjs's.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { esc } from './html.mjs';
import { esc as escFromRender } from './render.mjs';

test('escapes all five special characters', () => {
  assert.equal(esc('& < > " \''), '&amp; &lt; &gt; &quot; &#39;');
});

test('escapes & first so existing entities are never double-decoded', () => {
  assert.equal(esc('&lt;'), '&amp;lt;');
  assert.equal(esc('&amp;'), '&amp;amp;');
});

test('quotes a value that tries to break out of an attribute', () => {
  assert.equal(esc('" onmouseover="x'), '&quot; onmouseover=&quot;x');
});

test('coerces non-strings with String()', () => {
  assert.equal(esc(42), '42');
  assert.equal(esc(null), 'null');
  assert.equal(esc(undefined), 'undefined');
});

test('a hostile payload leaves no raw <, > or " behind', () => {
  const out = esc('<script>alert("x")</script>');
  assert.ok(!/[<>"]/.test(out), out);
  assert.equal(out, '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
});

test('render.mjs re-exports the same esc function object', () => {
  assert.equal(escFromRender, esc);
});
