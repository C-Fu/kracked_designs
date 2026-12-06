/**
 * Public catalogue projection for kracked_designs.
 *
 * `buildCatalogue(manifest, componentCount)` is a pure projection (no disk
 * access, no clock, no process state): the same manifest and count always
 * yield the same object, and object key insertion order IS the file format
 * (D-14). `counts.componentCount` is corpus-derived — threaded from
 * `componentsIndex.counts.components` in `artifacts.mjs`, never recounted
 * here — so a README CMP edit that changes the record count now stales both
 * `components.*` and `catalogue.json` under `generate --check`.
 *
 * The envelope and field contract are the locked Phase 5 decisions
 * (D-01..D-09 in 05-CONTEXT.md), frozen at execution start by the Task 0
 * reversibility gate ("freeze-now"): a two-way door until the first push
 * publishes catalogue.json, after which changes need a schemaVersion bump.
 * Internal manifest fields (note, order, references) never reach the output
 * because every entry and page is built as an explicit whitelist literal.
 */

import { orderedPages, pagePath } from './render.mjs';

// D-01: public string version, distinct from the manifest's numeric 1.
// D-04 / Phase 9 split: catalogue.json was verified already published at
// 1.0 (live Pages fetch + origin/master evidence, 09-RESEARCH.md section 1),
// so the additive counts.componentCount ships under a catalogue-only 1.1.
// PUBLIC_SCHEMA_VERSION is never bumped for a catalogue-only change because
// components.mjs imports it (PITFALLS P9) — bumping it would silently
// re-version components.json. Additive optional fields after publication
// bump minor; breaking changes bump major.
export const COMPONENTS_SCHEMA_VERSION = '1.0';
export const PUBLIC_SCHEMA_VERSION = COMPONENTS_SCHEMA_VERSION;
export const CATALOGUE_SCHEMA_VERSION = '1.1';

// D-04: the only absolute URL in catalogue.json; trailing slash included.
export const BASE_URL = 'https://c-fu.github.io/kracked_designs/';

/** D-08: exact root-viewer deep-link form, never the collapsed client grammar. */
function previewUrlFor(entry, page) {
  return `index.html#/${entry.folder}/${page.path}`;
}

export function buildCatalogue(manifest, componentCount) {
  if (!Number.isInteger(componentCount) || componentCount < 0) {
    throw new TypeError('buildCatalogue requires a non-negative integer componentCount');
  }
  const entries = [...manifest.mockups]
    .sort((a, b) => a.order - b.order)
    .map((e) => {
      const pages = orderedPages(e).map((p) => ({
        path: p.path,
        label: p.label,
        variant: p.variant,
        default: !!p.default,
        url: pagePath(e, p),
        previewUrl: previewUrlFor(e, p),
      }));
      const def = pages.find((p) => p.default);
      const seed = e.status === 'seed';
      return {
        id: e.id,
        folder: e.folder,
        title: e.title,
        subtitle: e.subtitle,
        density: e.density,
        tags: [...e.tags],
        palette: [...e.palette],
        prompt: e.prompt,
        prompt_reconstructed: !!e.prompt_reconstructed,
        status: e.status,
        url: def ? def.url : null,
        previewUrl: def ? def.previewUrl : null,
        readme: seed ? null : `${e.folder}/README.md`,
        themePage: seed ? null : `${e.folder}/variants.html`,
        pages,
      };
    });
  return {
    schemaVersion: CATALOGUE_SCHEMA_VERSION,
    baseUrl: BASE_URL,
    counts: {
      entries: manifest.mockups.length,
      live: manifest.mockups.filter((e) => e.status === 'live').length,
      seeds: manifest.mockups.filter((e) => e.status === 'seed').length,
      pages: manifest.mockups.reduce((n, e) => n + e.pages.length, 0),
      componentCount,
    },
    componentsUrl: 'components.json',
    entries,
  };
}

export function renderCatalogueJson(manifest, componentCount) {
  return `${JSON.stringify(buildCatalogue(manifest, componentCount), null, 2)}\n`;
}
