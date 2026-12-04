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

function manifest(folders) {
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
      prompt: 'p',
      prompt_reconstructed: false,
      pages: [{ path: 'index.html', label: 'Main', variant: 'default', default: true }],
      references: [],
      order: i + 1,
      status: 'live',
    })),
  };
}

async function makeTree({ folders = ['demo_ui'], files = {}, manifestFolders } = {}) {
  const root = await mkdtemp(join(tmpdir(), 'kracked-val-'));
  temps.push(root);
  // `files` is written first so a test can replace a scaffolded index.html.
  for (const [rel, content] of Object.entries(files)) {
    const full = join(root, rel);
    await mkdir(dirname(full), { recursive: true });
    await writeFile(full, content);
  }
  for (const f of folders) {
    await mkdir(join(root, f), { recursive: true });
    const indexPath = join(root, f, 'index.html');
    if (!existsSync(indexPath)) {
      await writeFile(indexPath, '<!doctype html><title>x</title><p>ok</p>\n');
    }
  }
  await writeFile(
    join(root, 'mockups.json'),
    JSON.stringify(manifest(manifestFolders ?? folders), null, 2),
  );
  return root;
}

after(async () => {
  for (const t of temps) await rm(t, { recursive: true, force: true });
});

test('healthy tree produces zero errors', async () => {
  const root = await makeTree({
    files: { 'demo_ui/README.md': '# Demo\n\nSee `index.html`.\n' },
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
  assert.ok(codes.includes('CHK-05-dead-link'), 'expected dead markdown link');
  assert.ok(codes.includes('CHK-05-backticked-path'), 'expected backticked path');
  assert.ok(!findings.some((f) => /example\.com/.test(f.message)), 'external link must not be reported');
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
  const good = await makeTree({ files: { 'demo_ui/README.md': '# Demo\n\n`index.html`\n' } });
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
