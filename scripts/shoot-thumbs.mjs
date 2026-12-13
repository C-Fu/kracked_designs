#!/usr/bin/env node
/**
 * Card screenshots for the root catalogue - local-only tooling.
 *
 * Captures one 408x194 PNG of each live theme's default page into `thumbs/`,
 * named `<folder>.png`, feeding the card slideshow on index.html. This script
 * is never part of `generate`: the PNGs are committed assets, and the site
 * ships nothing at runtime beyond them.
 *
 *   node scripts/shoot-thumbs.mjs                 # capture every missing shot
 *   node scripts/shoot-thumbs.mjs --force         # recapture them all
 *   node scripts/shoot-thumbs.mjs --only gundam_ui
 *   node scripts/shoot-thumbs.mjs --check         # verify the committed set
 *
 * Zero npm dependencies: node builtins plus an installed Chrome/Edge. The
 * browser needs network access for the mockups' Tailwind CDN and Google Fonts.
 * Discovery order: --browser <path>, $CHROME_PATH, then the well-known Chrome
 * and Edge locations (or the usual commands on PATH elsewhere).
 */

import { parseArgs, promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readdir, readFile, rm, stat, mkdir } from 'node:fs/promises';
import { join, resolve, sep, extname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { loadManifest } from './lib/manifest.mjs';

const VIEWPORT = { width: 408, height: 194 };
const MAX_BYTES = 100 * 1024;
const THUMBS = 'thumbs';
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const root = resolve(fileURLToPath(import.meta.url), '..', '..');

const USAGE = `card screenshots for the root catalogue (local-only tooling)

Usage:
  node scripts/shoot-thumbs.mjs [--force] [--only <folder>] [--browser <path>]
  node scripts/shoot-thumbs.mjs --check

Options:
  --check          verify thumbs/ only: no browser, no server
  --force          recapture even when the PNG already exists
  --only <folder>  capture just one live theme (implies --force for it)
  --browser <path> Chrome/Edge executable (also: $CHROME_PATH)
  --help, -h       show this text`;

/** The live themes in catalogue order, each with its default page first. */
function liveThemes(manifest) {
  return manifest.mockups
    .filter((entry) => entry.status !== 'seed' && entry.pages.length > 0)
    .sort((a, b) => a.order - b.order)
    .map((entry) => ({
      folder: entry.folder,
      page: [...entry.pages].sort((a, b) => (b.default ? 1 : 0) - (a.default ? 1 : 0))[0],
    }));
}

const kb = (bytes) => (bytes / 1024).toFixed(1);

function hasPngSignature(buf) {
  return buf.length >= PNG_SIGNATURE.length && PNG_SIGNATURE.every((byte, i) => buf[i] === byte);
}

async function isFile(path) {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

/* --------------------------------------------------------------------------
 * --check: the committed set must be exactly one valid PNG per live theme.
 * ------------------------------------------------------------------------ */

async function checkScreenshots(themes) {
  const dir = join(root, THUMBS);
  let entries;
  try {
    entries = await readdir(dir);
  } catch {
    console.error(`  ✗ ${THUMBS}/ is missing - run: node scripts/shoot-thumbs.mjs`);
    return false;
  }
  const present = new Set(entries.filter((name) => name.toLowerCase().endsWith('.png')));
  const wanted = new Set(themes.map((theme) => `${theme.folder}.png`));
  const problems = [];
  let max = 0;
  for (const theme of themes) {
    const name = `${theme.folder}.png`;
    if (!present.has(name)) {
      problems.push(`missing ${THUMBS}/${name}`);
      continue;
    }
    const buf = await readFile(join(dir, name));
    if (!hasPngSignature(buf)) problems.push(`${THUMBS}/${name} is not a PNG`);
    if (buf.length > MAX_BYTES) problems.push(`${THUMBS}/${name} is ${kb(buf.length)} KB (max ${kb(MAX_BYTES)} KB)`);
    if (buf.length > max) max = buf.length;
  }
  for (const name of present) {
    if (!wanted.has(name)) problems.push(`orphan ${THUMBS}/${name} belongs to no live theme`);
  }
  for (const problem of problems) console.error(`  ✗ ${problem}`);
  if (problems.length) return false;
  console.log(`  ✓ ${themes.length}/${themes.length} screenshots present (max ${kb(max)} KB)`);
  return true;
}

/* --------------------------------------------------------------------------
 * Capture: a static server over the repo root plus the installed browser.
 * ------------------------------------------------------------------------ */

const MIME = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.webp', 'image/webp'],
  ['.svg', 'image/svg+xml'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.md', 'text/markdown; charset=utf-8'],
]);

async function handleRequest(rootDir, req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { allow: 'GET, HEAD' });
    res.end();
    return;
  }
  let rel;
  try {
    rel = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
  } catch {
    res.writeHead(404);
    res.end();
    return;
  }
  const target = resolve(rootDir, rel.replace(/^\/+/, ''));
  // The server only ever serves the repo tree: anything that resolves outside
  // the root (a `..` traversal) is a 404, never a filesystem read.
  if (target !== rootDir && !target.startsWith(rootDir + sep)) {
    res.writeHead(404);
    res.end();
    return;
  }
  let file = target;
  let info = await stat(file).catch(() => null);
  if (info && info.isDirectory()) {
    file = join(file, 'index.html');
    info = await stat(file).catch(() => null);
  }
  if (!info || !info.isFile()) {
    res.writeHead(404);
    res.end();
    return;
  }
  const body = await readFile(file);
  res.writeHead(200, {
    'content-type': MIME.get(extname(file).toLowerCase()) || 'application/octet-stream',
    'content-length': body.length,
  });
  res.end(req.method === 'HEAD' ? undefined : body);
}

function startServer(rootDir) {
  return new Promise((resolveServer) => {
    const server = createServer((req, res) => {
      handleRequest(rootDir, req, res).catch(() => {
        res.writeHead(500);
        res.end();
      });
    });
    server.listen(0, '127.0.0.1', () => resolveServer({ server, port: server.address().port }));
  });
}

/** First existing browser among the flag, $CHROME_PATH and the usual installs. */
async function findBrowser(flagValue) {
  const candidates = [];
  if (flagValue) candidates.push(flagValue);
  if (process.env.CHROME_PATH) candidates.push(process.env.CHROME_PATH);
  if (process.platform === 'win32') {
    const programFiles = process.env.ProgramFiles || 'C:\\Program Files';
    const programFilesX86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
    candidates.push(
      join(programFiles, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      join(programFilesX86, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      join(programFiles, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      join(programFilesX86, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    );
  } else if (process.platform === 'darwin') {
    candidates.push(
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    );
  } else {
    for (const name of ['google-chrome', 'chromium', 'chromium-browser', 'microsoft-edge']) {
      for (const dir of (process.env.PATH || '').split(':')) {
        if (dir) candidates.push(join(dir, name));
      }
    }
  }
  for (const candidate of candidates) {
    if (await isFile(candidate)) return candidate;
  }
  return null;
}

const runBrowser = promisify(execFile);

async function capture(browser, profile, url, out) {
  try {
    // Async on purpose: the static server lives in this same process, so a
    // synchronous spawn would block the event loop and Chrome would wait
    // forever for a page this process can never serve.
    await runBrowser(
      browser,
      [
        '--headless=new',
        '--disable-gpu',
        '--hide-scrollbars',
        '--no-first-run',
        '--no-default-browser-check',
        `--user-data-dir=${profile}`,
        `--window-size=${VIEWPORT.width},${VIEWPORT.height}`,
        '--virtual-time-budget=8000',
        `--screenshot=${out}`,
        url,
      ],
      { timeout: 60000 },
    );
  } catch {
    // Chrome's exit code is unreliable for screenshots: judge the written file.
  }
}

async function verifyPng(file) {
  let buf;
  try {
    buf = await readFile(file);
  } catch {
    return { ok: false, reason: 'no screenshot was written' };
  }
  if (!hasPngSignature(buf)) return { ok: false, reason: 'not a PNG' };
  if (buf.length > MAX_BYTES) return { ok: false, reason: `too large: ${kb(buf.length)} KB (max ${kb(MAX_BYTES)} KB)` };
  return { ok: true, size: buf.length };
}

/* --------------------------------------------------------------------------
 * CLI
 * ------------------------------------------------------------------------ */

async function main() {
  const { values } = parseArgs({
    strict: true,
    options: {
      check: { type: 'boolean', default: false },
      force: { type: 'boolean', default: false },
      only: { type: 'string' },
      browser: { type: 'string' },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });
  if (values.help) {
    console.log(USAGE);
    return;
  }

  const manifest = await loadManifest(root);
  const themes = liveThemes(manifest);

  if (values.check) {
    if (!(await checkScreenshots(themes))) process.exitCode = 1;
    return;
  }

  const thumbsDir = join(root, THUMBS);
  await mkdir(thumbsDir, { recursive: true });
  const targets = values.only ? themes.filter((theme) => theme.folder === values.only) : themes;
  if (!targets.length) {
    console.error(`  ✗ --only ${values.only}: no live theme with that folder`);
    process.exitCode = 1;
    return;
  }

  const browser = await findBrowser(values.browser);
  if (!browser) {
    console.error('  ✗ no Chrome or Edge found - pass --browser <path> or set CHROME_PATH');
    process.exitCode = 1;
    return;
  }

  const { server, port } = await startServer(root);
  const profile = await mkdtemp(join(tmpdir(), 'kd-thumbs-'));
  let failed = false;
  try {
    for (const theme of targets) {
      const out = join(thumbsDir, `${theme.folder}.png`);
      if (!values.force && !values.only && (await isFile(out))) {
        console.log(`  - ${theme.folder}  kept`);
        continue;
      }
      const url = `http://127.0.0.1:${port}/${theme.folder}/${theme.page.path}`;
      await capture(browser, profile, url, out);
      const verdict = await verifyPng(out);
      if (!verdict.ok) {
        failed = true;
        console.error(`  ✗ ${theme.folder}  ${verdict.reason}`);
        await rm(out, { force: true });
        continue;
      }
      console.log(`  ${theme.folder}  ${kb(verdict.size)} KB`);
    }
  } finally {
    await new Promise((done) => server.close(done));
    await rm(profile, { recursive: true, force: true });
  }

  if (!(await checkScreenshots(themes)) || failed) process.exitCode = 1;
}

main().catch((err) => {
  console.error(`error: ${err.stack || err.message}`);
  process.exitCode = 1;
});
