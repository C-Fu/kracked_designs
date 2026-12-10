/**
 * Planned-theme contract for kracked_designs.
 *
 * Owns the root `planned-themes.json` schema: the pinned concepts the Upcoming
 * shelf renders before they exist as folders. Every later v2.3 surface (shelf
 * rendering, upcoming.html, promotion guards) consumes this module's validated
 * model instead of re-reading JSON.
 *
 * Pure leaf: no writes on import, no CLI, node: builtins plus the shared
 * grammars from ./manifest.mjs only. Never imports themes.mjs or validate.mjs
 * (validate imports this module - a back-import would be a cycle).
 */

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { DENSITIES, FOLDER_RE, HEX_RE } from './manifest.mjs';

/** The root file this contract owns. */
export const PLANNED_FILE = 'planned-themes.json';

/** The only supported planned-themes.json schema version. */
export const PLANNED_SCHEMA_VERSION = 1;

/** The exact top-level key set. */
export const PLANNED_FILE_KEYS = Object.freeze(['schemaVersion', 'planned']);

/** The exact required row key set - no stored status, ever. */
export const PLANNED_ROW_KEYS = Object.freeze(['id', 'title', 'subtitle', 'density', 'tags', 'palette', 'order']);

/** Row keys a concept may declare beyond the required seven. */
export const PLANNED_ROW_OPTIONAL_KEYS = Object.freeze(['components']);

/** The exact row key set the validator allows: required plus optional. */
const PLANNED_ROW_ALL_KEYS = [...PLANNED_ROW_KEYS, ...PLANNED_ROW_OPTIONAL_KEYS];

/** The frozen empty planned file every renderer defaults to before data is loaded. */
export const EMPTY_PLANNED_FILE = Object.freeze({
  schemaVersion: PLANNED_SCHEMA_VERSION,
  planned: Object.freeze([]),
});

/** Shelf status values: derived from the manifest, never stored in the file. */
export const SHELF_STATUSES = Object.freeze(['Planned', 'Seeded', 'Building']);

/** Every named planned failure, by role. */
export const PLANNED_CODES = Object.freeze({
  invalidData: 'PLAN-01-invalid-data',
  liveOverlap: 'PLAN-02-live-overlap',
  duplicateId: 'PLAN-03-duplicate-id',
  idConvention: 'PLAN-04-id-convention',
  seedOverlap: 'PLAN-05-seed-overlap',
});

/** Characters that can never appear in a planned string. */
const CONTROL_RE = /[\u0000-\u001F\u007F\uFEFF]/;

/** Named failure for every planned-contract violation. */
export class PlannedError extends Error {
  /**
   * @param {string} code  Machine-readable failure code (a PLAN-* value).
   * @param {string} message  Human-readable message naming the row and field.
   * @param {{ id?: string }} [detail]
   */
  constructor(code, message, detail = {}) {
    super(message);
    this.name = 'PlannedError';
    this.code = code;
    this.id = detail.id ?? null;
  }
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function has(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function invalid(message) {
  return new PlannedError(PLANNED_CODES.invalidData, `planned-themes.json: ${message}`);
}

/** `planned[3] (id="x_ui")` when the row can be identified, else `planned[3]`. */
function rowLabel(row, index) {
  return isPlainObject(row) && typeof row.id === 'string'
    ? `planned[${index}] (id=${JSON.stringify(row.id)})`
    : `planned[${index}]`;
}

/** A required string field: non-empty and free of control characters. */
function checkString(value, label, field) {
  if (typeof value !== 'string' || value.length === 0) {
    throw invalid(`${label}: "${field}" must be a non-empty string`);
  }
  if (CONTROL_RE.test(value)) {
    throw invalid(`${label}: "${field}" contains a control character`);
  }
}

/** An array field: every element a non-empty, control-free string. */
function checkStringArray(value, label, field) {
  if (
    !Array.isArray(value) ||
    !value.every((item) => typeof item === 'string' && item.length > 0 && !CONTROL_RE.test(item))
  ) {
    throw invalid(`${label}: "${field}" must be an array of non-empty strings`);
  }
}

/**
 * Validate the planned-themes.json shape: exact key sets, the pinned schema
 * version and per-row field grammars, then duplicate id (PLAN-03) and
 * duplicate order (PLAN-01) across rows. Never touches disk.
 * Returns true on success; throws PlannedError on the first violation.
 */
export function validatePlannedShape(plannedFile) {
  if (!isPlainObject(plannedFile)) {
    throw invalid('expected a JSON object at the top level');
  }
  const missing = PLANNED_FILE_KEYS.filter((key) => !has(plannedFile, key));
  const extra = Object.keys(plannedFile)
    .filter((key) => !PLANNED_FILE_KEYS.includes(key))
    .sort();
  if (missing.length > 0 || extra.length > 0) {
    throw invalid(`missing [${missing.join(', ')}] extra [${extra.join(', ')}]`);
  }
  if (plannedFile.schemaVersion !== PLANNED_SCHEMA_VERSION) {
    throw invalid(
      `"schemaVersion" must be ${PLANNED_SCHEMA_VERSION} (got ${JSON.stringify(plannedFile.schemaVersion)})`,
    );
  }
  if (!Array.isArray(plannedFile.planned)) {
    throw invalid('"planned" must be an array');
  }

  const seenIds = new Set();
  const seenOrders = new Set();
  plannedFile.planned.forEach((row, index) => {
    const label = rowLabel(row, index);
    if (!isPlainObject(row)) {
      throw invalid(`${label}: expected an object`);
    }
    const missingRow = PLANNED_ROW_KEYS.filter((key) => !has(row, key));
    const extraRow = Object.keys(row)
      .filter((key) => !PLANNED_ROW_ALL_KEYS.includes(key))
      .sort();
    if (missingRow.length > 0 || extraRow.length > 0) {
      throw invalid(`${label}: missing [${missingRow.join(', ')}] extra [${extraRow.join(', ')}]`);
    }
    checkString(row.id, label, 'id');
    checkString(row.title, label, 'title');
    checkString(row.subtitle, label, 'subtitle');
    if (!DENSITIES.includes(row.density)) {
      throw invalid(
        `${label}: "density" must be one of ${DENSITIES.join('|')} (got ${JSON.stringify(row.density)})`,
      );
    }
    checkStringArray(row.tags, label, 'tags');
    if (has(row, 'components')) checkStringArray(row.components, label, 'components');
    if (
      !Array.isArray(row.palette) ||
      row.palette.length < 1 ||
      row.palette.length > 6 ||
      !row.palette.every((hex) => typeof hex === 'string' && HEX_RE.test(hex))
    ) {
      throw invalid(`${label}: "palette" must be an array of 1-6 hex strings`);
    }
    if (typeof row.order !== 'number' || !Number.isFinite(row.order)) {
      throw invalid(`${label}: "order" must be a finite number`);
    }
    if (seenIds.has(row.id)) {
      throw new PlannedError(
        PLANNED_CODES.duplicateId,
        `planned-themes.json: ${label}: duplicate id ${JSON.stringify(row.id)}`,
        { id: row.id },
      );
    }
    seenIds.add(row.id);
    if (seenOrders.has(row.order)) {
      throw invalid(`${label}: duplicate order ${row.order}`);
    }
    seenOrders.add(row.order);
  });
  return true;
}

/**
 * Read, parse and shape-validate `<rootDir>/planned-themes.json`.
 * The module's only disk access. Only a file-leading BOM is stripped.
 */
export async function loadPlanned(rootDir) {
  const file = join(rootDir, PLANNED_FILE);
  let raw;
  try {
    raw = await readFile(file, 'utf8');
  } catch (err) {
    throw invalid(`cannot read ${file}: ${err.message}`);
  }
  const text = raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw;
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (err) {
    throw invalid(`${file} is not valid JSON: ${err.message}`);
  }
  validatePlannedShape(parsed);
  return parsed;
}

/**
 * Validate a planned file against the manifest: shape, then id convention
 * (PLAN-04), then live/draft overlap (PLAN-02), then seed overlap (PLAN-05) -
 * each pass over every row, so the reported code never depends on row order.
 * Returns true on success; throws PlannedError on the first violation.
 */
export function validatePlannedFile(plannedFile, manifest) {
  validatePlannedShape(plannedFile);
  if (!isPlainObject(manifest) || !Array.isArray(manifest.mockups)) {
    throw invalid('expected a mockups.json manifest');
  }
  for (const row of plannedFile.planned) {
    if (!FOLDER_RE.test(row.id)) {
      throw new PlannedError(
        PLANNED_CODES.idConvention,
        `planned-themes.json: id ${JSON.stringify(row.id)} is not a theme folder name (${FOLDER_RE})`,
        { id: row.id },
      );
    }
  }
  const byFolder = new Map(manifest.mockups.map((entry) => [entry.folder, entry]));
  for (const row of plannedFile.planned) {
    const entry = byFolder.get(row.id);
    if (entry && entry.status !== 'seed') {
      throw new PlannedError(
        PLANNED_CODES.liveOverlap,
        `planned-themes.json: id ${JSON.stringify(row.id)} is already a ${entry.status} folder in mockups.json`,
        { id: row.id },
      );
    }
  }
  for (const row of plannedFile.planned) {
    const entry = byFolder.get(row.id);
    if (entry && entry.status === 'seed') {
      throw new PlannedError(
        PLANNED_CODES.seedOverlap,
        `planned-themes.json: id ${JSON.stringify(row.id)} is already a seed folder in mockups.json - the merge supplies it`,
        { id: row.id },
      );
    }
  }
  return true;
}

/**
 * Merge the planned rows with the manifest's unbuilt entries into one ordered
 * shelf model. Shape-validates only (a merge must stay total for shape-valid
 * input); de-dupes by folder with the manifest winning; derives status from
 * the manifest entry's own status; sorts by order then id, never locale.
 */
export function plannedEntries(manifest, plannedFile) {
  validatePlannedShape(plannedFile);
  const mockups = isPlainObject(manifest) && Array.isArray(manifest.mockups) ? manifest.mockups : [];
  const byFolder = new Map();
  for (const row of plannedFile.planned) {
    byFolder.set(row.id, {
      id: row.id,
      title: row.title,
      subtitle: row.subtitle,
      density: row.density,
      tags: [...row.tags],
      palette: [...row.palette],
      components: Array.isArray(row.components) ? [...row.components] : [],
      order: row.order,
      status: 'Planned',
      source: 'planned',
    });
  }
  for (const entry of mockups) {
    if (entry.status === 'live') {
      byFolder.delete(entry.folder);
      continue;
    }
    if (entry.status !== 'seed' && entry.status !== 'draft') continue;
    byFolder.set(entry.folder, {
      id: entry.folder,
      title: entry.title,
      subtitle: entry.subtitle,
      density: entry.density,
      tags: Array.isArray(entry.tags) ? [...entry.tags] : [],
      palette: Array.isArray(entry.palette) ? [...entry.palette] : [],
      components: [],
      order: entry.order,
      status: entry.status === 'seed' ? 'Seeded' : 'Building',
      source: 'manifest',
    });
  }
  return [...byFolder.values()].sort(
    (a, b) => a.order - b.order || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  );
}
