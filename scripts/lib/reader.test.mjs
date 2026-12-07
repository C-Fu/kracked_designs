import test from 'node:test';
import assert from 'node:assert/strict';
import { READER_CSS, renderReaderShell } from './reader.mjs';
import { esc } from './html.mjs';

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
