#!/usr/bin/env node
/**
 * Reorganisation CLI for kracked_designs.
 *
 *   node scripts/reorganize.mjs                      # dry run (default)
 *   node scripts/reorganize.mjs --apply              # execute the plan
 *   node scripts/reorganize.mjs --include-tentative  # also plan the undecided moves
 *   node scripts/reorganize.mjs --only mockup-01     # one action (repeatable)
 *   node scripts/reorganize.mjs --json               # machine-readable
 *
 * Exit: 0 ok, 1 conflict or verification failure, 2 bad usage.
 * A dry run never writes. A conflict exits 1 even in dry-run so CI catches a bad table.
 */

import { parseArgs } from 'node:util';

import { buildPlan, applyPlan, MOVE_TABLE } from './lib/moves.mjs';

const USAGE = `kracked_designs reorganisation

Usage:
  node scripts/reorganize.mjs [--apply] [--include-tentative] [--only <id>] [--json]

Options:
  --apply              Execute the plan. Without it, nothing is written.
  --include-tentative  Include moves whose destination is still undecided.
  --only <id>          Restrict to one action id (repeatable).
  --json               Print JSON only.

Exit: 0 ok, 1 conflict/verification failure, 2 bad usage`;

const STATE_LABEL = {
  pending: 'pending ',
  'skip-done': 'skip-done',
  'skip-absent': 'skip-absent',
  conflict: 'CONFLICT',
  noop: 'noop    ',
};

async function main() {
  let parsed;
  try {
    parsed = parseArgs({
      allowPositionals: true,
      strict: true,
      options: {
        apply: { type: 'boolean', default: false },
        'include-tentative': { type: 'boolean', default: false },
        only: { type: 'string', multiple: true, default: [] },
        json: { type: 'boolean', default: false },
        help: { type: 'boolean', short: 'h', default: false },
      },
    });
  } catch (err) {
    console.error(`error: ${err.message}\n`);
    console.error(USAGE);
    process.exitCode = 2;
    return;
  }

  const { values, positionals } = parsed;
  if (values.help) {
    console.log(USAGE);
    return;
  }
  if (positionals.length) {
    console.error(`error: unexpected argument "${positionals[0]}"\n`);
    console.error(USAGE);
    process.exitCode = 2;
    return;
  }

  const rootDir = process.cwd();
  let table = MOVE_TABLE;
  if (values.only.length) {
    const wanted = new Set(values.only);
    const unknown = [...wanted].filter((id) => !MOVE_TABLE.some((a) => a.id === id));
    if (unknown.length) {
      console.error(`error: unknown action id(s): ${unknown.join(', ')}`);
      process.exitCode = 2;
      return;
    }
    table = MOVE_TABLE.filter((a) => wanted.has(a.id));
  }

  const dryRun = !values.apply;
  const actions = await buildPlan(rootDir, { includeTentative: values['include-tentative'], table });
  const conflicts = actions.filter((a) => a.state === 'conflict');

  let outcomes = [];
  if (!conflicts.length) {
    outcomes = await applyPlan(rootDir, actions, { dryRun, table });
  }

  const counts = {};
  for (const a of actions) counts[a.state] = (counts[a.state] ?? 0) + 1;
  const moved = outcomes.filter((o) => o.outcome === 'moved' || o.outcome === 'deleted').length;
  const skipped = outcomes.filter((o) => o.outcome !== 'moved' && o.outcome !== 'deleted').length;

  if (values.json) {
    console.log(JSON.stringify({ dryRun, actions, outcomes, counts, ok: !conflicts.length }, null, 2));
    process.exitCode = conflicts.length ? 1 : 0;
    return;
  }

  if (dryRun) console.log('\nDRY RUN — nothing will change. Use --apply to execute.\n');
  else console.log('\nAPPLYING\n');

  for (const [state, n] of Object.entries(counts).sort()) {
    console.log(`  ${STATE_LABEL[state] ?? state} ${String(n).padStart(3)}`);
  }
  console.log('');

  for (const a of actions) {
    if (a.state === 'skip-done' && !values.only.length) continue;
    const arrow = a.kind === 'delete' ? '✕ delete' : '←';
    const to = a.to ? `${a.to}  ${arrow}` : `${arrow}`;
    console.log(`  [${(STATE_LABEL[a.state] ?? a.state).trim()}] ${to} ${a.from}`);
    if (a.state === 'conflict') console.log(`            ${a.detail}`);
  }

  if (conflicts.length) {
    console.log(`\n  ✗ ${conflicts.length} conflict(s) — nothing was applied.\n`);
  } else if (dryRun) {
    console.log(`\n  ✓ plan is clean — ${counts.pending ?? 0} action(s) ready.\n`);
  } else {
    console.log(`\n  ✓ applied ${moved} moves, skipped ${skipped}\n`);
  }

  process.exitCode = conflicts.length ? 1 : 0;
}

main().catch((err) => {
  console.error(`error: ${err.stack || err.message}`);
  process.exitCode = 1;
});
