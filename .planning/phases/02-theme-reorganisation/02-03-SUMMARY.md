# Phase 2, Plan 03 — Close the gate

**Status:** Complete

## What changed

| Item | Before | After |
|---|---|---|
| `CHK-02-pending-reference` | warn | **error** |
| `CHK-03-pending-move` | warn | **error** |
| `CHK-05-backticked-path` | warn | **error** |
| `CHK-05-dead-link` | warn | **error** |
| `PENDING_CODES` | 3 codes | empty (kept as an export so `catalog.mjs` needs no change) |

Messages were reworded to describe a real failure rather than "pending Phase 2".
Codes were not renumbered, so Phase 1's documentation still applies.

## The two dead links

- `first_order_ui/README.md` §1.4 named a `DESIGN.md` that never existed. The real
  design-system document is `galactic_empire_first_order_bridge_tactical_consoles_design_system.md`
  in the same folder; the heading now names it.
- `shoes_ui/README.md` listed `vectra-tread-landing.html`, which never existed.
  The file is `index.html`; the entry now points there.

## `references/INDEX.md`

An orphan/seed register with a `Path | Status | Intended destination | Notes`
table, covering the seed poster, the parked Prism Folio screenshot, the two
near-duplicate mood images, the four uncommitted Wipeout originals, and the
over-sized "compressed" clip that grew from 14.7 MB to 22.0 MB. Only paths that
exist on disk are backticked, because the validator now fails on a backticked
path that does not resolve.

## Tests

- `manifest.test.mjs` asserts the real 22-entry count (was 8).
- The dead-link test now asserts `error` severity for both codes.
- A new test proves a loose root mockup is an error.
- `moves.test.mjs` asserts the corrected table: `duplicate-wtrp`, `duplicate-tsds-root`,
  `rename-first-order-bridge`, no tentative actions, unique ids.

`node --test scripts/lib/` — 38 tests pass.

## Gate state

```
node scripts/catalog.mjs validate          → 0 errors, 0 warnings
node scripts/catalog.mjs validate --strict → exit 0
```

This is the gate Phase 3 and Phase 4 build on.
