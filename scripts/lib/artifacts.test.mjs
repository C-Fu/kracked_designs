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
import { buildComponentIndex, loadComponentCorpus } from './components.mjs';
import { loadManifest } from './manifest.mjs';
import { loadReadmeCorpus } from './reader.mjs';
import { loadThemes, liveThemeFolders } from './themes.mjs';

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

/** Complete token set: passes the grammars and every contrast pair. */
const FIXTURE_TOKENS = Object.freeze({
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
});

/** A themeFile covering the manifest's live folders, default first. */
function themeFixture(manifest) {
  const live = manifest.mockups.filter((e) => e.status !== 'seed' && e.pages.length > 0).map((e) => e.folder);
  return { defaultTheme: live[0], themes: Object.fromEntries(live.map((key) => [key, FIXTURE_TOKENS])) };
}

async function writeFakeExpected(root) {
  await write(root, 'index.html', FAKE_RENDER['index.html']);
  await write(root, 'catalogue.json', FAKE_RENDER['catalogue.json']);
}

async function makeCliTree() {
  const root = await tempRoot();
  const manifest = { schemaVersion: 1, mockups: [entry()] };
  await write(root, 'mockups.json', JSON.stringify(manifest, null, 2));
  await write(
    root,
    'themes.json',
    JSON.stringify({ defaultTheme: 'demo_ui', themes: { demo_ui: FIXTURE_TOKENS } }, null, 2) + '\n',
  );
  await write(root, 'planned-themes.json', JSON.stringify({ schemaVersion: 1, planned: [] }, null, 2) + '\n');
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

test('expected set is roots then variants with string renders (D-10, D-13)', () => {
  const manifest = { schemaVersion: 1, mockups: [entry()] };
  const fixtureIndex = buildComponentIndex(manifest, { readmeTexts: {}, pageTexts: {} });
  const artifacts = expectedArtifacts(manifest, fixtureIndex, {}, themeFixture(manifest));
  assert.deepEqual(artifacts.map((a) => a.path), [
    'index.html',
    'catalogue.json',
    'components.json',
    'components.html',
    'theme-preview.html',
    'upcoming.html',
    'atlas.html',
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
    expectedArtifacts(withSeed, fixtureIndex).map((a) => a.path),
    ['index.html', 'catalogue.json', 'components.json', 'components.html', 'theme-preview.html', 'upcoming.html', 'atlas.html', 'demo_ui/variants.html'],
  );
  // The catalogue/components renders fail loud without an index (no silent empty index).
  const withoutIndex = expectedArtifacts(manifest);
  assert.deepEqual(withoutIndex.map((a) => a.path), artifacts.map((a) => a.path));
  for (const path of ['catalogue.json', 'components.json', 'components.html']) {
    const artifact = withoutIndex.find((a) => a.path === path);
    assert.throws(() => artifact.render(manifest), /components index/);
  }
  // The theme preview fails loud without a theme file, at render time only.
  const themePreview = withoutIndex.find((a) => a.path === 'theme-preview.html');
  assert.throws(() => themePreview.render(manifest), /theme file/);
  // The atlas requires themes.json exactly like the preview requires one theme
  // file; the failure is the engine's named error, never a raw TypeError.
  const atlas = withoutIndex.find((a) => a.path === 'atlas.html');
  assert.throws(() => atlas.render(manifest), (err) => err.code === 'theme-missing');
});

test('the readme corpus reaches the variants render closure and leaves both JSON envelopes deep-equal (D-07)', () => {
  const manifest = { schemaVersion: 1, mockups: [entry()] };
  const fixtureIndex = buildComponentIndex(manifest, { readmeTexts: {}, pageTexts: {} });
  const readmes = { demo_ui: '# Demo\n\n## Original Prompt\n\n> prompt text\n' };
  const before = expectedArtifacts(manifest, fixtureIndex, {}, themeFixture(manifest));
  const after = expectedArtifacts(manifest, fixtureIndex, readmes, themeFixture(manifest));
  assert.deepEqual(after.map((a) => a.path), before.map((a) => a.path));

  const variants = after.find((a) => a.path === 'demo_ui/variants.html').render(manifest);
  assert.ok(variants.includes('<template data-readme="demo_ui"'), 'variants bakes its theme README');
  assert.ok(variants.includes('id="original-prompt"'), 'template carries rendered heading ids');

  for (const path of ['catalogue.json', 'components.json']) {
    assert.equal(
      after.find((a) => a.path === path).render(manifest),
      before.find((a) => a.path === path).render(manifest),
      `${path} is untouched by the README corpus`,
    );
  }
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
  await write(root, 'theme-preview.html', '<p>x</p>\n');
  await write(root, 'notes.txt', 'hello\n');
  await write(root, 'mockups.json', '{}\n');
  const findings = await checkArtifacts(root, fakeArtifacts(), {});
  assert.deepEqual(findings, [
    { path: 'components.html', kind: 'orphaned' },
    { path: 'components.json', kind: 'orphaned' },
    { path: 'seed_ui/variants.html', kind: 'orphaned' },
    { path: 'theme-preview.html', kind: 'orphaned' },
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
  assert.ok(first.stdout.includes('components.json'));
  assert.ok(first.stdout.includes('components.html'));
  assert.ok(first.stdout.includes('theme-preview.html'));
  assert.ok(first.stdout.includes('atlas.html'));
  assert.ok(first.stdout.includes('demo_ui/variants.html'));
  const index1 = await readFile(join(root, 'index.html'));
  const catalogue1 = await readFile(join(root, 'catalogue.json'));
  const componentsJson1 = await readFile(join(root, 'components.json'));
  const componentsHtml1 = await readFile(join(root, 'components.html'));
  const themePreview1 = await readFile(join(root, 'theme-preview.html'));
  const variants1 = await readFile(join(root, 'demo_ui', 'variants.html'));
  assert.equal(sha(index1).length, 64);

  await runCli(root, 'generate');
  const index2 = await readFile(join(root, 'index.html'));
  const catalogue2 = await readFile(join(root, 'catalogue.json'));
  const componentsJson2 = await readFile(join(root, 'components.json'));
  const componentsHtml2 = await readFile(join(root, 'components.html'));
  const themePreview2 = await readFile(join(root, 'theme-preview.html'));
  const variants2 = await readFile(join(root, 'demo_ui', 'variants.html'));
  assert.ok(index1.equals(index2));
  assert.ok(catalogue1.equals(catalogue2));
  assert.ok(componentsJson1.equals(componentsJson2));
  assert.ok(componentsHtml1.equals(componentsHtml2));
  assert.ok(themePreview1.equals(themePreview2));
  assert.ok(variants1.equals(variants2));
  assert.equal(sha(catalogue1), sha(catalogue2));
  assert.ok(componentsJson1.length > 0 && componentsHtml1.length > 0);

  assert.deepEqual((await readdir(root)).sort(), [
    'atlas.html',
    'catalogue.json',
    'components.html',
    'components.json',
    'demo_ui',
    'index.html',
    'mockups.json',
    'planned-themes.json',
    'theme-preview.html',
    'themes.json',
    'upcoming.html',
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
  assert.ok(lines.some((l) => l.includes('stale') && l.includes('theme-preview.html')), 'theme-preview.html stale line');
  // The edited title reaches the atlas card, so the atlas is stale too.
  assert.ok(lines.some((l) => l.includes('stale') && l.includes('atlas.html')), 'atlas.html stale line');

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
  await write(root, 'seed_ui/variants.html', '<p>x</p>\n');
  const orphaned = await runCheck(root);
  assert.equal(orphaned.code, 1);
  assert.ok(orphaned.out.includes('orphaned') && orphaned.out.includes('seed_ui/variants.html'));

  await runCli(root, 'generate');
  assert.ok(existsSync(join(root, 'seed_ui', 'variants.html')), 'plain generate does not delete orphans');
  const stillOrphaned = await runCheck(root);
  assert.equal(stillOrphaned.code, 1);
  assert.ok(stillOrphaned.out.includes('orphaned') && stillOrphaned.out.includes('seed_ui/variants.html'));
});

test('cross-page invariant: all HTML artifacts bake their reachable set and both JSON envelopes equal the committed bytes', async () => {
  const repoRoot = join(here, '..', '..');
  const manifest = await loadManifest(repoRoot);
  const corpus = await loadComponentCorpus(repoRoot, manifest);
  const componentsIndex = buildComponentIndex(manifest, corpus);
  const readmes = await loadReadmeCorpus(repoRoot, manifest, corpus.readmeTexts);
  const themeFile = await loadThemes(repoRoot);
  const artifacts = expectedArtifacts(manifest, componentsIndex, readmes, themeFile);

  const pages = artifacts.filter((a) => a.path.endsWith('.html'));
  assert.equal(pages.length, artifacts.length - 2, 'every artifact except the two JSON envelopes is an HTML page');

  for (const artifact of pages) {
    const html = artifact.render(manifest);
    const classicScripts = [...html.matchAll(/<script>/g)].length;
    const templateKeys = [...html.matchAll(/<template data-readme="([^"]+)"/g)].map((m) => m[1]);
    const anchorKeys = new Set([...html.matchAll(/<a [^>]*data-readme="([^"]+)"/g)].map((m) => m[1]));
    if (artifact.path === 'index.html') {
      assert.equal(classicScripts, 2, 'root: reader + catalogue');
      assert.equal(templateKeys.length, Object.keys(readmes).length, 'root bakes the whole README corpus');
    } else if (artifact.path === 'components.html') {
      assert.equal(classicScripts, 2, 'components: reader + filter');
      assert.equal(templateKeys.length, liveThemeFolders(manifest).length, 'components bakes one README per live theme');
    } else if (artifact.path === 'theme-preview.html') {
      assert.equal(classicScripts, 2, 'theme-preview: pre-paint head + route');
      assert.equal(templateKeys.length, 0, 'theme-preview bakes no READMEs');
    } else if (artifact.path === 'upcoming.html') {
      assert.equal(classicScripts, templateKeys.length === 0 ? 0 : 1, 'upcoming: reader only when it has a markdown link to enhance');
      for (const key of templateKeys) assert.equal(key, 'references', 'upcoming bakes only the reference index');
    } else if (artifact.path === 'atlas.html') {
      assert.equal(classicScripts, 0, 'atlas: no script in this phase');
      assert.equal(templateKeys.length, 0, 'atlas bakes no READMEs');
    } else {
      assert.equal(classicScripts, 1, `${artifact.path}: reader only`);
      assert.equal(templateKeys.length, 1, `${artifact.path} bakes its theme README`);
    }
    assert.deepEqual(
      [...anchorKeys].sort(),
      [...templateKeys].sort(),
      `${artifact.path}: data-readme anchors are exactly the baked templates`,
    );
  }

  for (const path of ['catalogue.json', 'components.json']) {
    const rendered = artifacts.find((a) => a.path === path).render(manifest);
    const committed = await readFile(join(repoRoot, path), 'utf8');
    assert.equal(rendered, committed, `${path} rendered bytes equal the committed file`);
  }
});
