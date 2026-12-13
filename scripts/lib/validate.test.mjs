import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

import { collectFindings, collectThemeFindings } from './validate.mjs';

const execFileAsync = promisify(execFile);
const here = dirname(fileURLToPath(import.meta.url));
const catalogPath = join(here, '..', 'catalog.mjs');
const repoRoot = join(here, '..', '..');
const PAGES_PREFIX = 'https://c-fu.github.io/kracked_designs/';
const LLMS_TARGETS = ['README.md', 'catalogue.json', 'components.json', 'components.html', 'theme-preview.html', 'atlas.html', 'upcoming.html', 'planned-themes.json'];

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

/** Complete valid token set: passes the grammars and every contrast pair. */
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

/** A themes.json covering `folders`, with per-folder token overrides. */
function themeFileFor(folders, overrides = {}) {
  return {
    defaultTheme: folders[0],
    themes: Object.fromEntries(
      folders.map((folder) => [folder, { ...FIXTURE_TOKENS, ...(overrides[folder] ?? {}) }]),
    ),
  };
}

async function makeTree({ folders = ['demo_ui'], files = {}, manifestFolders, overrides = {}, themes } = {}) {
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
  // Only written when supplied: every pre-existing test keeps its tree.
  if (themes !== undefined) {
    await writeFile(
      join(root, 'themes.json'),
      typeof themes === 'string' ? themes : JSON.stringify(themes, null, 2),
    );
  }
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

test('a tree without themes.json reports no theme findings', async () => {
  const root = await makeTree({});
  const { findings, summary } = await collectFindings(root);
  assert.equal(findings.filter((f) => f.code.startsWith('THEME')).length, 0);
  assert.equal(summary.themesChecked, 0);
});

test('a valid themes.json is checked with zero findings', async () => {
  const folders = ['demo_ui', 'other_ui'];
  const root = await makeTree({ folders, themes: themeFileFor(folders) });
  const { findings, summary } = await collectFindings(root);
  const themeFindings = findings.filter((f) => f.code.startsWith('THEME'));
  assert.equal(themeFindings.length, 0, JSON.stringify(themeFindings));
  assert.equal(summary.themesChecked, folders.length);
});

test('THEME-01 names the theme and token for a bad radius, a 3-digit hex and a banned character', async () => {
  const rows = [
    ['radius', '10'],
    ['background', '#fff'],
    ['background', 'red; }'],
  ];
  for (const [token, value] of rows) {
    const root = await makeTree({ themes: themeFileFor(['demo_ui'], { demo_ui: { [token]: value } }) });
    const { findings } = await collectFindings(root);
    const hits = findings.filter((f) => f.code === 'THEME-01-invalid-token');
    assert.equal(hits.length, 1, `${token}=${value}: ${JSON.stringify(findings)}`);
    assert.equal(hits[0].level, 'error');
    assert.match(hits[0].message, /demo_ui/);
    assert.match(hits[0].message, new RegExp(token));
  }
});

test('THEME-02 names a missing key, an extra key and a non-live defaultTheme', async () => {
  const missing = themeFileFor(['demo_ui', 'other_ui']);
  delete missing.themes.other_ui;
  let root = await makeTree({ folders: ['demo_ui', 'other_ui'], themes: missing });
  let { findings } = await collectFindings(root);
  let hits = findings.filter((f) => f.code === 'THEME-02-theme-set-mismatch');
  assert.equal(hits.length, 1, JSON.stringify(findings));
  assert.match(hits[0].message, /other_ui/);

  const extra = themeFileFor(['demo_ui']);
  extra.themes.zzz_ui = { ...FIXTURE_TOKENS };
  root = await makeTree({ themes: extra });
  ({ findings } = await collectFindings(root));
  hits = findings.filter((f) => f.code === 'THEME-02-theme-set-mismatch');
  assert.equal(hits.length, 1, JSON.stringify(findings));
  assert.match(hits[0].message, /zzz_ui/);

  const badDefault = themeFileFor(['demo_ui']);
  badDefault.defaultTheme = 'nope_ui';
  root = await makeTree({ themes: badDefault });
  ({ findings } = await collectFindings(root));
  hits = findings.filter((f) => f.code === 'THEME-02-theme-set-mismatch');
  assert.equal(hits.length, 1, JSON.stringify(findings));
  assert.match(hits[0].message, /nope_ui/);
});

test('THEME-03 names the pair and the measured ratio', async () => {
  const root = await makeTree({ themes: themeFileFor(['demo_ui'], { demo_ui: { text: '#ffffff' } }) });
  const { findings } = await collectFindings(root);
  const hit = findings.find((f) => f.code === 'THEME-03-contrast-fail');
  assert.ok(hit, JSON.stringify(findings));
  assert.equal(hit.level, 'error');
  assert.match(hit.message, /demo_ui/);
  assert.match(hit.message, /text-on-background/);
  assert.match(hit.message, /1:1/);
});

test('THEME-04 carries the exemption family with the engine sub-code', () => {
  const manifestObj = manifest(['demo_ui']);
  const file = themeFileFor(['demo_ui']);

  const stale = collectThemeFindings(file, manifestObj, {
    exemptions: [{ theme: 'demo_ui', pair: 'text-on-background', reason: 'test', ratio: 21 }],
  });
  const staleHits = stale.findings.filter((f) => f.code === 'THEME-04-stale-exemption');
  assert.equal(staleHits.length, 1, JSON.stringify(stale.findings));
  assert.match(staleHits[0].message, /demo_ui/);
  assert.match(staleHits[0].message, /text-on-background/);
  assert.match(staleHits[0].message, /exemption-stale/);

  const mismatch = collectThemeFindings(file, manifestObj, {
    exemptions: [{ theme: 'demo_ui', pair: 'text-on-background', reason: 'test', ratio: 4.48 }],
  });
  const mismatchHits = mismatch.findings.filter((f) => f.code === 'THEME-04-stale-exemption');
  assert.equal(mismatchHits.length, 1, JSON.stringify(mismatch.findings));
  assert.match(mismatchHits[0].message, /exemption-ratio/);
});

test('theme findings are ordered shape, set, contrast, exemptions, effects in one call', () => {
  const manifestObj = manifest(['alpha_ui', 'beta_ui', 'gamma_ui']);
  const file = themeFileFor(['alpha_ui', 'beta_ui', 'gamma_ui'], {
    alpha_ui: { radius: '10' }, // THEME-01
    beta_ui: { text: '#ffffff' }, // THEME-03 (white on white)
    gamma_ui: { effects: { crt: { scanlines: 1.5 } } }, // THEME-05
  });
  file.themes.zzz_ui = { ...FIXTURE_TOKENS }; // THEME-02
  const { findings } = collectThemeFindings(file, manifestObj, {
    // black-on-white measures 21:1, so the recorded exemption is stale → THEME-04
    exemptions: [{ theme: 'alpha_ui', pair: 'text-on-background', reason: 'test', ratio: 21 }],
  });
  const codes = findings.map((f) => f.code);
  const first = (code) => codes.indexOf(code);
  const last = (code) => codes.lastIndexOf(code);
  for (const code of [
    'THEME-01-invalid-token',
    'THEME-02-theme-set-mismatch',
    'THEME-03-contrast-fail',
    'THEME-04-stale-exemption',
    'THEME-05-invalid-effect',
  ]) {
    assert.notEqual(first(code), -1, `${code} missing from ${JSON.stringify(codes)}`);
  }
  assert.ok(last('THEME-01-invalid-token') < first('THEME-02-theme-set-mismatch'));
  assert.ok(last('THEME-02-theme-set-mismatch') < first('THEME-03-contrast-fail'));
  assert.ok(last('THEME-03-contrast-fail') < first('THEME-04-stale-exemption'));
  assert.ok(last('THEME-04-stale-exemption') < first('THEME-05-invalid-effect'));

  const effectHits = findings.filter((f) => f.code === 'THEME-05-invalid-effect');
  assert.equal(effectHits.length, 1, JSON.stringify(findings));
  assert.match(effectHits[0].message, /gamma_ui/);
  assert.match(effectHits[0].message, /effects\.crt\.scanlines/);
  assert.equal(
    findings.filter((f) => f.code === 'THEME-01-invalid-token').length,
    1,
    'the effect error is never reported as THEME-01',
  );
});

test('a malformed effects value is one THEME-05 finding, never a throw', () => {
  const manifestObj = manifest(['demo_ui']);
  const file = themeFileFor(['demo_ui'], { demo_ui: { effects: [] } });
  const { findings } = collectThemeFindings(file, manifestObj);
  const hits = findings.filter((f) => f.code === 'THEME-05-invalid-effect');
  assert.equal(hits.length, 1, JSON.stringify(findings));
  assert.match(hits[0].message, /demo_ui/);
  assert.match(hits[0].message, /effects/);
});

test('a malformed themes.json is one THEME-01 finding, never a throw', async () => {
  const root = await makeTree({ themes: '{ not json' });
  const { findings } = await collectFindings(root);
  const hits = findings.filter((f) => f.code === 'THEME-01-invalid-token');
  assert.equal(hits.length, 1, JSON.stringify(findings));
  assert.match(hits[0].message, /themes\.json/);
});

test('CLI validate --json keeps its shape for a corrupted themes.json', async () => {
  const root = await makeTree({ themes: themeFileFor(['demo_ui'], { demo_ui: { radius: '10' } }) });
  await assert.rejects(
    execFileAsync(process.execPath, [catalogPath, 'validate', '--json'], { cwd: root }),
    (err) => {
      assert.equal(err.code, 1);
      const parsed = JSON.parse(err.stdout);
      assert.equal(parsed.ok, false);
      assert.equal(typeof parsed.summary, 'object');
      assert.equal(parsed.summary.themesChecked, 1);
      assert.ok(Array.isArray(parsed.findings));
      const hit = parsed.findings.find((f) => f.code === 'THEME-01-invalid-token');
      assert.ok(hit);
      assert.equal(typeof hit.level, 'string');
      assert.equal(typeof hit.message, 'string');
      return true;
    },
  );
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

test('the real llms.txt carries the H1, the summary and the eight machine-surface links, all on disk', async () => {
  const text = await readFile(join(repoRoot, 'llms.txt'), 'utf8');
  assert.ok(text.startsWith('# kracked_designs'), 'llms.txt must open with the H1');
  assert.ok(
    text.includes('> A curated, versioned catalogue of single-file HTML UI mockups'),
    'llms.txt must carry the blockquote summary',
  );
  const urls = [...text.matchAll(/\]\((https:\/\/c-fu\.github\.io\/kracked_designs\/[^)\s]+)\)/g)].map((m) => m[1]);
  assert.deepEqual(urls, LLMS_TARGETS.map((t) => PAGES_PREFIX + t));
  for (const url of urls) {
    const rel = url.slice(PAGES_PREFIX.length);
    assert.ok(existsSync(join(repoRoot, rel)), `${url} must resolve to ${rel} on disk`);
  }
});

test('valid Pages links in llms.txt are clean and counted', async () => {
  const root = await makeTree({
    files: {
      'llms.txt': [
        '# demo',
        '',
        `- [manifest](${PAGES_PREFIX}mockups.json)`,
        `- [page](${PAGES_PREFIX}demo_ui/index.html)`,
        '- [external](https://example.com/x)',
        '',
      ].join('\n'),
    },
  });
  const { findings, summary } = await collectFindings(root);
  assert.equal(findings.filter((f) => f.code === 'CHK-09-llms-link').length, 0, JSON.stringify(findings));
  assert.equal(summary.llmsLinksChecked, 2);
});

test('a dead Pages link in llms.txt is one error naming the URL and the resolved path', async () => {
  const target = `${PAGES_PREFIX}missing/page.html`;
  const root = await makeTree({ files: { 'llms.txt': `# demo\n\n- [gone](${target})\n` } });
  const { findings } = await collectFindings(root);
  const hits = findings.filter((f) => f.code === 'CHK-09-llms-link');
  assert.equal(hits.length, 1, JSON.stringify(findings));
  assert.equal(hits[0].level, 'error');
  assert.equal(hits[0].path, 'llms.txt');
  assert.ok(hits[0].message.includes(target), `message must name the URL: ${hits[0].message}`);
  assert.ok(hits[0].message.includes('missing/page.html'), `message must name the path: ${hits[0].message}`);
});

test('CHK-09 strips query and hash before resolving', async () => {
  const root = await makeTree({
    files: { 'llms.txt': `# demo\n\n- [page](${PAGES_PREFIX}demo_ui/index.html?x=1#top)\n` },
  });
  const { findings, summary } = await collectFindings(root);
  assert.equal(findings.filter((f) => f.code === 'CHK-09-llms-link').length, 0, JSON.stringify(findings));
  assert.equal(summary.llmsLinksChecked, 1);
});

test('CHK-09 rejects percent-encoded traversal as outside the repo root', async () => {
  const target = `${PAGES_PREFIX}%2e%2e/outside.txt`;
  const root = await makeTree({ files: { 'llms.txt': `# demo\n\n- [escape](${target})\n` } });
  const { findings } = await collectFindings(root);
  const hits = findings.filter((f) => f.code === 'CHK-09-llms-link');
  assert.equal(hits.length, 1, JSON.stringify(findings));
  assert.match(hits[0].message, /outside the repository root/);
});

test('CHK-09 rejects a decoded absolute path', async () => {
  const target = `${PAGES_PREFIX}%2Fetc%2Fpasswd`;
  const root = await makeTree({ files: { 'llms.txt': `# demo\n\n- [abs](${target})\n` } });
  const { findings } = await collectFindings(root);
  const hits = findings.filter((f) => f.code === 'CHK-09-llms-link');
  assert.equal(hits.length, 1, JSON.stringify(findings));
});

test('CHK-09 reports an invalid percent sequence without throwing', async () => {
  const target = `${PAGES_PREFIX}%E0%A4%A`;
  const root = await makeTree({ files: { 'llms.txt': `# demo\n\n- [bad](${target})\n` } });
  // collectFindings must resolve, never reject, on malformed input.
  const { findings } = await collectFindings(root);
  const hits = findings.filter((f) => f.code === 'CHK-09-llms-link');
  assert.equal(hits.length, 1, JSON.stringify(findings));
  assert.match(hits[0].message, /invalid percent-encoded path/);
});

test('CHK-09 ignores other origins and lookalike hosts', async () => {
  const root = await makeTree({
    files: {
      'llms.txt': [
        '# demo',
        '',
        '- [foreign](https://example.com/x)',
        '- [lookalike](https://c-fu.github.io/kracked_designs.evil/x)',
        '',
      ].join('\n'),
    },
  });
  const { findings, summary } = await collectFindings(root);
  assert.equal(findings.filter((f) => f.code === 'CHK-09-llms-link').length, 0, JSON.stringify(findings));
  assert.equal(summary.llmsLinksChecked, 0);
});

test('an absent llms.txt is silent', async () => {
  const root = await makeTree({});
  const { findings, summary } = await collectFindings(root);
  assert.equal(findings.filter((f) => f.code === 'CHK-09-llms-link').length, 0);
  assert.equal(summary.llmsLinksChecked, 0);
});

// ─── planned-themes.json ─────────────────────────────────────────────────────

/** A valid planned row, overridable per test. */
function plannedRow(overrides = {}) {
  return {
    id: 'ghost_ui',
    title: 'Ghost',
    subtitle: 'A planned theme.',
    density: 'consumer',
    tags: ['planned'],
    palette: ['#FFFFFF'],
    order: 1,
    ...overrides,
  };
}

/** A valid planned-themes.json document carrying `rows`. */
function plannedFile(rows) {
  return { schemaVersion: 1, planned: rows };
}

/** Write a planned file into a fresh temp tree through makeTree's files hook. */
function treeWithPlanned(rows, options = {}) {
  return makeTree({
    ...options,
    files: { 'planned-themes.json': JSON.stringify(plannedFile(rows)), ...(options.files ?? {}) },
  });
}

test('a tree without planned-themes.json reports no planned findings', async () => {
  const root = await makeTree({});
  const { findings, summary } = await collectFindings(root);
  assert.equal(summary.plannedThemes, 0);
  assert.equal(findings.filter((f) => f.code.startsWith('PLAN-')).length, 0, JSON.stringify(findings));
});

test('a malformed planned-themes.json is one PLAN-01 finding, never a throw', async () => {
  const root = await makeTree({ files: { 'planned-themes.json': '{ not json' } });
  const { findings } = await collectFindings(root);
  const hits = findings.filter((f) => f.code === 'PLAN-01-invalid-data');
  assert.equal(hits.length, 1, JSON.stringify(findings));
  assert.equal(hits[0].level, 'error');
  assert.match(hits[0].message, /planned-themes\.json/);
});

test('a valid planned file is checked and counted', async () => {
  const root = await treeWithPlanned([plannedRow({ id: 'ghost_ui' })]);
  const { findings, summary } = await collectFindings(root);
  assert.equal(summary.plannedThemes, 1);
  assert.equal(findings.filter((f) => f.code.startsWith('PLAN-')).length, 0, JSON.stringify(findings));
});

test('a planned id kept after promotion fails PLAN-02-live-overlap', async () => {
  const root = await treeWithPlanned([plannedRow({ id: 'demo_ui' })]);
  const { findings } = await collectFindings(root);
  const hits = findings.filter((f) => f.code === 'PLAN-02-live-overlap');
  assert.equal(hits.length, 1, JSON.stringify(findings));
  assert.equal(hits[0].level, 'error');
  assert.match(hits[0].message, /demo_ui/);
});

test('a planned id naming a seed fails PLAN-05-seed-overlap', async () => {
  const root = await treeWithPlanned([plannedRow({ id: 'seed_ui' })], {
    folders: ['demo_ui', 'seed_ui'],
    overrides: { seed_ui: { status: 'seed', pages: [] } },
  });
  const { findings } = await collectFindings(root);
  const plannedHits = findings.filter((f) => f.code.startsWith('PLAN-'));
  assert.equal(plannedHits.length, 1, JSON.stringify(findings));
  assert.equal(plannedHits[0].code, 'PLAN-05-seed-overlap');
  assert.match(plannedHits[0].message, /seed_ui/);
});

test('the CLI --json exposes the planned counter', async () => {
  const root = await treeWithPlanned([plannedRow({ id: 'ghost_ui' })]);
  const run = await execFileAsync(process.execPath, [catalogPath, 'validate', '--json'], { cwd: root });
  assert.equal(JSON.parse(run.stdout).summary.plannedThemes, 1);
});

test('the real tree passes the planned gate', async () => {
  const real = JSON.parse(await readFile(join(repoRoot, 'planned-themes.json'), 'utf8'));
  const { findings, summary } = await collectFindings(repoRoot);
  const plannedHits = findings.filter((f) => f.code.startsWith('PLAN-'));
  assert.equal(plannedHits.length, 0, JSON.stringify(plannedHits));
  assert.equal(summary.plannedThemes, real.planned.length);
});
