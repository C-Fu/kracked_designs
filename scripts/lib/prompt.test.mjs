import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { readFile } from 'node:fs/promises';

import {
  assemblePrompt,
  parsePromptArgs,
  DEFAULT_DENSITY,
  DEFAULT_PRESERVE_CLAUSES,
  UsageError,
} from './prompt.mjs';

const execFileAsync = promisify(execFile);
// Anchor on the test file, never on the process cwd.
const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const CLI = join(ROOT, 'scripts', 'prompt.mjs');

const GOLDEN_DEFAULT =
  "Generate a one page html mockup for a sleep tracker, whether it's personal/consumer/home or enterprise (packed with information, no negative space). Preserve colour/style/everything else necessary to show UI components. Have some interactivity, and clear separation between UI components for AI reference.";

/** Run the CLI and capture exit code/streams without throwing on non-zero. */
async function runCli(args) {
  try {
    const { stdout, stderr } = await execFileAsync(process.execPath, [CLI, ...args], {
      cwd: ROOT,
      timeout: 10_000,
    });
    return { code: 0, stdout, stderr };
  } catch (err) {
    return { code: err.code ?? 1, stdout: err.stdout ?? '', stderr: err.stderr ?? '' };
  }
}

// (1) Parsing defaults
test('parsing: defaults are enterprise, default preserve, both clauses on', () => {
  const parsed = parsePromptArgs(['--subject', 'x']);
  assert.deepEqual(parsed, {
    help: false,
    options: {
      subject: 'x',
      density: 'enterprise',
      preserve: ['colour/style/everything else necessary'],
      interactivity: true,
      componentSeparation: true,
    },
  });
  assert.equal(DEFAULT_DENSITY, 'enterprise');
  assert.equal(parsed.options.preserve, DEFAULT_PRESERVE_CLAUSES);
});

// (2) Density dial
test('parsing: --density consumer selects the consumer dial', () => {
  const parsed = parsePromptArgs(['--subject', 'x', '--density', 'consumer']);
  assert.equal(parsed.options.density, 'consumer');
});

// (3) Repeated preserve keeps order
test('parsing: repeated --preserve keeps the given order', () => {
  const parsed = parsePromptArgs(['--subject', 'x', '--preserve', 'colour', '--preserve', 'typography']);
  assert.deepEqual(parsed.options.preserve, ['colour', 'typography']);
});

// (4) Each opt-out flips exactly its boolean
test('parsing: each --no-* flips exactly its boolean', () => {
  const noInteractivity = parsePromptArgs(['--subject', 'x', '--no-interactivity']).options;
  assert.equal(noInteractivity.interactivity, false);
  assert.equal(noInteractivity.componentSeparation, true);
  const noSeparation = parsePromptArgs(['--subject', 'x', '--no-component-separation']).options;
  assert.equal(noSeparation.interactivity, true);
  assert.equal(noSeparation.componentSeparation, false);
});

// (5) Invalid density
test('parsing: invalid --density throws UsageError', () => {
  assert.throws(() => parsePromptArgs(['--subject', 'x', '--density', 'weird']), UsageError);
});

// (6) Unknown flag
test('parsing: unknown flag throws UsageError', () => {
  assert.throws(() => parsePromptArgs(['--subject', 'x', '--bogus']), UsageError);
});

// (7) Positional
test('parsing: positional argument throws UsageError', () => {
  assert.throws(() => parsePromptArgs(['--subject', 'x', 'stray']), UsageError);
});

// (8) Missing subject
test('parsing: missing --subject throws UsageError naming it', () => {
  assert.throws(
    () => parsePromptArgs([]),
    (err) => err instanceof UsageError && err.message.includes('--subject'),
  );
});

// (9) Help short-circuits the subject requirement
test('parsing: --help returns {help:true} without a subject', () => {
  assert.deepEqual(parsePromptArgs(['--help']), { help: true });
  assert.deepEqual(parsePromptArgs(['-h']), { help: true });
});

// (10) Golden default
test('assembly: golden default prompt is byte-exact', () => {
  assert.equal(assemblePrompt({ subject: 'a sleep tracker' }), GOLDEN_DEFAULT);
});

// (11) Consumer variant
test('assembly: consumer describes only the consumer mode', () => {
  const out = assemblePrompt({ subject: 'a sleep tracker', density: 'consumer' });
  assert.ok(out.includes('personal/consumer/home (lots of negative space) or enterprise.'));
  assert.ok(!out.includes('packed with information'));
});

// (12) Multi-preserve join
test('assembly: repeated preserve clauses join with ", " in order', () => {
  const out = assemblePrompt({ subject: 'x', preserve: ['colour', 'typography'] });
  assert.ok(out.includes('Preserve colour, typography to show UI components.'));
});

// (13) Four tail cases, asserted exactly
test('assembly: four tail cases', () => {
  const base = (tail) =>
    "Generate a one page html mockup for x, whether it's personal/consumer/home or enterprise (packed with information, no negative space). Preserve colour/style/everything else necessary to show UI components." + tail;

  assert.equal(
    assemblePrompt({ subject: 'x' }),
    base(' Have some interactivity, and clear separation between UI components for AI reference.'),
  );
  assert.equal(
    assemblePrompt({ subject: 'x', componentSeparation: false }),
    base(' Have some interactivity.'),
  );
  assert.equal(
    assemblePrompt({ subject: 'x', interactivity: false }),
    base(' Have clear separation between UI components for AI reference.'),
  );
  assert.equal(assemblePrompt({ subject: 'x', interactivity: false, componentSeparation: false }), base(''));
});

// (14) Determinism
test('assembly: deterministic, single line, no CR/LF', () => {
  const options = { subject: 'a sleep tracker', density: 'consumer', preserve: ['colour', 'type'] };
  const first = assemblePrompt(options);
  const second = assemblePrompt(options);
  assert.equal(first, second);
  assert.deepEqual(first, second);
  assert.ok(!first.includes('\r'));
  assert.ok(!first.includes('\n'));
});

// (15) Invalid assembly inputs
test('assembly: invalid inputs throw UsageError', () => {
  assert.throws(() => assemblePrompt({ subject: '' }), UsageError);
  assert.throws(() => assemblePrompt({ subject: '   ' }), UsageError);
  assert.throws(() => assemblePrompt({ subject: 'a\nb' }), UsageError);
  assert.throws(() => assemblePrompt({ subject: 'x', density: 'weird' }), UsageError);
  assert.throws(() => assemblePrompt({ subject: 'x', preserve: [''] }), UsageError);
  assert.throws(() => assemblePrompt({ subject: 'x', preserve: [] }), UsageError);
});

// (16) CLI: no args
test('cli: no args exits 2 and stderr names --subject', async () => {
  const { code, stdout, stderr } = await runCli([]);
  assert.equal(code, 2);
  assert.ok(stderr.includes('--subject'));
  assert.equal(stdout, '');
});

// (17) CLI: unknown flag
test('cli: unknown flag exits 2', async () => {
  const { code } = await runCli(['--subject', 'x', '--bogus']);
  assert.equal(code, 2);
});

// (18) CLI: invalid density
test('cli: invalid density exits 2', async () => {
  const { code } = await runCli(['--subject', 'x', '--density', 'weird']);
  assert.equal(code, 2);
});

// (18b) CLI: empty subject is a usage error, not a stack trace
test('cli: empty subject exits 2 as a usage error', async () => {
  const { code, stderr } = await runCli(['--subject', '']);
  assert.equal(code, 2);
  assert.ok(stderr.includes('subject'));
});

// (19) CLI: help
test('cli: --help exits 0 and documents every flag', async () => {
  const { code, stdout } = await runCli(['--help']);
  assert.equal(code, 0);
  for (const flag of [
    '--subject',
    '--density',
    '--preserve',
    '--no-interactivity',
    '--no-component-separation',
    '--help',
  ]) {
    assert.ok(stdout.includes(flag), `help must document ${flag}`);
  }
});

// (20) CLI: valid invocation
test('cli: valid invocation prints the golden line plus one newline', async () => {
  const { code, stdout } = await runCli(['--subject', 'a sleep tracker']);
  assert.equal(code, 0);
  assert.equal(stdout, `${GOLDEN_DEFAULT}\n`);
});

// (21) Drift: the README documents the helper and its example cannot silently diverge
test('drift: README example output and core phrase-table clauses match the module', async () => {
  const readme = await readFile(join(ROOT, 'README.md'), 'utf8');
  assert.match(readme, /node scripts\/prompt\.mjs --subject/);
  assert.ok(
    readme.includes(assemblePrompt({ subject: 'a sleep tracker', density: 'consumer' })),
    'README must show the exact consumer example output',
  );
  for (const clause of [
    'one page html mockup',
    'lots of negative space',
    'some interactivity',
    'clear separation between UI components',
    'for AI reference',
  ]) {
    assert.ok(readme.toLowerCase().includes(clause.toLowerCase()), `README must still contain: ${clause}`);
  }
});
