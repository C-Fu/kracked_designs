import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { access, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  EMPTY_PLANNED_FILE,
  PLANNED_CODES,
  PLANNED_ROW_KEYS,
  PLANNED_ROW_OPTIONAL_KEYS,
  SHELF_STATUSES,
  PlannedError,
  loadPlanned,
  plannedEntries,
  validatePlannedFile,
  validatePlannedShape,
} from './planned.mjs';
import { liveThemeFolders } from './themes.mjs';

/** Minimal valid row, overridable per test. */
function row(overrides = {}) {
  return {
    id: 'demo_ui',
    title: 'Demo',
    subtitle: 'Demo subtitle',
    density: 'consumer',
    tags: ['demo'],
    palette: ['#FFFFFF'],
    order: 1,
    ...overrides,
  };
}

function plannedFile(...rows) {
  return { schemaVersion: 1, planned: rows };
}

/** Minimal manifest entry, overridable per test. */
function entry(overrides = {}) {
  return {
    id: 'seed_ui',
    folder: 'seed_ui',
    title: 'Seed',
    subtitle: 'Seed subtitle',
    density: 'consumer',
    tags: ['seed'],
    palette: ['#000000'],
    order: 20,
    status: 'seed',
    ...overrides,
  };
}

function manifestWith(...entries) {
  return { schemaVersion: 1, mockups: entries };
}

/** Assertion predicate: a PlannedError with `code` whose message names each pattern. */
function throwsWith(code, ...names) {
  return (err) => {
    assert.ok(err instanceof PlannedError, `expected a PlannedError, got ${err}`);
    assert.equal(err.code, code);
    for (const name of names) assert.match(err.message, new RegExp(name));
    return true;
  };
}

test('PLANNED_CODES pins the five named failures', () => {
  assert.deepEqual(PLANNED_CODES, {
    invalidData: 'PLAN-01-invalid-data',
    liveOverlap: 'PLAN-02-live-overlap',
    duplicateId: 'PLAN-03-duplicate-id',
    idConvention: 'PLAN-04-id-convention',
    seedOverlap: 'PLAN-05-seed-overlap',
  });
  assert.ok(Object.isFrozen(PLANNED_CODES));
});

test('SHELF_STATUSES is the derived status vocabulary in display order', () => {
  assert.deepEqual([...SHELF_STATUSES], ['Planned', 'Seeded', 'Building']);
  assert.ok(Object.isFrozen(SHELF_STATUSES));
});

test('PLANNED_ROW_OPTIONAL_KEYS is the frozen optional set beside the required seven', () => {
  assert.deepEqual([...PLANNED_ROW_OPTIONAL_KEYS], ['components']);
  assert.ok(Object.isFrozen(PLANNED_ROW_OPTIONAL_KEYS));
  assert.ok(!PLANNED_ROW_KEYS.includes('components'));
});

test('EMPTY_PLANNED_FILE is deeply frozen and needs no special-casing', () => {
  assert.ok(Object.isFrozen(EMPTY_PLANNED_FILE));
  assert.ok(Object.isFrozen(EMPTY_PLANNED_FILE.planned));
  assert.equal(validatePlannedShape(EMPTY_PLANNED_FILE), true);
  assert.deepEqual(plannedEntries(manifestWith(), EMPTY_PLANNED_FILE), []);
});

test('validatePlannedShape rejects null, arrays and non-objects', () => {
  for (const bad of [null, undefined, [], ['x'], 'x', 1, true]) {
    assert.throws(() => validatePlannedShape(bad), throwsWith(PLANNED_CODES.invalidData, 'object'));
  }
});

test('validatePlannedShape requires exactly the schemaVersion and planned keys', () => {
  assert.throws(() => validatePlannedShape({ planned: [] }), throwsWith(PLANNED_CODES.invalidData, 'schemaVersion'));
  assert.throws(() => validatePlannedShape({ schemaVersion: 1 }), throwsWith(PLANNED_CODES.invalidData, 'planned'));
  assert.throws(
    () => validatePlannedShape({ schemaVersion: 1, planned: [], themes: {} }),
    throwsWith(PLANNED_CODES.invalidData, 'themes'),
  );
});

test('validatePlannedShape pins schemaVersion 1 and an array of rows', () => {
  for (const bad of [2, '1', null]) {
    assert.throws(
      () => validatePlannedShape({ schemaVersion: bad, planned: [] }),
      throwsWith(PLANNED_CODES.invalidData, 'schemaVersion'),
    );
  }
  assert.throws(
    () => validatePlannedShape({ schemaVersion: 1, planned: {} }),
    throwsWith(PLANNED_CODES.invalidData, 'planned'),
  );
  assert.equal(validatePlannedShape(plannedFile()), true); // the final drained state
});

test('validatePlannedShape rejects a row missing any of the seven fields', () => {
  for (const key of PLANNED_ROW_KEYS) {
    const bad = row();
    delete bad[key];
    assert.throws(() => validatePlannedShape(plannedFile(bad)), throwsWith(PLANNED_CODES.invalidData, key));
  }
});

test('validatePlannedShape rejects any extra row key, including a stored status', () => {
  assert.throws(
    () => validatePlannedShape(plannedFile(row({ status: 'Planned' }))),
    throwsWith(PLANNED_CODES.invalidData, 'status'),
  );
  assert.throws(
    () => validatePlannedShape(plannedFile(row({ extra: 1 }))),
    throwsWith(PLANNED_CODES.invalidData, 'extra'),
  );
});

test('validatePlannedShape rejects empty or control-laden strings', () => {
  assert.throws(
    () => validatePlannedShape(plannedFile(row({ title: '' }))),
    throwsWith(PLANNED_CODES.invalidData, 'planned\\[0\\]', 'title'),
  );
  assert.throws(
    () => validatePlannedShape(plannedFile(row({ subtitle: '' }))),
    throwsWith(PLANNED_CODES.invalidData, 'subtitle'),
  );
  for (const bad of ['a\u0000b', 'a\nb', 'a\u007Fb', '\uFEFFa']) {
    assert.throws(() => validatePlannedShape(plannedFile(row({ title: bad }))), throwsWith(PLANNED_CODES.invalidData, 'control'));
  }
  assert.throws(
    () => validatePlannedShape(plannedFile(row({ id: 'a\u0001_ui' }))),
    throwsWith(PLANNED_CODES.invalidData, 'id'),
  );
  assert.throws(
    () => validatePlannedShape(plannedFile(row({ tags: ['ok', 'bad\u0000'] }))),
    throwsWith(PLANNED_CODES.invalidData, 'tags'),
  );
});

test('validatePlannedShape rejects a density outside DENSITIES', () => {
  for (const density of ['consumer', 'enterprise']) {
    assert.equal(validatePlannedShape(plannedFile(row({ density }))), true);
  }
  assert.throws(
    () => validatePlannedShape(plannedFile(row({ density: 'military' }))),
    throwsWith(PLANNED_CODES.invalidData, 'density'),
  );
});

test('validatePlannedShape rejects tags that are not arrays of non-empty strings', () => {
  for (const tags of ['naval', ['naval', ''], ['naval', 7], null]) {
    assert.throws(() => validatePlannedShape(plannedFile(row({ tags }))), throwsWith(PLANNED_CODES.invalidData, 'tags'));
  }
});

test('validatePlannedShape accepts optional components: absent, empty or a string array', () => {
  assert.equal(validatePlannedShape(plannedFile(row())), true);
  assert.equal(validatePlannedShape(plannedFile(row({ components: [] }))), true);
  assert.equal(validatePlannedShape(plannedFile(row({ components: ['A_B', 'C_D'] }))), true);
});

test('validatePlannedShape rejects malformed components as PLAN-01 naming the field', () => {
  for (const components of ['x', [1], [''], ['a\u0000b'], null, {}]) {
    assert.throws(
      () => validatePlannedShape(plannedFile(row({ components }))),
      throwsWith(PLANNED_CODES.invalidData, 'planned\\[0\\]', 'components'),
    );
  }
});

test('validatePlannedShape still rejects an unknown key beside valid components', () => {
  assert.throws(
    () => validatePlannedShape(plannedFile(row({ components: ['A'], extra: 1 }))),
    throwsWith(PLANNED_CODES.invalidData, 'extra'),
  );
});

test('validatePlannedShape requires 1-6 hex palette entries', () => {
  const palettes = [
    [],
    ['#000000', '#111111', '#222222', '#333333', '#444444', '#555555', '#666666'],
    ['#FFF'],
    ['red'],
    [7],
  ];
  for (const palette of palettes) {
    assert.throws(() => validatePlannedShape(plannedFile(row({ palette }))), throwsWith(PLANNED_CODES.invalidData, 'palette'));
  }
  assert.equal(validatePlannedShape(plannedFile(row({ palette: ['#000000', '#AbCdEf'] }))), true);
});

test('validatePlannedShape requires a finite numeric order', () => {
  for (const order of ['1', NaN, Infinity, -Infinity, null]) {
    assert.throws(() => validatePlannedShape(plannedFile(row({ order }))), throwsWith(PLANNED_CODES.invalidData, 'order'));
  }
});

test('validatePlannedShape rejects duplicate order as PLAN-01', () => {
  assert.throws(
    () => validatePlannedShape(plannedFile(row({ id: 'a_ui', order: 3 }), row({ id: 'b_ui', order: 3 }))),
    throwsWith(PLANNED_CODES.invalidData, 'planned\\[1\\]', 'duplicate order'),
  );
});

test('validatePlannedShape rejects duplicate id as PLAN-03', () => {
  assert.throws(
    () => validatePlannedShape(plannedFile(row({ id: 'a_ui', order: 1 }), row({ id: 'a_ui', order: 2 }))),
    throwsWith(PLANNED_CODES.duplicateId, 'planned\\[1\\]', 'a_ui'),
  );
});

test('loadPlanned reads planned-themes.json, strips one leading BOM and names bad files', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'kd-planned-'));
  try {
    await assert.rejects(() => loadPlanned(dir), throwsWith(PLANNED_CODES.invalidData, 'planned-themes\\.json'));

    const good = plannedFile(row());
    await writeFile(join(dir, 'planned-themes.json'), JSON.stringify(good), 'utf8');
    assert.deepEqual(await loadPlanned(dir), good);

    await writeFile(join(dir, 'planned-themes.json'), '\uFEFF' + JSON.stringify(good), 'utf8');
    assert.deepEqual(await loadPlanned(dir), good);

    await writeFile(join(dir, 'planned-themes.json'), '{ not json', 'utf8');
    await assert.rejects(() => loadPlanned(dir), throwsWith(PLANNED_CODES.invalidData, 'planned-themes\\.json'));

    await writeFile(
      join(dir, 'planned-themes.json'),
      JSON.stringify(plannedFile(row({ title: '' }))),
      'utf8',
    );
    await assert.rejects(() => loadPlanned(dir), throwsWith(PLANNED_CODES.invalidData, 'title'));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('validatePlannedFile rejects ids that are not theme folder names (PLAN-04)', () => {
  const manifest = manifestWith(entry());
  for (const id of ['submarine_sonar', 'System7_ui', 'foo_ui/', '../x_ui', 'foo bar_ui']) {
    assert.throws(
      () => validatePlannedFile(plannedFile(row({ id })), manifest),
      throwsWith(PLANNED_CODES.idConvention, 'id'),
    );
  }
});

test('validatePlannedFile rejects an id overlapping a live or draft folder (PLAN-02)', () => {
  const manifest = manifestWith(
    entry({ id: 'live_ui', folder: 'live_ui', status: 'live' }),
    entry({ id: 'draft_ui', folder: 'draft_ui', status: 'draft' }),
  );
  for (const id of ['live_ui', 'draft_ui']) {
    assert.throws(
      () => validatePlannedFile(plannedFile(row({ id })), manifest),
      throwsWith(PLANNED_CODES.liveOverlap, id),
    );
  }
});

test('validatePlannedFile rejects an id overlapping a seed folder (PLAN-05)', () => {
  const manifest = manifestWith(entry({ id: 'seed_ui', folder: 'seed_ui', status: 'seed' }));
  assert.throws(
    () => validatePlannedFile(plannedFile(row({ id: 'seed_ui' })), manifest),
    throwsWith(PLANNED_CODES.seedOverlap, 'seed_ui'),
  );
});

test('validatePlannedFile checks convention before overlap', () => {
  const manifest = manifestWith(entry({ id: 'live_ui', folder: 'live_ui', status: 'live' }));
  const file = plannedFile(row({ id: 'live_ui', order: 1 }), row({ id: 'BadName', order: 2 }));
  assert.throws(() => validatePlannedFile(file, manifest), throwsWith(PLANNED_CODES.idConvention, 'BadName'));
});

test('validatePlannedFile checks live overlap before seed overlap', () => {
  const manifest = manifestWith(
    entry({ id: 'live_ui', folder: 'live_ui', status: 'live' }),
    entry({ id: 'seed_ui', folder: 'seed_ui', status: 'seed' }),
  );
  const file = plannedFile(row({ id: 'seed_ui', order: 1 }), row({ id: 'live_ui', order: 2 }));
  assert.throws(() => validatePlannedFile(file, manifest), throwsWith(PLANNED_CODES.liveOverlap, 'live_ui'));
});

test('validatePlannedFile accepts a non-overlapping planned file', () => {
  const manifest = manifestWith(
    entry({ id: 'live_ui', folder: 'live_ui', status: 'live' }),
    entry({ id: 'seed_ui', folder: 'seed_ui', status: 'seed' }),
  );
  assert.equal(validatePlannedFile(plannedFile(row({ id: 'fresh_ui' })), manifest), true);
});

test('plannedEntries merges planned rows and the manifest seed in order', () => {
  const manifest = manifestWith(entry({ order: 9 }));
  const file = plannedFile(row({ id: 'b_ui', order: 2 }), row({ id: 'a_ui', order: 1 }));
  const items = plannedEntries(manifest, file);
  assert.deepEqual(items.map((item) => item.id), ['a_ui', 'b_ui', 'seed_ui']);
  assert.deepEqual(items.map((item) => item.status), ['Planned', 'Planned', 'Seeded']);
});

test('plannedEntries drops a planned row whose id is the seed', () => {
  const manifest = manifestWith(entry({ order: 5, title: 'From manifest' }));
  const file = plannedFile(row({ id: 'seed_ui', order: 1, title: 'From planned' }));
  const items = plannedEntries(manifest, file);
  assert.equal(items.length, 1);
  assert.equal(items[0].status, 'Seeded');
  assert.equal(items[0].title, 'From manifest');
  assert.equal(items[0].source, 'manifest');
});

test('plannedEntries derives status from the manifest and never shows live entries', () => {
  const manifest = manifestWith(
    entry({ id: 'seed_ui', folder: 'seed_ui', status: 'seed', order: 10 }),
    entry({ id: 'draft_ui', folder: 'draft_ui', status: 'draft', order: 11 }),
    entry({ id: 'live_ui', folder: 'live_ui', status: 'live', order: 12 }),
  );
  const file = plannedFile(
    row({ id: 'planned_ui', order: 1 }),
    row({ id: 'live_ui', order: 2 }),
    row({ id: 'draft_ui', order: 3 }),
  );
  const items = plannedEntries(manifest, file);
  assert.deepEqual(
    items.map((item) => [item.id, item.status, item.source]),
    [
      ['planned_ui', 'Planned', 'planned'],
      ['seed_ui', 'Seeded', 'manifest'],
      ['draft_ui', 'Building', 'manifest'],
    ],
  );
});

test('plannedEntries returns fresh items with exactly the shelf fields', () => {
  const file = plannedFile(row({ id: 'a_ui', tags: ['x'], palette: ['#000000'] }));
  const items = plannedEntries(manifestWith(), file);
  assert.deepEqual(Object.keys(items[0]).sort(), [
    'components',
    'density',
    'id',
    'order',
    'palette',
    'source',
    'status',
    'subtitle',
    'tags',
    'title',
  ]);
  assert.notEqual(items[0].tags, file.planned[0].tags);
  assert.notEqual(items[0].palette, file.planned[0].palette);
  items[0].tags.push('mutated');
  assert.deepEqual(file.planned[0].tags, ['x']);
});

test('plannedEntries copies row components and gives manifest-sourced items an empty list', () => {
  const manifest = manifestWith(entry());
  const file = plannedFile(
    row({ id: 'a_ui', components: ['A_B', 'C_D'] }),
    row({ id: 'b_ui', order: 2 }),
  );
  const items = plannedEntries(manifest, file);
  const a = items.find((item) => item.id === 'a_ui');
  const b = items.find((item) => item.id === 'b_ui');
  const seed = items.find((item) => item.id === 'seed_ui');
  assert.deepEqual(a.components, ['A_B', 'C_D']);
  assert.notEqual(a.components, file.planned[0].components);
  a.components.push('MUTATED');
  assert.deepEqual(file.planned[0].components, ['A_B', 'C_D']);
  assert.deepEqual(b.components, []);
  assert.deepEqual(seed.components, []);
});

test('plannedEntries breaks a cross-source order tie by id, deterministically', () => {
  const manifest = manifestWith(entry({ id: 'a_ui', folder: 'a_ui', order: 5 }));
  const file = plannedFile(row({ id: 'b_ui', order: 5 }));
  assert.deepEqual(plannedEntries(manifest, file).map((item) => item.id), ['a_ui', 'b_ui']);
});

// ─── Real-tree acceptance ────────────────────────────────────────────────────

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const realManifest = JSON.parse(readFileSync(join(root, 'mockups.json'), 'utf8'));

/** The 16 pinned concepts in build order - a typo'd id fails here, not just FOLDER_RE. */
const REQUIRED_IDS = [
  'submarine_sonar_ui',
  'mission_control_ui',
  'nuclear_control_ui',
  'air_traffic_ui',
  'trading_terminal_ui',
  'icu_monitor_ui',
  'synth_hardware_ui',
  'drum_machine_ui',
  'watchmaker_ui',
  'coffee_bar_ui',
  'bookshop_ui',
  'botanical_ui',
  'system7_ui',
  'evangelion_ui',
  'steampunk_ui',
  'art_deco_ui',
];

test('the shipped planned-themes.json holds exactly the 16 pinned concepts', async () => {
  const file = await loadPlanned(root);
  assert.equal(file.planned.length, 16);
  assert.deepEqual(file.planned.map((r) => r.id).sort(), [...REQUIRED_IDS].sort());
  assert.deepEqual(file.planned.map((r) => r.order), Array.from({ length: 16 }, (_, i) => i + 1));
});

test('no planned row stores a status and the raw file is BOM-free LF ending in one newline', async () => {
  const file = await loadPlanned(root);
  for (const r of file.planned) {
    assert.ok(!Object.prototype.hasOwnProperty.call(r, 'status'), `${r.id} stores a status`);
  }
  const raw = await readFile(join(root, 'planned-themes.json'), 'utf8');
  assert.ok(!raw.includes('\r'));
  assert.ok(raw.endsWith('\n') && !raw.endsWith('\n\n'));
  assert.notEqual(raw.charCodeAt(0), 0xfeff);
});

test('every shipped planned row declares a real component inventory', async () => {
  const file = await loadPlanned(root);
  for (const r of file.planned) {
    assert.ok(Array.isArray(r.components), `${r.id} has no components array`);
    assert.ok(r.components.length >= 2, `${r.id} declares ${r.components.length} components`);
    for (const name of r.components) {
      assert.match(name, /^[A-Z][A-Z0-9_]*$/, `${r.id}: ${JSON.stringify(name)}`);
    }
  }
});

test('validatePlannedFile passes on the shipped file and the shipped manifest', async () => {
  const file = await loadPlanned(root);
  assert.equal(validatePlannedFile(file, realManifest), true);
});

test('no planned id is a manifest folder or an existing _ui folder on disk', async () => {
  const file = await loadPlanned(root);
  const folders = new Set(realManifest.mockups.map((e) => e.folder));
  for (const r of file.planned) {
    assert.ok(!folders.has(r.id), `${r.id} is already a manifest folder`);
    const exists = await access(join(root, r.id)).then(
      () => true,
      () => false,
    );
    assert.equal(exists, false, `${r.id}/ exists on disk`);
  }
});

test('plannedEntries returns the 17-item shelf with the seed exactly once', async () => {
  const file = await loadPlanned(root);
  const items = plannedEntries(realManifest, file);
  assert.equal(items.length, 17);
  const seeds = items.filter((item) => item.id === 'abstract_brutalist_ui');
  assert.equal(seeds.length, 1);
  assert.equal(seeds[0].status, 'Seeded');
  for (const item of items) {
    if (item.id === 'abstract_brutalist_ui') continue;
    assert.equal(item.status, 'Planned', `${item.id} should be Planned`);
  }
  const sorted = [...items].sort((a, b) => a.order - b.order || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  assert.deepEqual(items.map((item) => item.id), sorted.map((item) => item.id));
  assert.equal(items[items.length - 1].id, 'abstract_brutalist_ui');
});

test('PLAN-02 fires on exactly the folders liveThemeFolders(manifest) calls live', async () => {
  const live = new Set(liveThemeFolders(realManifest));
  for (const e of realManifest.mockups) {
    const file = plannedFile(row({ id: e.folder }));
    if (live.has(e.folder)) {
      assert.throws(() => validatePlannedFile(file, realManifest), throwsWith(PLANNED_CODES.liveOverlap, e.folder));
    } else if (e.status === 'seed') {
      assert.throws(() => validatePlannedFile(file, realManifest), throwsWith(PLANNED_CODES.seedOverlap, e.folder));
    } else {
      assert.equal(validatePlannedFile(file, realManifest), true);
    }
  }
  const shipped = await loadPlanned(root);
  for (const r of shipped.planned) assert.ok(!live.has(r.id), `${r.id} overlaps a live folder`);
});
