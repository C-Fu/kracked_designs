// Reliable wrapper for `gsd-sdk query ...` on Windows.
// The .cmd shim re-quotes argv, which corrupts JSON args (config-new-project).
// This calls sdk/dist/cli.js directly with shell:false, so argv arrives verbatim,
// and loads git.env so repo-local git identity/remote reach the SDK's git calls.
//
//   node scripts/gsd.mjs query config-new-project '{"mode":"yolo"}'
//   node scripts/gsd.mjs query commit "docs: message" .planning/foo.md
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const env = { ...process.env };

// Load git.env: KEY="value" lines, comments ignored. Values are local only.
const envFile = path.join(repoRoot, 'git.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const m = t.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
    if (!m) continue;
    let v = m[2].trim();
    if (v.length >= 2 && v.startsWith('"') && v.endsWith('"')) v = v.slice(1, -1);
    env[m[1]] = v;
  }
}

// Locate the SDK entry once (works with a global npm install on Windows or POSIX).
let entry = process.env.GSD_SDK_ENTRY;
if (!entry) {
  const whichCmd = process.platform === 'win32' ? 'where' : 'which';
  const probe = spawnSync(whichCmd, ['gsd-sdk'], { encoding: 'utf8', shell: true });
  const shim = (probe.stdout || '')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .find((s) => s && (s.endsWith('.cmd') || s.endsWith('gsd-sdk')));
  if (!shim) {
    console.error('Could not find gsd-sdk. Set GSD_SDK_ENTRY to <gsd-opencode>/sdk/dist/cli.js');
    process.exit(1);
  }
  entry = path.join(path.dirname(shim), 'node_modules', 'gsd-opencode', 'sdk', 'dist', 'cli.js');
}

const r = spawnSync(process.execPath, [entry, ...process.argv.slice(2)], {
  stdio: 'inherit',
  env,
  shell: false,
  cwd: repoRoot,
});
process.exit(r.status ?? 1);
