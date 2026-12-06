import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm, readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

import {
  UsageError,
  ValidationError,
  scanThemeFolder,
  buildThemeEntry,
  applyVariantAdd,
  renderScaffold,
  writeManifestAtomic,
  resolvePromptInput,
  parseListValues,
} from './authoring.mjs';
import { validateManifestShape } from './manifest.mjs';
import { RECONSTRUCTED_MARKER } from './validate.mjs';
import { GENERATED_MARK } from './render.mjs';

const execFileAsync = promisify(execFile);
const here = dirname(fileURLToPath(import.meta.url));
const catalogPath = join(here, '..', 'catalog.mjs');

const temps = [];

async function makeRoot() {
  const root = await mkdtemp(join(tmpdir(), 'kracked-auth-'));
  temps.push(root);
  return root;
}

after(async () => {
  for (const t of temps) await rm(t, { recursive: true, force: true });
});

async function write(root, rel, content) {
  const full = join(root, rel);
  await mkdir(dirname(full), { recursive: true });
  await writeFile(full, content);
  return full;
}

async function runCatalog(root, args) {
  try {
    const { stdout, stderr } = await execFileAsync(process.execPath, [catalogPath, ...args], { cwd: root });
    return { code: 0, stdout: stdout ?? '', stderr: stderr ?? '' };
  } catch (err) {
    return {
      code: typeof err.code === 'number' ? err.code : 1,
      stdout: err.stdout ?? '',
      stderr: err.stderr ?? '',
    };
  }
}

const ENTRY_KEYS = [
  'id', 'folder', 'title', 'subtitle', 'density', 'tags', 'palette', 'prompt',
  'prompt_reconstructed', 'pages', 'references', 'order', 'status',
];

function entryFixture(overrides = {}) {
  return {
    id: 'demo_ui',
    folder: 'demo_ui',
    title: 'Demo',
    subtitle: '',
    density: 'enterprise',
    tags: [],
    palette: ['#111318'],
    prompt: 'Generate a demo thing.',
    prompt_reconstructed: false,
    pages: [{ path: 'index.html', label: 'Demo', variant: 'default', default: true }],
    references: [],
    order: 1,
    status: 'live',
    ...overrides,
  };
}

function manifestFixture(entries = []) {
  return { schemaVersion: 1, mockups: entries };
}

async function seedManifest(root, manifest) {
  await write(root, 'mockups.json', JSON.stringify(manifest, null, 2) + '\n');
}

async function tempLeftovers(root) {
  const names = await readdir(root);
  return names.filter((n) => /^\.mockups\.json\.tmp-/.test(n));
}

async function makeAddTree() {
  const root = await makeRoot();
  await seedManifest(root, manifestFixture([]));
  await write(root, 'demo_ui/index.html', '<!doctype html><title>Demo</title><p>ok</p>\n');
  await write(root, 'demo_ui/references/pic.jpg', 'not-really-a-jpeg');
  return root;
}

const ADD_THEME_ARGS = [
  'add', '--folder', 'demo_ui', '--title', 'Demo', '--verbatim',
  '--prompt', 'Generate a demo thing.', '--palette', '#111318,#D63638',
];

test('scanThemeFolder excludes generated carriers and dotfiles, derives nested references', async () => {
  const root = await makeRoot();
  await write(root, 'demo_ui/index.html', '<!doctype html><title>x</title>\n');
  await write(root, 'demo_ui/variants.html', `<!-- ${GENERATED_MARK} -->\n<p>listing</p>\n`);
  await write(root, 'demo_ui/carrier.html', `<!-- ${GENERATED_MARK} -->\n<p>listing</p>\n`);
  await write(root, 'demo_ui/.hidden.html', '<p>hidden</p>\n');
  await write(root, 'demo_ui/references/pic.jpg', 'x');
  await write(root, 'demo_ui/references/sub/deep.jpg', 'x');
  await write(root, 'demo_ui/references/.hidden.jpg', 'x');

  const scan = await scanThemeFolder(root, 'demo_ui');
  assert.deepEqual(scan.pages, ['index.html']);
  assert.deepEqual(scan.references, [
    'demo_ui/references/pic.jpg',
    'demo_ui/references/sub/deep.jpg',
  ]);

  await assert.rejects(scanThemeFolder(root, 'missing_ui'), (err) => {
    assert.ok(err instanceof UsageError);
    assert.equal(err.exitCode, 2);
    assert.match(err.message, /missing_ui/);
    return true;
  });
});

test('buildThemeEntry derives corpus-shaped entry with default page, order and status', async () => {
  const other = entryFixture({ id: 'other_ui', folder: 'other_ui', order: 7 });
  const manifest = manifestFixture([other]);
  const scan = { pages: ['index.html'], references: ['demo_ui/references/pic.jpg'] };
  const { entry, manifest: merged } = buildThemeEntry(manifest, scan, {
    folder: 'demo_ui',
    title: 'Demo',
    prompt: 'Generate a demo thing.',
    reconstructed: false,
    palette: ['#111318', '#D63638'],
  });
  assert.deepEqual(Object.keys(entry), ENTRY_KEYS);
  assert.deepEqual(entry.pages, [
    { path: 'index.html', label: 'Demo', variant: 'default', default: true },
  ]);
  assert.equal(entry.order, 8);
  assert.equal(entry.status, 'live');
  assert.equal(validateManifestShape(merged), true);
  assert.equal(manifest.mockups.length, 1);

  const multi = buildThemeEntry(manifest, { pages: ['dark-mode.html', 'index.html'], references: [] }, {
    folder: 'demo_ui',
    title: 'Demo',
    prompt: 'Generate a demo thing.',
    reconstructed: false,
    palette: ['#111318'],
  });
  assert.deepEqual(multi.entry.pages, [
    { path: 'index.html', label: 'Demo', variant: 'default', default: true },
    { path: 'dark-mode.html', label: 'Dark Mode', variant: 'dark-mode', default: false },
  ]);
});

test('renderScaffold emits house skeleton with exact prompt line, marker iff reconstructed, zero CMP candidates', async () => {
  const root = await makeRoot();
  await write(root, 'demo_ui/index.html', '<!doctype html><title>x</title>\n');
  await write(root, 'demo_ui/dark-mode.html', '<!doctype html><title>x</title>\n');
  await write(root, 'demo_ui/references/pic.jpg', 'x');
  const scan = await scanThemeFolder(root, 'demo_ui');

  const text = renderScaffold({
    title: 'Demo',
    folder: 'demo_ui',
    prompt: 'Generate a demo thing.',
    reconstructed: true,
    scan,
  });
  assert.ok(text.includes('# Demo'));
  assert.ok(text.includes('> "Generate a demo thing."'));
  assert.ok(text.includes(`> ${RECONSTRUCTED_MARKER} — written from the mockup's code and palette.`));
  const house = [
    /^##+\s+.*Original Prompt\b/im,
    /^##+\s+.*Design Language\b/im,
    /^##+\s+.*Visual\s*(?:&|and)\s*Material\b/im,
    /^##+\s+.*(?:Key Features|Isolated UI Components)\b/im,
    /^##+\s+.*Reference Material\b/im,
    /^##+\s+.*\bFiles\b/im,
  ];
  for (const re of house) assert.match(text, re);
  assert.equal(text.match(/\bCMP-\d+\b/gi), null);
  assert.ok(text.split('TODO(author):').length - 1 >= 8);
  for (const page of scan.pages) assert.ok(existsSync(join(root, 'demo_ui', page)), page);
  for (const ref of scan.references) assert.ok(existsSync(join(root, ref)), ref);

  const verbatim = renderScaffold({
    title: 'Demo',
    folder: 'demo_ui',
    prompt: 'Generate a demo thing.',
    reconstructed: false,
    scan,
  });
  assert.ok(!verbatim.includes(RECONSTRUCTED_MARKER));
});

test('writeManifestAtomic writes deterministic bytes and leaves no temp file; failure rejects clean', async () => {
  const root = await makeRoot();
  const manifest = manifestFixture([entryFixture()]);
  await writeManifestAtomic(root, manifest);
  const bytes = await readFile(join(root, 'mockups.json'), 'utf8');
  assert.equal(bytes, JSON.stringify(manifest, null, 2) + '\n');
  assert.deepEqual(await tempLeftovers(root), []);

  const fileRoot = join(root, 'a-file');
  await writeFile(fileRoot, 'x');
  await assert.rejects(writeManifestAtomic(fileRoot, manifest), (err) => {
    assert.ok(err instanceof ValidationError);
    assert.equal(err.exitCode, 1);
    return true;
  });
  assert.deepEqual(await tempLeftovers(root), []);
});

test('CLI add (new theme) writes the entry only and never generates artifacts', async () => {
  const root = await makeRoot();
  await seedManifest(root, manifestFixture([]));
  await write(root, 'demo_ui/index.html', '<!doctype html><title>Demo</title><p>ok</p>\n');
  await write(root, 'demo_ui/references/pic.jpg', 'x');
  await write(root, 'prompt.txt', '\uFEFFGenerate a demo thing.\r\n');

  const run = await runCatalog(root, [
    'add', '--folder', 'demo_ui', '--title', 'Demo', '--verbatim',
    '--prompt-file', 'prompt.txt', '--palette', '#111318,#D63638',
  ]);
  assert.equal(run.code, 0, `${run.stdout}\n${run.stderr}`);
  assert.match(run.stdout, /added theme/);

  const manifest = JSON.parse(await readFile(join(root, 'mockups.json'), 'utf8'));
  assert.equal(manifest.mockups.length, 1);
  const entry = manifest.mockups[0];
  assert.equal(entry.prompt, 'Generate a demo thing.');
  assert.deepEqual(entry.palette, ['#111318', '#D63638']);
  assert.deepEqual(entry.references, ['demo_ui/references/pic.jpg']);
  assert.deepEqual(Object.keys(entry), ENTRY_KEYS);
  assert.equal(existsSync(join(root, 'index.html')), false);
  assert.equal(existsSync(join(root, 'catalogue.json')), false);
  assert.equal(existsSync(join(root, 'components.json')), false);
  assert.deepEqual(await tempLeftovers(root), []);
});

test('CLI add --dry-run --json matches the real run shape and writes nothing', async () => {
  const dryRoot = await makeAddTree();
  const before = await readFile(join(dryRoot, 'mockups.json'));
  const dry = await runCatalog(dryRoot, [...ADD_THEME_ARGS, '--dry-run', '--json']);
  assert.equal(dry.code, 0, `${dry.stdout}\n${dry.stderr}`);
  const dryResult = JSON.parse(dry.stdout);
  assert.equal(dryResult.dryRun, true);
  assert.equal(dryResult.written, false);
  assert.deepEqual(await readFile(join(dryRoot, 'mockups.json')), before);
  assert.deepEqual(await tempLeftovers(dryRoot), []);

  const realRoot = await makeAddTree();
  const real = await runCatalog(realRoot, [...ADD_THEME_ARGS, '--json']);
  assert.equal(real.code, 0, `${real.stdout}\n${real.stderr}`);
  const realResult = JSON.parse(real.stdout);
  assert.equal(realResult.dryRun, false);
  assert.equal(realResult.written, true);
  const dryShape = { ...dryResult };
  const realShape = { ...realResult };
  delete dryShape.dryRun; delete dryShape.written;
  delete realShape.dryRun; delete realShape.written;
  assert.deepEqual(dryShape, realShape);
  assert.deepEqual(await tempLeftovers(realRoot), []);
});

test('CLI variant add appends one page; re-running is a duplicate refusal leaving bytes unchanged', async () => {
  const root = await makeRoot();
  await seedManifest(root, manifestFixture([entryFixture()]));
  await write(root, 'demo_ui/index.html', '<!doctype html><title>Demo</title>\n');
  await write(root, 'demo_ui/dark-mode.html', '<!doctype html><title>Demo dark</title>\n');

  const run = await runCatalog(root, ['add', '--folder', 'demo_ui', '--page', 'dark-mode.html']);
  assert.equal(run.code, 0, `${run.stdout}\n${run.stderr}`);
  const manifest = JSON.parse(await readFile(join(root, 'mockups.json'), 'utf8'));
  assert.deepEqual(manifest.mockups[0].pages, [
    { path: 'index.html', label: 'Demo', variant: 'default', default: true },
    { path: 'dark-mode.html', label: 'Dark Mode', variant: 'dark-mode', default: false },
  ]);

  const before = await readFile(join(root, 'mockups.json'));
  const again = await runCatalog(root, ['add', '--folder', 'demo_ui', '--page', 'dark-mode.html']);
  assert.equal(again.code, 1);
  assert.match(again.stderr, /duplicate page/);
  assert.deepEqual(await readFile(join(root, 'mockups.json')), before);
  assert.deepEqual(await tempLeftovers(root), []);
});

test('dogfood: scaffold hole fails --strict, filled skeleton passes and flows through generate; idempotency refusals hold', async () => {
  const root = await makeRoot();
  await seedManifest(root, manifestFixture([]));
  await write(root, 'demo_ui/index.html', '<!doctype html><title>Demo</title><p>ok</p>\n');
  await write(root, 'demo_ui/references/pic.jpg', 'x');

  const scaffoldRun = await runCatalog(root, [
    'scaffold', '--folder', 'demo_ui', '--title', 'Demo', '--reconstructed',
    '--prompt', 'Generate a demo thing.',
  ]);
  assert.equal(scaffoldRun.code, 0, `${scaffoldRun.stdout}\n${scaffoldRun.stderr}`);
  const readmePath = join(root, 'demo_ui', 'README.md');
  const firstSkeleton = await readFile(readmePath, 'utf8');
  assert.ok(firstSkeleton.includes('TODO(author):'));

  const addRun = await runCatalog(root, [
    'add', '--folder', 'demo_ui', '--title', 'Demo', '--reconstructed',
    '--prompt', 'Generate a demo thing.', '--palette', '#111318',
  ]);
  assert.equal(addRun.code, 0, `${addRun.stdout}\n${addRun.stderr}`);

  const plain = await runCatalog(root, ['validate', '--json']);
  assert.equal(plain.code, 0, `${plain.stdout}\n${plain.stderr}`);
  const plainJson = JSON.parse(plain.stdout);
  const docs02 = plainJson.findings.filter((f) => f.code === 'DOCS-02-scaffold-marker');
  assert.equal(docs02.length, 1);
  assert.equal(docs02[0].level, 'warn');

  const strict = await runCatalog(root, ['validate', '--strict']);
  assert.equal(strict.code, 1);

  const filled = firstSkeleton
    .split('\n')
    .map((line) => (line.includes('TODO(author):') ? line.replace(/TODO\(author\):.*$/, 'filled by the author.') : line))
    .join('\n');
  assert.ok(!filled.includes('TODO(author):'));
  await writeFile(readmePath, filled);

  const filledStrict = await runCatalog(root, ['validate', '--strict', '--json']);
  assert.equal(filledStrict.code, 0, `${filledStrict.stdout}\n${filledStrict.stderr}`);
  const filledJson = JSON.parse(filledStrict.stdout);
  assert.equal(filledJson.findings.filter((f) => f.level === 'error').length, 0);
  assert.equal(filledJson.findings.filter((f) => f.level === 'warn').length, 0);

  const generateRun = await runCatalog(root, ['generate']);
  assert.equal(generateRun.code, 0, `${generateRun.stdout}\n${generateRun.stderr}`);
  assert.ok(existsSync(join(root, 'demo_ui', 'variants.html')));
  const catalogue = await readFile(join(root, 'catalogue.json'), 'utf8');
  assert.ok(catalogue.includes('"folder": "demo_ui"'));
  const components = await readFile(join(root, 'components.json'), 'utf8');
  assert.ok(components.includes('demo_ui'));

  const checkRun = await runCatalog(root, ['generate', '--check']);
  assert.equal(checkRun.code, 0, `${checkRun.stdout}\n${checkRun.stderr}`);

  // Idempotency: scaffold without --force refuses naming the README.
  // The filled README went through generate unchanged; restore the filled
  // bytes check against the forced skeleton comparison below.
  const filledBytes = await readFile(readmePath);
  const scaffoldAgain = await runCatalog(root, [
    'scaffold', '--folder', 'demo_ui', '--title', 'Demo', '--reconstructed',
    '--prompt', 'Generate a demo thing.',
  ]);
  assert.equal(scaffoldAgain.code, 1);
  assert.match(scaffoldAgain.stderr, /demo_ui\/README\.md/);
  assert.deepEqual(await readFile(readmePath), filledBytes);

  const forced = await runCatalog(root, [
    'scaffold', '--folder', 'demo_ui', '--title', 'Demo', '--reconstructed',
    '--prompt', 'Generate a demo thing.', '--force',
  ]);
  assert.equal(forced.code, 0, `${forced.stdout}\n${forced.stderr}`);
  assert.equal(await readFile(readmePath, 'utf8'), firstSkeleton);

  // Re-running the identical theme add is refused: the folder is now in
  // the manifest, so it routes to variant mode and theme flags are
  // refused there (exit 2); the lib-level duplicate is a ValidationError.
  const manifestBefore = await readFile(join(root, 'mockups.json'));
  const addAgain = await runCatalog(root, [
    'add', '--folder', 'demo_ui', '--title', 'Demo', '--reconstructed',
    '--prompt', 'Generate a demo thing.', '--palette', '#111318',
  ]);
  assert.equal(addAgain.code, 2);
  assert.deepEqual(await readFile(join(root, 'mockups.json')), manifestBefore);
  assert.throws(
    () => buildThemeEntry(
      JSON.parse(manifestBefore.toString('utf8')),
      { pages: ['index.html'], references: [] },
      {
        folder: 'demo_ui', title: 'Demo', prompt: 'Generate a demo thing.',
        reconstructed: true, palette: ['#111318'],
      },
    ),
    (err) => err instanceof ValidationError && err.exitCode === 1,
  );
  assert.deepEqual(await tempLeftovers(root), []);
});

test('resolvePromptInput and parseListValues units', async () => {
  const root = await makeRoot();
  await write(root, 'prompt.txt', '\uFEFFGenerate a demo thing.\r\n\r\n');
  assert.equal(await resolvePromptInput({ promptFile: 'prompt.txt' }, root), 'Generate a demo thing.');
  assert.equal(await resolvePromptInput({ prompt: 'Generate a demo thing.\n' }, root), 'Generate a demo thing.');
  await assert.rejects(resolvePromptInput({}, root), UsageError);
  await assert.rejects(resolvePromptInput({ prompt: 'x', promptFile: 'prompt.txt' }, root), UsageError);
  await assert.rejects(resolvePromptInput({ promptFile: 'nope.txt' }, root), ValidationError);
  assert.deepEqual(parseListValues(['#111111,#222222', ' #333333 ']), ['#111111', '#222222', '#333333']);
  // Library surface used by Plan 02 fixtures even where the tracer only
  // touches it indirectly.
  assert.equal(typeof applyVariantAdd, 'function');
});
