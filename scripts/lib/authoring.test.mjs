import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm, readFile, readdir, symlink } from 'node:fs/promises';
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
import { RECONSTRUCTED_MARKER, collectFindings } from './validate.mjs';
import { GENERATED_MARK } from './render.mjs';
import { buildComponentIndex, loadComponentCorpus, parseReadmeComponents } from './components.mjs';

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
  // generate now composes theme-preview.html from themes.json, so the dogfood
  // tree carries a valid one-theme file.
  await write(
    root,
    'themes.json',
    JSON.stringify(
      {
        defaultTheme: 'demo_ui',
        themes: {
          demo_ui: {
            background: '#ffffff',
            surface: '#ffffff',
            border: '#767676',
            text: '#000000',
            textMuted: '#000000',
            accent: '#000000',
            accentAlt: '#000000',
            radius: '10px',
            fontSans: 'system-ui',
            fontMono: 'monospace',
          },
        },
      },
      null,
      2,
    ) + '\n',
  );
  // generate also loads and validates planned-themes.json.
  await write(root, 'planned-themes.json', JSON.stringify({ schemaVersion: 1, planned: [] }, null, 2) + '\n');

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

// ---------------------------------------------------------------------------
// Plan 02: refusal / edge matrix (D-01..D-15). Every refusal asserts the
// frozen exit code, the naming in stderr, mockups.json byte-equality, and
// zero temp leftovers — the byte-unchanged proofs are the
// validate-before-write evidence (no refusal path writes then checks).

async function expectRefusal(root, args, code, pattern) {
  const before = await readFile(join(root, 'mockups.json'));
  const run = await runCatalog(root, args);
  assert.equal(run.code, code, `expected exit ${code} for ${args.join(' ')}: ${run.stdout}\n${run.stderr}`);
  if (pattern) assert.match(run.stderr + run.stdout, pattern);
  assert.deepEqual(await readFile(join(root, 'mockups.json')), before, 'mockups.json must be byte-unchanged after a refusal');
  assert.deepEqual(await tempLeftovers(root), []);
  return run;
}

function themeCmd({
  folder = 'demo_ui',
  title = 'Demo',
  provenance = ['--verbatim'],
  prompt = ['--prompt', 'Generate a demo thing.'],
  palette = ['--palette', '#111318'],
  extra = [],
} = {}) {
  const args = ['add', '--folder', folder];
  if (title !== null) args.push('--title', title);
  args.push(...provenance, ...prompt);
  if (palette !== null) args.push(...palette);
  args.push(...extra);
  return args;
}

async function treeFor(files, entries = []) {
  const root = await makeRoot();
  for (const [rel, content] of Object.entries(files)) await write(root, rel, content);
  await seedManifest(root, manifestFixture(entries));
  return root;
}

async function makeVariantTree() {
  return treeFor(
    {
      'demo_ui/index.html': '<!doctype html><title>Demo</title>\n',
      'demo_ui/dark-mode.html': '<!doctype html><title>Demo dark</title>\n',
    },
    [entryFixture()],
  );
}

const HTML = '<!doctype html><title>x</title>\n';

test('plan02 usage: provenance and prompt-source refusals exit 2 (missing prompt-file exit 1)', async () => {
  const root = await treeFor({ 'demo_ui/index.html': HTML });
  await write(root, 'two-lines.txt', 'first line\nsecond line\n');
  await write(root, 'blank.txt', '   \n');
  await write(root, 'marker.txt', 'Write docs with a TODO(author): hole\n');

  await expectRefusal(root, themeCmd({ provenance: ['--reconstructed', '--verbatim'] }), 2, /exactly one of --reconstructed \/ --verbatim/);
  await expectRefusal(root, themeCmd({ provenance: [] }), 2, /exactly one of --reconstructed \/ --verbatim/);
  await expectRefusal(root, themeCmd({ prompt: ['--prompt', 'Generate a demo thing.', '--prompt-file', 'two-lines.txt'] }), 2, /exactly one of --prompt \/ --prompt-file/);
  await expectRefusal(root, themeCmd({ prompt: [] }), 2, /exactly one of --prompt \/ --prompt-file/);
  await expectRefusal(root, themeCmd({ prompt: ['--prompt-file', 'two-lines.txt'] }), 2, /single line/);
  await expectRefusal(root, themeCmd({ prompt: ['--prompt-file', 'blank.txt'] }), 2, /must not be empty/);
  await expectRefusal(root, themeCmd({ prompt: ['--prompt-file', 'marker.txt'] }), 2, /TODO\(author\):/);
  await expectRefusal(root, themeCmd({ prompt: ['--prompt-file', 'does-not-exist.txt'] }), 1, /cannot read --prompt-file/);
});

test('plan02 usage: variant mode refuses prompt/provenance/theme flags and --default conflicts', async () => {
  const root = await makeVariantTree();
  const flagSets = [
    ['--prompt', 'Other prompt.'],
    ['--prompt-file', 'prompt.txt'],
    ['--reconstructed'],
    ['--verbatim'],
    ['--title', 'Other'],
    ['--subtitle', 'Other'],
    ['--tags', 'other'],
    ['--density', 'consumer'],
    ['--palette', '#111111'],
    ['--order', '9'],
    ['--status', 'draft'],
  ];
  for (const flags of flagSets) {
    const flagName = flags[0];
    await expectRefusal(
      root,
      ['add', '--folder', 'demo_ui', '--page', 'dark-mode.html', ...flags],
      2,
      new RegExp(`flag ${flagName.replace('-', '\\-')} is not valid for variant mode`),
    );
  }
  await expectRefusal(root, ['add', '--folder', 'demo_ui'], 2, /--page is required in variant mode/);
  await expectRefusal(
    root,
    ['add', '--folder', 'demo_ui', '--page', 'dark-mode.html', '--default'],
    2,
    /already has default page "index\.html"/,
  );
});

test('plan02 usage: theme-mode refusals for --page, --default, missing title/palette', async () => {
  const root = await treeFor({ 'demo_ui/index.html': HTML });
  await expectRefusal(root, themeCmd({ extra: ['--page', 'dark-mode.html'] }), 2, /--page is not valid for theme mode/);
  await expectRefusal(root, themeCmd({ extra: ['--default'] }), 2, /--default only applies to variant add/);
  await expectRefusal(root, themeCmd({ title: null }), 2, /--title is required/);
  await expectRefusal(root, themeCmd({ palette: null }), 2, /--palette is required/);
});

test('plan02 values: palette hex/count/duplicate refusals, case-sensitive distinctness, combinability', async () => {
  const root = await treeFor({ 'demo_ui/index.html': HTML });
  await expectRefusal(root, themeCmd({ palette: ['--palette', 'not-a-hex'] }), 2, /not-a-hex/);
  await expectRefusal(
    root,
    themeCmd({ palette: ['--palette', '#111111,#222222,#333333,#444444,#555555,#666666,#777777'] }),
    2,
    /1-6 hex/,
  );
  await expectRefusal(
    root,
    themeCmd({ palette: ['--palette', '#AABBCC', '--palette', '#AABBCC'] }),
    2,
    /duplicated/,
  );

  const mixedRoot = await treeFor({ 'demo_ui/index.html': HTML });
  const mixed = await runCatalog(mixedRoot, themeCmd({ palette: ['--palette', '#AABBCC,#aabbcc'] }));
  assert.equal(mixed.code, 0, `${mixed.stdout}\n${mixed.stderr}`);
  let manifest = JSON.parse(await readFile(join(mixedRoot, 'mockups.json'), 'utf8'));
  assert.deepEqual(manifest.mockups[0].palette, ['#AABBCC', '#aabbcc']);

  const comboRoot = await treeFor({ 'demo_ui/index.html': HTML });
  const combo = await runCatalog(
    comboRoot,
    themeCmd({ palette: ['--palette', '#111111,#222222', '--palette', '#333333'] }),
  );
  assert.equal(combo.code, 0, `${combo.stdout}\n${combo.stderr}`);
  manifest = JSON.parse(await readFile(join(comboRoot, 'mockups.json'), 'utf8'));
  assert.deepEqual(manifest.mockups[0].palette, ['#111111', '#222222', '#333333']);
});

test('plan02 values: density/status/order/folder refusals exit 2', async () => {
  const root = await treeFor({ 'demo_ui/index.html': HTML });
  await expectRefusal(root, themeCmd({ extra: ['--density', 'bogus'] }), 2, /--density must be one of/);
  await expectRefusal(root, themeCmd({ extra: ['--status', 'bogus'] }), 2, /--status must be one of/);
  await expectRefusal(root, themeCmd({ extra: ['--order', '0'] }), 2, /--order must be a positive integer/);
  await expectRefusal(root, themeCmd({ extra: ['--order', '1.5'] }), 2, /--order must be a positive integer/);
  await expectRefusal(root, themeCmd({ extra: ['--order', 'abc'] }), 2, /--order must be a positive integer/);
  await expectRefusal(root, themeCmd({ folder: 'Bad-Name_ui' }), 2, /Bad-Name_ui/);
  await expectRefusal(root, themeCmd({ folder: 'foo__bar_ui' }), 2, /foo__bar_ui/);
  await expectRefusal(root, themeCmd({ folder: '../escape_ui' }), 2, /escape_ui/);
  await expectRefusal(root, themeCmd({ folder: 'missing_ui' }), 2, /missing_ui/);
});

test('plan02 derivations: seed boundaries, ambiguous default, single-page default, variant index label', async () => {
  // No pages and no --status seed -> usage refusal.
  const refsOnly = await treeFor({ 'refs_only_ui/references/pic.jpg': 'x' });
  await expectRefusal(refsOnly, themeCmd({ folder: 'refs_only_ui' }), 2, /no HTML pages found/);

  // Same folder with --status seed -> succeeds with pages [].
  const seedOk = await treeFor({ 'refs_only_ui/references/pic.jpg': 'x' });
  const seedRun = await runCatalog(seedOk, themeCmd({ folder: 'refs_only_ui', extra: ['--status', 'seed'] }));
  assert.equal(seedRun.code, 0, `${seedRun.stdout}\n${seedRun.stderr}`);
  let manifest = JSON.parse(await readFile(join(seedOk, 'mockups.json'), 'utf8'));
  assert.equal(manifest.mockups[0].status, 'seed');
  assert.deepEqual(manifest.mockups[0].pages, []);

  // Seed with zero references -> validation refusal (exit 1, CHK-03 parity).
  const seedEmpty = await treeFor({});
  await mkdir(join(seedEmpty, 'empty_seed_ui'), { recursive: true });
  await expectRefusal(seedEmpty, themeCmd({ folder: 'empty_seed_ui', extra: ['--status', 'seed'] }), 1, /no reference material/);

  // Pages on disk with --status seed -> usage refusal naming the page.
  const seedConflict = await treeFor({ 'demo_ui/index.html': HTML });
  await expectRefusal(seedConflict, themeCmd({ extra: ['--status', 'seed'] }), 2, /seed conflicts.*index\.html/);

  // Two pages, no index.html -> usage refusal naming both pages.
  const ambiguous = await treeFor({ 'demo_ui/a.html': HTML, 'demo_ui/b.html': HTML });
  await expectRefusal(ambiguous, themeCmd({}), 2, /cannot derive the default page.*a\.html.*b\.html/);

  // Single non-index page -> derived default with stem label/variant.
  const solo = await treeFor({ 'demo_ui/solo.html': HTML });
  const soloRun = await runCatalog(solo, themeCmd({}));
  assert.equal(soloRun.code, 0, `${soloRun.stdout}\n${soloRun.stderr}`);
  manifest = JSON.parse(await readFile(join(solo, 'mockups.json'), 'utf8'));
  assert.deepEqual(manifest.mockups[0].pages, [
    { path: 'solo.html', label: 'Solo', variant: 'solo', default: true },
  ]);

  // Variant index.html: --label required, then succeeds non-default.
  const existing = entryFixture({
    pages: [{ path: 'other.html', label: 'Other', variant: 'other', default: true }],
  });
  const variantIndex = await treeFor(
    { 'demo_ui/other.html': HTML, 'demo_ui/index.html': HTML },
    [existing],
  );
  await expectRefusal(variantIndex, ['add', '--folder', 'demo_ui', '--page', 'index.html'], 2, /--label is required/);
  const labelled = await runCatalog(variantIndex, [
    'add', '--folder', 'demo_ui', '--page', 'index.html', '--label', 'Main',
  ]);
  assert.equal(labelled.code, 0, `${labelled.stdout}\n${labelled.stderr}`);
  manifest = JSON.parse(await readFile(join(variantIndex, 'mockups.json'), 'utf8'));
  assert.deepEqual(manifest.mockups[0].pages, [
    { path: 'other.html', label: 'Other', variant: 'other', default: true },
    { path: 'index.html', label: 'Main', variant: 'default', default: false },
  ]);
});

test('plan02 duplicates: variant duplicate page exit 1, lib-level duplicate folder ValidationError, palette [] UsageError', async () => {
  const root = await makeVariantTree();
  const first = await runCatalog(root, ['add', '--folder', 'demo_ui', '--page', 'dark-mode.html']);
  assert.equal(first.code, 0, `${first.stdout}\n${first.stderr}`);
  await expectRefusal(root, ['add', '--folder', 'demo_ui', '--page', 'dark-mode.html'], 1, /duplicate page/);

  // Duplicate id/folder for a new theme cannot be reached through the CLI
  // (a folder in the manifest routes to variant mode), so it is pinned at
  // builder level as a ValidationError.
  assert.throws(
    () => buildThemeEntry(manifestFixture([entryFixture()]), { pages: ['index.html'], references: [] }, {
      folder: 'demo_ui', title: 'Demo', prompt: 'Generate a demo thing.',
      reconstructed: false, palette: ['#111318'],
    }),
    (err) => err instanceof ValidationError && err.exitCode === 1 && /duplicate folder\/id/.test(err.message),
  );

  // Validate-before-write at builder level: an empty palette is a usage
  // refusal before any merged manifest is returned.
  assert.throws(
    () => buildThemeEntry(manifestFixture([]), { pages: ['index.html'], references: [] }, {
      folder: 'demo_ui', title: 'Demo', prompt: 'Generate a demo thing.',
      reconstructed: false, palette: [],
    }),
    (err) => err instanceof UsageError && err.exitCode === 2,
  );
});

test('plan02 usage: unknown flag exits 2 via parseArgs with manifest unchanged', async () => {
  const root = await treeFor({ 'demo_ui/index.html': HTML });
  await expectRefusal(root, ['add', '--bogus', 'x', '--folder', 'demo_ui'], 2, /bogus/);
});

// ---------------------------------------------------------------------------
// Plan 02 Task 2: parity, DOCS-02 semantics, Phase 7 tolerance, house contract.

function fillTodoLines(text) {
  return text
    .split('\n')
    .map((line) => (line.includes('TODO(author):') ? line.replace(/TODO\(author\):.*$/, 'filled by the author.') : line))
    .join('\n');
}

function stripKeys(obj, keys) {
  const copy = { ...obj };
  for (const k of keys) delete copy[k];
  return copy;
}

async function makeScaffoldTree() {
  return treeFor({
    'demo_ui/index.html': HTML,
    'demo_ui/references/pic.jpg': 'x',
  });
}

const SCAFFOLD_ARGS = [
  'scaffold', '--folder', 'demo_ui', '--title', 'Demo', '--verbatim',
  '--prompt', 'Generate a demo thing.',
];

test('plan02 parity: add human dry-run prints JSON entry; variant dry/real shape parity', async () => {
  const humanRoot = await makeAddTree();
  const humanBefore = await readFile(join(humanRoot, 'mockups.json'));
  const humanDry = await runCatalog(humanRoot, [...ADD_THEME_ARGS, '--dry-run']);
  assert.equal(humanDry.code, 0, `${humanDry.stdout}\n${humanDry.stderr}`);
  const humanResult = JSON.parse(humanDry.stdout);
  assert.equal(humanResult.entry.folder, 'demo_ui');
  assert.equal(humanResult.written, false);
  assert.deepEqual(await readFile(join(humanRoot, 'mockups.json')), humanBefore);

  const dryRoot = await makeVariantTree();
  const dryBefore = await readFile(join(dryRoot, 'mockups.json'));
  const dry = await runCatalog(dryRoot, ['add', '--folder', 'demo_ui', '--page', 'dark-mode.html', '--dry-run', '--json']);
  assert.equal(dry.code, 0, `${dry.stdout}\n${dry.stderr}`);
  const dryResult = JSON.parse(dry.stdout);
  assert.deepEqual(await readFile(join(dryRoot, 'mockups.json')), dryBefore);
  assert.deepEqual(await tempLeftovers(dryRoot), []);

  const realRoot = await makeVariantTree();
  const real = await runCatalog(realRoot, ['add', '--folder', 'demo_ui', '--page', 'dark-mode.html', '--json']);
  assert.equal(real.code, 0, `${real.stdout}\n${real.stderr}`);
  const realResult = JSON.parse(real.stdout);
  assert.deepEqual(
    stripKeys(dryResult, ['dryRun', 'written']),
    stripKeys(realResult, ['dryRun', 'written']),
  );
  assert.deepEqual(dryResult.page, realResult.page);
  assert.deepEqual(dryResult.pages, realResult.pages);
});

test('plan02 parity: scaffold dry/real JSON parity, human dry-run skeleton, force dry-run writes nothing', async () => {
  const dryRoot = await makeScaffoldTree();
  const dry = await runCatalog(dryRoot, [...SCAFFOLD_ARGS, '--dry-run', '--json']);
  assert.equal(dry.code, 0, `${dry.stdout}\n${dry.stderr}`);
  const dryResult = JSON.parse(dry.stdout);
  assert.equal(existsSync(join(dryRoot, 'demo_ui', 'README.md')), false);

  const realRoot = await makeScaffoldTree();
  const real = await runCatalog(realRoot, [...SCAFFOLD_ARGS, '--json']);
  assert.equal(real.code, 0, `${real.stdout}\n${real.stderr}`);
  const realResult = JSON.parse(real.stdout);
  assert.deepEqual(
    stripKeys(dryResult, ['dryRun', 'written', 'forced']),
    stripKeys(realResult, ['dryRun', 'written', 'forced']),
  );
  assert.ok(existsSync(join(realRoot, 'demo_ui', 'README.md')));

  const humanRoot = await makeScaffoldTree();
  const humanDry = await runCatalog(humanRoot, [...SCAFFOLD_ARGS, '--dry-run']);
  assert.equal(humanDry.code, 0, `${humanDry.stdout}\n${humanDry.stderr}`);
  assert.ok(humanDry.stdout.includes('# Demo'));
  assert.ok(humanDry.stdout.includes('TODO(author):'));
  assert.equal(existsSync(join(humanRoot, 'demo_ui', 'README.md')), false);

  const forcedRoot = await makeScaffoldTree();
  await write(forcedRoot, 'demo_ui/README.md', 'sentinel\n');
  const forcedDry = await runCatalog(forcedRoot, [...SCAFFOLD_ARGS, '--force', '--dry-run', '--json']);
  assert.equal(forcedDry.code, 0, `${forcedDry.stdout}\n${forcedDry.stderr}`);
  assert.equal(JSON.parse(forcedDry.stdout).written, false);
  assert.equal(await readFile(join(forcedRoot, 'demo_ui', 'README.md'), 'utf8'), 'sentinel\n');
});

async function makeSkeletonTree() {
  const skeleton = renderScaffold({
    title: 'Demo',
    folder: 'demo_ui',
    prompt: 'Generate a demo thing.',
    reconstructed: false,
    scan: { pages: ['index.html'], references: ['demo_ui/references/pic.jpg'] },
  });
  const otherSkeleton = renderScaffold({
    title: 'Other',
    folder: 'other_ui',
    prompt: 'Generate an other thing.',
    reconstructed: false,
    scan: { pages: ['index.html'], references: [] },
  });
  const entries = [
    entryFixture({ references: ['demo_ui/references/pic.jpg'] }),
    entryFixture({
      id: 'other_ui', folder: 'other_ui', title: 'Other',
      prompt: 'Generate an other thing.', order: 2,
    }),
    entryFixture({
      id: 'seed_ui', folder: 'seed_ui', title: 'Seed', status: 'seed',
      pages: [], references: ['seed_ui/references/pic.jpg'], order: 3,
    }),
  ];
  const root = await treeFor(
    {
      'demo_ui/index.html': HTML,
      'demo_ui/references/pic.jpg': 'x',
      'demo_ui/README.md': skeleton,
      'other_ui/index.html': HTML,
      'other_ui/README.md': fillTodoLines(otherSkeleton),
      'seed_ui/references/pic.jpg': 'x',
      'seed_ui/README.md': 'TODO(author): later\n',
    },
    entries,
  );
  return { root, entries, skeleton, count: skeleton.split('TODO(author):').length - 1 };
}

test('plan02 DOCS-02: exactly one warn per affected README with the exact count; seeds and filled READMEs silent', async () => {
  const { root, count } = await makeSkeletonTree();
  assert.ok(count > 0);
  const { findings } = await collectFindings(root);
  const docs02 = findings.filter((f) => f.code === 'DOCS-02-scaffold-marker');
  assert.equal(docs02.length, 1, JSON.stringify(docs02));
  assert.equal(docs02[0].level, 'warn');
  assert.ok(docs02[0].message.includes(String(count)), docs02[0].message);
  assert.ok(docs02[0].message.includes('demo_ui/README.md'), docs02[0].message);
  assert.equal(docs02[0].path, 'demo_ui/README.md');
  assert.ok(!docs02.some((f) => f.message.includes('seed_ui')));
  assert.ok(!docs02.some((f) => f.message.includes('other_ui')));
});

test('plan02 DOCS-02: missing README live theme gets DOCS-01-missing-readme and no DOCS-02', async () => {
  const root = await treeFor(
    { 'ghost_ui/index.html': HTML },
    [entryFixture({ id: 'ghost_ui', folder: 'ghost_ui', title: 'Ghost', prompt: 'Generate a ghost thing.' })],
  );
  const { findings } = await collectFindings(root);
  assert.ok(findings.some((f) => f.code === 'DOCS-01-missing-readme' && f.message.includes('ghost_ui')));
  assert.ok(!findings.some((f) => f.code === 'DOCS-02-scaffold-marker'));
});

test('plan02 Phase 7 tolerance: skeleton parses to zero candidates and indexes as CMP-less coverage', async () => {
  const scan = { pages: ['index.html'], references: ['demo_ui/references/pic.jpg'] };
  for (const reconstructed of [true, false]) {
    const text = renderScaffold({
      title: 'Demo', folder: 'demo_ui', prompt: 'Generate a demo thing.', reconstructed, scan,
    });
    assert.deepEqual(parseReadmeComponents(text), { entries: [], candidateCount: 0, failures: [] });
  }

  const { root, entries } = await makeSkeletonTree();
  const manifest = manifestFixture(entries);
  const { findings } = await collectFindings(root);
  assert.deepEqual(findings.filter((f) => f.code.startsWith('COMPONENT-')), []);

  const corpus = await loadComponentCorpus(root, manifest);
  const index = buildComponentIndex(manifest, corpus);
  assert.equal(index.coverage.themes.demo_ui.readmeEntries, 0);
  assert.ok(index.components.every((c) => c.folder !== 'demo_ui'));
});

async function makeFilledTree({ skeletonReconstructed = false, manifestReconstructed, manifestPrompt } = {}) {
  const skeleton = renderScaffold({
    title: 'Demo',
    folder: 'demo_ui',
    prompt: 'Generate a demo thing.',
    reconstructed: skeletonReconstructed,
    scan: { pages: ['index.html'], references: ['demo_ui/references/pic.jpg'] },
  });
  const entry = entryFixture({
    prompt: manifestPrompt ?? 'Generate a demo thing.',
    prompt_reconstructed: manifestReconstructed ?? skeletonReconstructed,
    references: ['demo_ui/references/pic.jpg'],
  });
  return treeFor(
    {
      'demo_ui/index.html': HTML,
      'demo_ui/references/pic.jpg': 'x',
      'demo_ui/README.md': fillTodoLines(skeleton),
    },
    [entry],
  );
}

test('plan02 house contract: filled skeleton passes all house checks (verbatim and reconstructed)', async () => {
  for (const skeletonReconstructed of [false, true]) {
    const root = await makeFilledTree({ skeletonReconstructed });
    const { findings } = await collectFindings(root);
    const errors = findings.filter((f) => f.level === 'error');
    assert.deepEqual(errors, [], `reconstructed=${skeletonReconstructed}: ${JSON.stringify(errors)}`);
    assert.deepEqual(findings.filter((f) => f.code.startsWith('DOCS-01')), []);
  }
});

test('plan02 house contract: prompt mismatch and marker mismatch surface DOCS-01 errors', async () => {
  const mismatchRoot = await makeFilledTree({ manifestPrompt: 'Generate a demo thing!' });
  const mismatch = await collectFindings(mismatchRoot);
  const promptHits = mismatch.findings.filter((f) => f.code === 'DOCS-01-prompt-mismatch');
  assert.equal(promptHits.length, 1);
  assert.equal(promptHits[0].level, 'error');

  const mislabeledRoot = await makeFilledTree({ skeletonReconstructed: true, manifestReconstructed: false });
  const mislabeled = await collectFindings(mislabeledRoot);
  const labelHits = mislabeled.findings.filter((f) => f.code === 'DOCS-01-prompt-mislabeled');
  assert.equal(labelHits.length, 1);
  assert.equal(labelHits[0].level, 'error');
});

test('plan02 scan edges: variants.html excluded by name, carrier by marker, dotfile excluded, INDEX.md derived in sorted position', async () => {
  const root = await makeRoot();
  await write(root, 'demo_ui/index.html', HTML);
  await write(root, 'demo_ui/variants.html', '<p>hand-written listing, no marker</p>\n');
  await write(root, 'demo_ui/notes.html', `<!-- ${GENERATED_MARK} -->\n<p>generated</p>\n`);
  await write(root, 'demo_ui/.hidden.html', HTML);
  await write(root, 'demo_ui/references/INDEX.md', 'index\n');
  await write(root, 'demo_ui/references/pic.jpg', 'x');

  const scan = await scanThemeFolder(root, 'demo_ui');
  assert.deepEqual(scan.pages, ['index.html']);
  assert.deepEqual(scan.references, [
    'demo_ui/references/INDEX.md',
    'demo_ui/references/pic.jpg',
  ]);
});

test('plan02 scan edges: symlinked .html excluded from derivation', async (t) => {
  const root = await makeRoot();
  await write(root, 'demo_ui/index.html', HTML);
  try {
    await symlink(join(root, 'demo_ui', 'index.html'), join(root, 'demo_ui', 'linked.html'), 'file');
  } catch {
    t.skip('symlink creation unavailable on this host');
    return;
  }
  const scan = await scanThemeFolder(root, 'demo_ui');
  assert.deepEqual(scan.pages, ['index.html']);
});

test('plan02 variant references are append-only: existing order preserved, new paths appended', async () => {
  const root = await treeFor(
    {
      'demo_ui/index.html': HTML,
      'demo_ui/dark-mode.html': HTML,
      'demo_ui/references/b.jpg': 'x',
      'demo_ui/references/a.jpg': 'x',
    },
    [entryFixture({ references: ['demo_ui/references/b.jpg'] })],
  );
  const run = await runCatalog(root, ['add', '--folder', 'demo_ui', '--page', 'dark-mode.html']);
  assert.equal(run.code, 0, `${run.stdout}\n${run.stderr}`);
  const manifest = JSON.parse(await readFile(join(root, 'mockups.json'), 'utf8'));
  assert.deepEqual(manifest.mockups[0].references, [
    'demo_ui/references/b.jpg',
    'demo_ui/references/a.jpg',
  ]);
});

test('plan02 code-review fixes: scaffold title must be non-empty single-line; empty label/variant refused; scan folder guard', async () => {
  const root = await makeScaffoldTree();
  const scaffoldWithTitle = (title) => [
    'scaffold', '--folder', 'demo_ui', '--title', title, '--verbatim',
    '--prompt', 'Generate a demo thing.',
  ];
  await expectRefusal(root, scaffoldWithTitle(''), 2, /--title is required for scaffold/);
  await expectRefusal(root, scaffoldWithTitle('Bad\nTitle'), 2, /--title must be a non-empty single-line string/);
  assert.equal(existsSync(join(root, 'demo_ui', 'README.md')), false);

  const baseOpts = {
    folder: 'demo_ui', title: 'Demo', prompt: 'Generate a demo thing.',
    reconstructed: false, palette: ['#111318'],
  };
  assert.throws(
    () => buildThemeEntry(manifestFixture([]), { pages: ['index.html'], references: [] }, { ...baseOpts, label: '' }),
    (err) => err instanceof UsageError && /--label/.test(err.message),
  );
  assert.throws(
    () => buildThemeEntry(manifestFixture([]), { pages: ['index.html'], references: [] }, { ...baseOpts, variant: '  ' }),
    (err) => err instanceof UsageError && /--variant/.test(err.message),
  );
  assert.throws(
    () => applyVariantAdd(
      manifestFixture([entryFixture()]),
      { pages: ['index.html', 'dark-mode.html'], references: [] },
      { folder: 'demo_ui', page: 'dark-mode.html', variant: '' },
    ),
    (err) => err instanceof UsageError && /--variant/.test(err.message),
  );

  await assert.rejects(scanThemeFolder(root, '../escape_ui'), (err) => {
    assert.ok(err instanceof UsageError);
    assert.match(err.message, /does not match the theme folder rule/);
    return true;
  });
});
