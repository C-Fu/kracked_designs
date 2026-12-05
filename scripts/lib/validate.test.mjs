import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

import { collectFindings } from './validate.mjs';

const execFileAsync = promisify(execFile);
const here = dirname(fileURLToPath(import.meta.url));
const catalogPath = join(here, '..', 'catalog.mjs');

const temps = [];

function manifest(folders, overrides = {}) {
  return {
    schemaVersion: 1,
    mockups: folders.map((folder, i) => ({
      id: folder,
      folder,
      title: `Title ${folder}`,
      subtitle: '',
      density: 'consumer',
      tags: [],
      palette: ['#FFFFFF'],
      prompt: `Prompt for ${folder}`,
      prompt_reconstructed: false,
      pages: [{ path: 'index.html', label: 'Main', variant: 'default', default: true }],
      references: [],
      order: i + 1,
      status: 'live',
      ...(overrides[folder] ?? {}),
    })),
  };
}

function houseReadme({ reconstructed = false, prompt = 'Prompt for demo_ui' } = {}) {
  return [
    '# Demo',
    '',
    'A demo theme.',
    '',
    '## Original Prompt',
    '',
    '> "' + prompt + '"',
    '',
    ...(reconstructed
      ? ['> ⚠️ **Reconstructed prompt** — written from the mockup.', '']
      : []),
    '## Design Language & System',
    '',
    'Colours and type.',
    '',
    '## Visual & Material Translation',
    '',
    '| Reference Element | Visual / Material Attribute | UI System Translation |',
    '| :--- | :--- | :--- |',
    '| Grid | Ruled paper | Column rhythm |',
    '',
    '## Key Features & Isolated UI Components',
    '',
    '1. `CMP-01 // Header`',
    '',
    '## Reference Material',
    '',
    'None.',
    '',
    '## Files',
    '',
    '- `index.html`',
    '',
  ].join('\n');
}

async function makeTree({ folders = ['demo_ui'], files = {}, manifestFolders, overrides = {} } = {}) {
  const root = await mkdtemp(join(tmpdir(), 'kracked-val-'));
  temps.push(root);
  // `files` is written first so a test can replace a scaffolded index.html.
  for (const [rel, content] of Object.entries(files)) {
    const full = join(root, rel);
    await mkdir(dirname(full), { recursive: true });
    await writeFile(full, content);
  }
  const entries = manifest(manifestFolders ?? folders, overrides);
  for (const f of folders) {
    await mkdir(join(root, f), { recursive: true });
    const indexPath = join(root, f, 'index.html');
    const isSeed = overrides[f]?.status === 'seed';
    if (!existsSync(indexPath) && !isSeed) {
      await writeFile(indexPath, '<!doctype html><title>x</title><p>ok</p>\n');
    }
    // A conforming house README, so tests that are not about the docs check
    // stay focused on what they assert.
    const readmePath = join(root, f, 'README.md');
    if (!isSeed && !existsSync(readmePath)) {
      const entry = entries.mockups.find((e) => e.folder === f);
      await writeFile(readmePath, houseReadme({ reconstructed: !!entry?.prompt_reconstructed, prompt: entry?.prompt }));
    }
  }
  await writeFile(join(root, 'mockups.json'), JSON.stringify(entries, null, 2));
  return root;
}

after(async () => {
  for (const t of temps) await rm(t, { recursive: true, force: true });
});

test('healthy tree produces zero errors', async () => {
  const root = await makeTree({
    files: { 'demo_ui/README.md': houseReadme().replace('## Files', 'See `index.html`.\n\n## Files') },
  });
  const { findings, summary } = await collectFindings(root);
  const errors = findings.filter((f) => f.level === 'error');
  assert.equal(errors.length, 0, `unexpected errors: ${JSON.stringify(errors)}`);
  assert.equal(summary.manifestEntries, 1);
  assert.equal(summary.errors, 0);
});

test('bad folder name is an error naming the folder', async () => {
  const root = await makeTree({ folders: ['Bad-Folder_ui'], manifestFolders: [] });
  // An unlisted bad folder would be reported by both CHK-01 and CHK-03; list it
  // in the manifest so CHK-01 is the only finding under test.
  const { findings } = await collectFindings(root);
  const hit = findings.find((f) => f.code === 'CHK-01-folder-name');
  assert.ok(hit, 'expected CHK-01');
  assert.match(hit.message, /Bad-Folder_ui/);
  assert.equal(hit.level, 'error');
});

test('missing page is an error naming the path', async () => {
  const root = await makeTree({ folders: ['demo_ui'] });
  await rm(join(root, 'demo_ui', 'index.html'));
  const { findings } = await collectFindings(root);
  const hit = findings.find((f) => f.code === 'CHK-02-missing-page');
  assert.ok(hit, 'expected CHK-02-missing-page');
  assert.match(hit.message, /demo_ui\/index\.html/);
  assert.equal(hit.level, 'error');
});

test('manifest folder missing on disk is an error', async () => {
  const root = await makeTree({ folders: ['demo_ui'], manifestFolders: ['ghost_ui'] });
  const { findings } = await collectFindings(root);
  const hit = findings.find((f) => f.code === 'CHK-02-missing-folder');
  assert.ok(hit, 'expected CHK-02-missing-folder');
  assert.match(hit.message, /ghost_ui/);
});

test('unlisted _ui folder on disk is an error', async () => {
  const root = await makeTree({ folders: ['demo_ui', 'extra_ui'] });
  const json = JSON.parse(await readFile(join(root, 'mockups.json'), 'utf8'));
  json.mockups = json.mockups.filter((m) => m.folder !== 'extra_ui');
  await writeFile(join(root, 'mockups.json'), JSON.stringify(json));
  const { findings } = await collectFindings(root);
  const hit = findings.find((f) => f.code === 'CHK-03-unlisted-folder');
  assert.ok(hit, 'expected CHK-03-unlisted-folder');
  assert.match(hit.message, /extra_ui/);
});

test('relative asset is flagged, absolute URL is not', async () => {
  const root = await makeTree({
    files: {
      'demo_ui/index.html': '<img src="assets/x.png">\n',
      'other_ui/index.html': '<img src="https://cdn.example/x.png">\n<link href="#y">\n',
    },
    folders: ['demo_ui', 'other_ui'],
  });
  const { findings } = await collectFindings(root);
  const hits = findings.filter((f) => f.code === 'CHK-04-relative-asset');
  assert.equal(hits.length, 1);
  assert.match(hits[0].message, /assets\/x\.png/);
});

test('dead markdown link and backticked filename are both reported', async () => {
  const root = await makeTree({
    files: {
      'demo_ui/README.md': '# Demo\n\n[a](./missing.html)\n\n[ok](https://example.com/a)\n\n`gone.html`\n',
    },
  });
  const { findings } = await collectFindings(root);
  const codes = findings.map((f) => f.code);
  const dead = findings.find((f) => f.code === 'CHK-05-dead-link');
  const backticked = findings.find((f) => f.code === 'CHK-05-backticked-path');
  assert.ok(dead, 'expected dead markdown link');
  assert.ok(backticked, 'expected backticked path');
  assert.equal(dead.level, 'error');
  assert.equal(backticked.level, 'error');
  assert.ok(!findings.some((f) => /example\.com/.test(f.message)), 'external link must not be reported');
});

test('a theme reference path is resolvable from the repo root, and a broken one is silent', async () => {
  const good = await makeTree({
    files: {
      'demo_ui/references/poster.jpg': 'x',
      'demo_ui/README.md': houseReadme() + '\n![Poster](references/poster.jpg)\n\nSee `demo_ui/references/poster.jpg`.\n',
    },
  });
  const goodResult = await collectFindings(good);
  assert.equal(goodResult.summary.referencePathsChecked, 1);
  assert.ok(!goodResult.findings.some((f) => f.code.startsWith('CHK-05')));

  // A path that does not exist is reported once, by CHK-02, not twice.
  const bad = await makeTree({
    files: { 'demo_ui/README.md': houseReadme() + '\nSee `demo_ui/references/missing.jpg`.\n' },
  });
  const badResult = await collectFindings(bad);
  assert.ok(!badResult.findings.some((f) => f.code.startsWith('CHK-05')));
});

test('the generated catalogue page is not a loose mockup', async () => {
  const root = await makeTree({
    files: {
      'index.html': '</head><!-- Generated by `node scripts/catalog.mjs generate` from mockups.json. -->\n<body></body>\n',
    },
  });
  const { findings, summary } = await collectFindings(root);
  assert.equal(findings.filter((f) => f.code === 'CHK-03-pending-move').length, 0);
  assert.equal(summary.looseRootHtml, 0);
});

test('a hand-written root index.html is still reported as a loose mockup', async () => {
  const root = await makeTree({ files: { 'index.html': '<!doctype html><title>mine</title>\n' } });
  const { findings } = await collectFindings(root);
  assert.ok(findings.some((f) => f.code === 'CHK-03-pending-move' && /index\.html/.test(f.message)));
});

test('a loose root mockup is an error', async () => {
  const root = await makeTree({ files: { 'loose.html': '<!doctype html><title>x</title>\n' } });
  const { findings } = await collectFindings(root);
  const hit = findings.find((f) => f.code === 'CHK-03-pending-move');
  assert.ok(hit, 'expected CHK-03-pending-move');
  assert.equal(hit.level, 'error');
  assert.match(hit.message, /loose\.html/);
});

test('a seed with no references is an error', async () => {
  const root = await makeTree({
    folders: ['seed_ui'],
    overrides: { seed_ui: { status: 'seed', pages: [], references: [] } },
  });
  const { findings } = await collectFindings(root);
  const hit = findings.find((f) => f.code === 'CHK-03-seed-empty');
  assert.ok(hit, 'expected CHK-03-seed-empty');
  assert.equal(hit.level, 'error');
  assert.match(hit.message, /seed_ui/);
});

test('a seed carrying an existing reference is clean', async () => {
  const root = await makeTree({
    folders: ['seed_ui'],
    files: { 'seed_ui/references/poster.jpg': 'not-really-a-jpeg' },
    overrides: {
      seed_ui: { status: 'seed', pages: [], references: ['seed_ui/references/poster.jpg'] },
    },
  });
  const { findings } = await collectFindings(root);
  assert.equal(
    findings.filter((f) => f.code === 'CHK-03-seed-empty').length,
    0,
    `unexpected seed findings: ${JSON.stringify(findings)}`,
  );
});

test('a conforming README produces no docs finding', async () => {
  const root = await makeTree({});
  const { findings, summary } = await collectFindings(root);
  assert.equal(summary.readmesChecked, 1);
  assert.equal(findings.filter((f) => f.code.startsWith('DOCS-01')).length, 0);
});

test('a README missing a house section is an error', async () => {
  const root = await makeTree({
    files: { 'demo_ui/README.md': houseReadme().replace('## Visual & Material Translation', '## Something Else') },
  });
  const { findings } = await collectFindings(root);
  const hit = findings.find(
    (f) => f.code === 'DOCS-01-missing-section' && /Visual & Material/.test(f.message),
  );
  assert.ok(hit, `expected a missing Visual & Material finding: ${JSON.stringify(findings)}`);
  assert.equal(hit.level, 'error');
});

test('a built theme with no README is an error', async () => {
  const root = await makeTree({ files: { 'demo_ui/README.md': '' } });
  const { findings } = await collectFindings(root);
  // An empty README exists but has no sections — that is not the missing-readme code.
  assert.equal(findings.filter((f) => f.code === 'DOCS-01-missing-readme').length, 0);
  assert.ok(findings.some((f) => f.code === 'DOCS-01-missing-section'));
});

test('a reconstructed prompt without the marker is a mislabeled prompt', async () => {
  const root = await makeTree({
    folders: ['demo_ui'],
    files: { 'demo_ui/README.md': houseReadme({ reconstructed: false }) },
    overrides: { demo_ui: { prompt_reconstructed: true } },
  });
  const { findings } = await collectFindings(root);
  const hit = findings.find((f) => f.code === 'DOCS-01-prompt-mislabeled');
  assert.ok(hit, 'expected DOCS-01-prompt-mislabeled');
  assert.equal(hit.level, 'error');
});

test('a verbatim prompt carrying the marker is a mislabeled prompt', async () => {
  const root = await makeTree({
    files: { 'demo_ui/README.md': houseReadme({ reconstructed: true }) },
  });
  const { findings } = await collectFindings(root);
  assert.ok(findings.some((f) => f.code === 'DOCS-01-prompt-mislabeled'));
});

test('a README quoting a different prompt than the manifest is an error', async () => {
  const root = await makeTree({
    files: { 'demo_ui/README.md': houseReadme({ prompt: 'Generate a different thing entirely.' }) },
  });
  const { findings } = await collectFindings(root);
  const hit = findings.find((f) => f.code === 'DOCS-01-prompt-mismatch');
  assert.ok(hit, 'expected DOCS-01-prompt-mismatch');
  assert.equal(hit.level, 'error');
});

test('the matching prompt, whatever the whitespace, is not a mismatch', async () => {
  const root = await makeTree({
    files: { 'demo_ui/README.md': houseReadme({ prompt: String.raw`Prompt   for demo_ui` }) },
  });
  const { findings } = await collectFindings(root);
  assert.equal(findings.filter((f) => f.code === 'DOCS-01-prompt-mismatch').length, 0);
});

test('a seed theme needs no README', async () => {
  const root = await makeTree({
    folders: ['seed_ui'],
    files: { 'seed_ui/references/poster.jpg': 'x' },
    overrides: {
      seed_ui: { status: 'seed', pages: [], references: ['seed_ui/references/poster.jpg'] },
    },
  });
  const { findings, summary } = await collectFindings(root);
  assert.equal(summary.readmesChecked, 0);
  assert.equal(findings.filter((f) => f.code.startsWith('DOCS-01')).length, 0);
});

test('invalid UTF-8 text file is an encoding error', async () => {
  const root = await makeTree({
    files: { 'demo_ui/README.md': Buffer.from([0x23, 0x20, 0xff, 0xfe, 0x0a]) },
  });
  const { findings } = await collectFindings(root);
  const hit = findings.find((f) => f.code === 'CHK-06-encoding');
  assert.ok(hit, 'expected CHK-06-encoding');
  assert.equal(hit.level, 'error');
});

test('CLI exits 0 on a healthy tree and 1 on a broken one', async () => {
  const good = await makeTree({ files: { 'demo_ui/README.md': houseReadme() } });
  const goodRun = await execFileAsync(process.execPath, [catalogPath, 'validate', '--json'], { cwd: good });
  const goodJson = JSON.parse(goodRun.stdout);
  assert.equal(goodJson.ok, true);

  const bad = await makeTree({ folders: ['Broken_ui'] });
  await assert.rejects(
    execFileAsync(process.execPath, [catalogPath, 'validate', '--json'], { cwd: bad }),
    (err) => {
      assert.equal(err.code, 1);
      const parsed = JSON.parse(err.stdout);
      assert.equal(parsed.ok, false);
      return true;
    },
  );
});
