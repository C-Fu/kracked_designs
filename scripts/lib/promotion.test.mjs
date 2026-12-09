import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  PLANNED_CODES,
  PlannedError,
  loadPlanned,
  plannedEntries,
  validatePlannedFile,
} from './planned.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const realManifest = JSON.parse(readFileSync(join(root, 'mockups.json'), 'utf8'));
const realPlanned = JSON.parse(readFileSync(join(root, 'planned-themes.json'), 'utf8'));
const promotionDoc = readFileSync(join(root, 'PROMOTION.md'), 'utf8');

/** Minimal planned row, overridable per test. */
function row(overrides = {}) {
  return {
    id: 'fresh_ui',
    title: 'Fresh',
    subtitle: 'A planned theme.',
    density: 'consumer',
    tags: ['planned'],
    palette: ['#FFFFFF'],
    order: 1,
    ...overrides,
  };
}

/** Minimal manifest entry: validatePlannedFile only reads folder and status. */
function entry(folder, status) {
  return { id: folder, folder, status };
}

function manifestWith(...entries) {
  return { schemaVersion: 1, mockups: entries };
}

test('PROMOTION.md pins every step and every guard code', () => {
  const pins = [
    'mockup',
    'README',
    'mockups.json',
    'themes.json',
    'planned-themes.json',
    'validate --strict',
    'generate --check',
    'PLAN-01-invalid-data',
    'PLAN-02-live-overlap',
    'PLAN-03-duplicate-id',
    'PLAN-04-id-convention',
    'PLAN-05-seed-overlap',
    // the seed flip is variant mode, and variant mode is what --page selects
    'variant mode',
    '--page',
  ];
  for (const pin of pins) {
    assert.ok(promotionDoc.includes(pin), `PROMOTION.md must contain ${JSON.stringify(pin)}`);
  }
});

test('a half-promotion cannot pass: planned row for a live folder is PLAN-02, for a seed PLAN-05', () => {
  const manifest = manifestWith(entry('live_ui', 'live'), entry('seed_ui', 'seed'));

  assert.throws(
    () => validatePlannedFile({ schemaVersion: 1, planned: [row({ id: 'live_ui' })] }, manifest),
    (err) => {
      assert.ok(err instanceof PlannedError);
      assert.equal(err.code, PLANNED_CODES.liveOverlap);
      assert.match(err.message, /live_ui/);
      return true;
    },
  );

  assert.throws(
    () => validatePlannedFile({ schemaVersion: 1, planned: [row({ id: 'seed_ui' })] }, manifest),
    (err) => {
      assert.ok(err instanceof PlannedError);
      assert.equal(err.code, PLANNED_CODES.seedOverlap);
      assert.match(err.message, /seed_ui/);
      return true;
    },
  );
});

test('the real tree is disjoint: no planned id is a manifest folder or an on-disk _ui folder', async () => {
  const folders = new Set(realManifest.mockups.map((e) => e.folder));
  for (const r of realPlanned.planned) {
    assert.ok(!folders.has(r.id), `${r.id} is already a manifest folder`);
    const exists = await access(join(root, r.id)).then(
      () => true,
      () => false,
    );
    assert.equal(exists, false, `${r.id}/ exists on disk`);
  }
  const merged = plannedEntries(realManifest, realPlanned);
  const seeds = merged.filter((item) => item.id === 'abstract_brutalist_ui');
  assert.equal(seeds.length, 1, 'the seed appears exactly once');
  assert.equal(seeds[0].status, 'Seeded');
});

test('draining one row still validates and drops exactly that item from the merge', async () => {
  const shipped = await loadPlanned(root);
  const drained = structuredClone(shipped);
  const removed = drained.planned.splice(0, 1)[0];

  assert.equal(validatePlannedFile(drained, realManifest), true);

  const before = plannedEntries(realManifest, shipped);
  const after = plannedEntries(realManifest, drained);
  assert.equal(after.length, before.length - 1);
  assert.ok(!after.some((item) => item.id === removed.id), `${removed.id} must disappear`);
});
