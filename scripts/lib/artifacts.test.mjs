import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

import { expectedArtifacts, checkArtifacts, writeArtifacts } from './artifacts.mjs';

const execFileAsync = promisify(execFile);
const here = dirname(fileURLToPath(import.meta.url));
const catalogPath = join(here, '..', 'catalog.mjs');

const temps = [];

after(async () => {
  for (const t of temps) await rm(t, { recursive: true, force: true });
});

function sha(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

async function tempRoot() {
  const root = await mkdtemp(join(tmpdir(), 'kracked-art-'));
  temps.push(root);
  return root;
}

async function write(root, rel, content) {
  const full = join(root, rel);
  await mkdir(dirname(full), { recursive: true });
  await writeFile(full, content);
}

/** Minimal valid entry (full manifest shape incl. page variant), overridable. */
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

const FAKE_RENDER = { 'index.html': 'A\n', 'catalogue.json': 'B\n' };
function fakeArtifacts() {
  return [
    { path: 'index.html', render: () => FAKE_RENDER['index.html'] },
    { path: 'catalogue.json', render: () => FAKE_RENDER['catalogue.json'] },
  ];
}

async function writeFakeExpected(root) {
  await write(root, 'index.html', FAKE_RENDER['index.html']);
  await write(root, 'catalogue.json', FAKE_RENDER['catalogue.json']);
}

async function makeCliTree() {
  const root = await tempRoot();
  const manifest = { schemaVersion: 1, mockups: [entry()] };
  await write(root, 'mockups.json', JSON.stringify(manifest, null, 2));
  return root;
}

function runCli(root, ...args) {
  return execFileAsync(process.execPath, [catalogPath, ...args], { cwd: root });
}

async function runCheck(root) {
  try {
    const { stdout, stderr } = await runCli(root, 'generate', '--check');
    return { code: 0, out: `${stdout}${stderr}` };
  } catch (err) {
    return { code: err.code, out: `${err.stdout ?? ''}${err.stderr ?? ''}` };
  }
}

test('expected set is index.html then catalogue.json with string renders (D-10, D-13)', () => {
  const manifest = { schemaVersion: 1, mockups: [entry()] };
  const artifacts = expectedArtifacts(manifest);
  assert.deepEqual(artifacts.map((a) => a.path), [
    'index.html',
    'catalogue.json',
    'demo_ui/variants.html',
  ]);
  for (const artifact of artifacts) {
    assert.equal(typeof artifact.render, 'function');
    assert.equal(typeof artifact.render(manifest), 'string');
    assert.ok(artifact.render(manifest).length > 0);
  }
  const withSeed = {
    schemaVersion: 1,
    mockups: [
      entry(),
      entry({ id: 'seed_ui', folder: 'seed_ui', status: 'seed', pages: [] }),
    ],
  };
  assert.deepEqual(
    expectedArtifacts(withSeed).map((a) => a.path),
    ['index.html', 'catalogue.json', 'demo_ui/variants.html'],
  );
});

test('clean expected set yields zero findings', async () => {
  const root = await tempRoot();
  await writeFakeExpected(root);
  assert.deepEqual(await checkArtifacts(root, fakeArtifacts(), {}), []);
});

test('stale bytes are named stale (D-12)', async () => {
  const root = await tempRoot();
  await writeFakeExpected(root);
  await write(root, 'catalogue.json', 'wrong\n');
  assert.deepEqual(await checkArtifacts(root, fakeArtifacts(), {}), [
    { path: 'catalogue.json', kind: 'stale' },
  ]);
});

test('absent bytes are named missing, never stale (D-12)', async () => {
  const root = await tempRoot();
  await write(root, 'index.html', FAKE_RENDER['index.html']);
  assert.deepEqual(await checkArtifacts(root, fakeArtifacts(), {}), [
    { path: 'catalogue.json', kind: 'missing' },
  ]);
});

test('orphans are named from known locations only; scan is bounded (D-11, A2)', async () => {
  const root = await tempRoot();
  await writeFakeExpected(root);
  await write(root, 'components.json', '{}\n');
  await write(root, 'components.html', '<p>x</p>\n');
  await write(root, 'seed_ui/variants.html', '<p>x</p>\n');
  await write(root, 'notes.txt', 'hello\n');
  await write(root, 'mockups.json', '{}\n');
  const findings = await checkArtifacts(root, fakeArtifacts(), {});
  assert.deepEqual(findings, [
    { path: 'components.html', kind: 'orphaned' },
    { path: 'components.json', kind: 'orphaned' },
    { path: 'seed_ui/variants.html', kind: 'orphaned' },
  ]);
  assert.ok(!findings.some((f) => f.path === 'notes.txt' || f.path === 'mockups.json'));
});

test('findings order: expected-set in map order, then orphans sorted (D-12)', async () => {
  const root = await tempRoot();
  await write(root, 'index.html', 'wrong\n');
  await write(root, 'catalogue.json', 'wrong\n');
  await write(root, 'components.json', '{}\n');
  await write(root, 'components.html', '<p>x</p>\n');
  assert.deepEqual(await checkArtifacts(root, fakeArtifacts(), {}), [
    { path: 'index.html', kind: 'stale' },
    { path: 'catalogue.json', kind: 'stale' },
    { path: 'components.html', kind: 'orphaned' },
    { path: 'components.json', kind: 'orphaned' },
  ]);
});

test('empty expected set on an empty dir yields zero findings', async () => {
  const root = await tempRoot();
  assert.deepEqual(await checkArtifacts(root, [], {}), []);
});

test('writeArtifacts writes verbatim bytes and creates parent dirs (Pitfall 8)', async () => {
  const root = await tempRoot();
  const render = () => 'a\r\nb\n';
  const written = await writeArtifacts(root, [{ path: 'sub/x.json', render }], {});
  assert.deepEqual(written, ['sub/x.json']);
  const bytes = await readFile(join(root, 'sub', 'x.json'));
  assert.ok(bytes.equals(Buffer.from(render(), 'utf8')));
});

test('CLI generate twice is byte-identical and creates nothing else (D-14, D-16)', async () => {
  const root = await makeCliTree();
  const first = await runCli(root, 'generate');
  assert.ok(first.stdout.includes('index.html'));
  assert.ok(first.stdout.includes('catalogue.json'));
  assert.ok(first.stdout.includes('demo_ui/variants.html'));
  const index1 = await readFile(join(root, 'index.html'));
  const catalogue1 = await readFile(join(root, 'catalogue.json'));
  const variants1 = await readFile(join(root, 'demo_ui', 'variants.html'));
  assert.equal(sha(index1).length, 64);

  await runCli(root, 'generate');
  const index2 = await readFile(join(root, 'index.html'));
  const catalogue2 = await readFile(join(root, 'catalogue.json'));
  const variants2 = await readFile(join(root, 'demo_ui', 'variants.html'));
  assert.ok(index1.equals(index2));
  assert.ok(catalogue1.equals(catalogue2));
  assert.ok(variants1.equals(variants2));
  assert.equal(sha(catalogue1), sha(catalogue2));

  assert.deepEqual((await readdir(root)).sort(), [
    'catalogue.json',
    'demo_ui',
    'index.html',
    'mockups.json',
  ]);
});

test('CLI edit without generate fails --check naming both stale; generate restores 0 (D-16)', async () => {
  const root = await makeCliTree();
  await runCli(root, 'generate');

  const manifestPath = join(root, 'mockups.json');
  const edited = JSON.parse(await readFile(manifestPath, 'utf8'));
  edited.mockups[0].title = 'Edited Title';
  await writeFile(manifestPath, JSON.stringify(edited, null, 2));

  const stale = await runCheck(root);
  assert.equal(stale.code, 1);
  const lines = stale.out.split('\n');
  assert.ok(lines.some((l) => l.includes('stale') && l.includes('index.html')), 'index.html stale line');
  assert.ok(lines.some((l) => l.includes('stale') && l.includes('catalogue.json')), 'catalogue.json stale line');

  await runCli(root, 'generate');
  const clean = await runCheck(root);
  assert.equal(clean.code, 0);
  assert.ok(clean.out.includes('index.html') && clean.out.includes('catalogue.json'));
  assert.ok(clean.out.includes('up to date'));
});

test('CLI names missing and orphaned; plain generate leaves orphans in place (A3)', async () => {
  const root = await makeCliTree();
  await runCli(root, 'generate');

  await rm(join(root, 'catalogue.json'));
  const missing = await runCheck(root);
  assert.equal(missing.code, 1);
  assert.ok(missing.out.includes('missing') && missing.out.includes('catalogue.json'));

  await runCli(root, 'generate');
  await write(root, 'components.json', '{}\n');
  const orphaned = await runCheck(root);
  assert.equal(orphaned.code, 1);
  assert.ok(orphaned.out.includes('orphaned') && orphaned.out.includes('components.json'));

  await runCli(root, 'generate');
  assert.ok(existsSync(join(root, 'components.json')), 'plain generate does not delete orphans');
  const stillOrphaned = await runCheck(root);
  assert.equal(stillOrphaned.code, 1);
  assert.ok(stillOrphaned.out.includes('orphaned') && stillOrphaned.out.includes('components.json'));
});
