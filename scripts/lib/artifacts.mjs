/**
 * Artifact registry for kracked_designs.
 *
 * One manifest-expanded artifact map drives both `generate` and
 * `generate --check` (D-10, D-13): `expectedArtifacts(manifest)` returns the
 * full expected list of { path, render } entries, render functions are pure
 * manifest -> string, and both sides consume exactly that list.
 *
 * `checkArtifacts` byte-compares every expected artifact (Buffer equality,
 * never a decoded-string compare) and then scans only the known generated
 * locations for orphans (D-11): the exact root generated names plus a
 * top-level variants.html in each on-disk *_ui folder. It never recurses
 * and never globs. `writeArtifacts` writes Buffers verbatim and deletes
 * nothing (A3) — an orphan is named by --check, removed by a human.
 */

import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { normalisePath } from './manifest.mjs';
import { renderCatalogue } from './render.mjs';
import { renderCatalogueJson } from './catalogue.mjs';
import { renderVariantsPage } from './variants.mjs';
import { renderComponentsHtml, renderComponentsJson } from './components.mjs';
import { renderThemePreview } from './theme-preview.mjs';
import { renderUpcomingPage } from './upcoming.mjs';
import { renderAtlasPage } from './atlas.mjs';
import { EMPTY_PLANNED_FILE } from './planned.mjs';

// Root file names the generator owns, present and anticipated (A2): the
// components.* names join the expected set in Phase 7, the theme-preview page
// in Phase 18, the Upcoming page in Phase 40 and the atlas in Phase 47,
// without scan changes.
export const ROOT_GENERATED_NAMES = new Set([
  'index.html',
  'catalogue.json',
  'components.json',
  'components.html',
  'theme-preview.html',
  'upcoming.html',
  'atlas.html',
]);

function catalogueRender(manifest, componentsIndex) {
  if (componentsIndex === undefined) {
    throw new Error('expectedArtifacts requires a components index (buildComponentIndex result)');
  }
  return renderCatalogueJson(manifest, componentsIndex.counts.components);
}

function componentsRender(componentsIndex, kind, readmes, themeFile) {
  if (componentsIndex === undefined) {
    throw new Error('expectedArtifacts requires a components index (buildComponentIndex result)');
  }
  return kind === 'json'
    ? renderComponentsJson(componentsIndex)
    : renderComponentsHtml(componentsIndex, readmes, themeFile);
}

/**
 * The full expected artifact set for a manifest (D-10, D-13).
 *
 * `readmes` is the baked README corpus (loadReadmeCorpus result); it reaches
 * only the three page renderers, never the JSON envelopes. `themeFile` is the
 * loadThemes result; the theme-preview render closure reads it lazily so the
 * path list survives a missing file, exactly like `componentsIndex`.
 */
export function expectedArtifacts(manifest, componentsIndex, readmes = {}, themeFile, referenceAssets = {}, plannedFile = EMPTY_PLANNED_FILE) {
  const themes = [...manifest.mockups]
    .filter((e) => e.status !== 'seed' && e.pages.length > 0)
    .sort((a, b) => a.order - b.order);
  return [
    { path: 'index.html', render: (m) => renderCatalogue(m, readmes, themeFile, plannedFile) },
    { path: 'catalogue.json', render: (m) => catalogueRender(m, componentsIndex) },
    { path: 'components.json', render: () => componentsRender(componentsIndex, 'json') },
    { path: 'components.html', render: () => componentsRender(componentsIndex, 'html', readmes, themeFile) },
    { path: 'theme-preview.html', render: (m) => renderThemePreview(m, themeFile) },
    { path: 'upcoming.html', render: (m) => renderUpcomingPage(m, plannedFile, themeFile, readmes) },
    { path: 'atlas.html', render: (m) => renderAtlasPage(m, themeFile) },
    ...themes.map((entry) => ({
      path: `${entry.folder}/variants.html`,
      render: (m) => renderVariantsPage(m, entry, readmes, referenceAssets, themeFile),
    })),
  ];
}

/** Generated-pattern files present on disk in known locations, sorted (D-11). */
async function scanGeneratedLocations(rootDir) {
  const found = [];
  let rootEntries;
  try {
    rootEntries = await readdir(rootDir, { withFileTypes: true });
  } catch {
    return found;
  }
  for (const entry of rootEntries) {
    if (entry.isFile() && ROOT_GENERATED_NAMES.has(entry.name)) {
      found.push(normalisePath(entry.name));
    }
  }
  const folders = rootEntries
    .filter((entry) => entry.isDirectory() && entry.name.endsWith('_ui'))
    .map((entry) => entry.name);
  for (const folder of folders) {
    let files;
    try {
      files = await readdir(join(rootDir, folder), { withFileTypes: true });
    } catch {
      continue;
    }
    if (files.some((f) => f.isFile() && f.name === 'variants.html')) {
      found.push(normalisePath(`${folder}/variants.html`));
    }
  }
  found.sort();
  return found;
}

/**
 * Read-only drift check: expected-set findings in artifact-map order
 * (stale/missing), then orphaned paths sorted ascending (D-12).
 */
export async function checkArtifacts(rootDir, artifacts, manifest) {
  const findings = [];
  const expected = new Set();
  for (const artifact of artifacts) {
    const path = normalisePath(artifact.path);
    expected.add(path);
    let existing;
    try {
      existing = await readFile(join(rootDir, path));
    } catch {
      findings.push({ path, kind: 'missing' });
      continue;
    }
    if (!existing.equals(Buffer.from(artifact.render(manifest), 'utf8'))) {
      findings.push({ path, kind: 'stale' });
    }
  }
  for (const path of await scanGeneratedLocations(rootDir)) {
    if (!expected.has(path)) findings.push({ path, kind: 'orphaned' });
  }
  return findings;
}

/** Write every expected artifact verbatim; delete nothing. Returns written paths. */
export async function writeArtifacts(rootDir, artifacts, manifest) {
  const written = [];
  for (const artifact of artifacts) {
    const path = normalisePath(artifact.path);
    const dest = join(rootDir, path);
    await mkdir(dirname(dest), { recursive: true });
    await writeFile(dest, Buffer.from(artifact.render(manifest), 'utf8'));
    written.push(path);
  }
  return written;
}
