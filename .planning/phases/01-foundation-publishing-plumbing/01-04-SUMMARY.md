---
phase: 01-foundation-publishing-plumbing
plan: 04
status: complete
requirements: [FNDN-05]
commits: [2bbcdf6]
---

# 01-04 Summary — Declarative move engine

## Outcome

The entire Phase 2 reorganisation is now **data**, not a checklist. `node scripts/reorganize.mjs` prints a 49-action plan and writes nothing.

| Artifact | Purpose |
|---|---|
| `scripts/lib/moves.mjs` | `MOVE_TABLE` (52 entries), `buildPlan`, `applyPlan`, `listTree` |
| `scripts/reorganize.mjs` | CLI: dry run by default, `--apply`, `--include-tentative`, `--only <id>`, `--json` |
| `scripts/lib/moves.test.mjs` | 11 tests, including a real synthetic git repo |

## Plan against the current tree

```
pending     49   (16 mockups + 31 references + 1 delete + 1 park)
skip-done    1   wtrp_weather_telemetry_relay_platform.html (author already moved it)
conflict     0
tentative    2   excluded unless --include-tentative
```

## Guarantees, and how each is proven

| Guarantee | Proof |
|---|---|
| Dry run writes nothing | test: `listTree` identical before/after; CLI: `git status` unchanged |
| History follows a moved file | test: `git log --follow` on the destination reaches the pre-move commit (`R100` rename) |
| Untracked files still move | test: `git mv` raises `fatal`, so the engine pre-creates the directory and falls back to `rename` |
| Hash verified after every move | `moveOne` re-hashes destination and throws on mismatch; also asserts the source is gone |
| Delete cannot hit the wrong file | `expectSha256` recorded (`a9f2c9f2…`), verified equal to `cyberpunk_ui/index.html` before the table was written |
| Idempotent | test: second pass yields `skip-done`/`skip-absent` and an unchanged tree |
| No path escapes the repo | every `from`/`to` passes through `normalisePath`; `.git/` and `.planning/` are refused |
| Conflicts never get applied | dry run exits 1 on any `conflict` and `applyPlan` is never reached |

## Design decisions worth knowing

- **Clips are renamed on intake.** `…_compressed.mp4` → `wipeout_ui/references/<basename>.mp4`, so site links read naturally and the `_compressed` suffix does not leak into the catalogue. The uncompressed originals are never referenced by the table — they stay gitignored in place.
- **The neo-brutalist split is decided.** Seven `.webp` tiles become `appliance_ui/references/neo-brutalist-tile-N.webp`; five screenshots become `financial_audit_ui/references/neo-brutalist-dossier-NNNNNN.png`. This resolves the "judge by content" line in ROADMAP with a concrete, reviewable mapping rather than leaving it to Phase 2.
- **Two references stay tentative** (`600f21a7…` isometric city render, `798215114_…` teal/mint geometry). They only apply with `--include-tentative`, after Phase 2 inspects them against the target palette.
- **`wtrp` is `skip-done`, not an error.** The author moved it already; the engine verifies the destination exists rather than failing.

## Deviation

A typo in the first Wipeout still's timestamp (`173414` instead of `013414`) produced one `skip-absent` action. Caught immediately by the state breakdown, fixed before commit. This is exactly the failure mode a dry run exists to surface.

## Phase 2 handoff

Run `node scripts/reorganize.mjs` to review, then `node scripts/reorganize.mjs --apply`, then `node scripts/catalog.mjs validate`. The move table needs no edits — Phase 2 adds new manifest entries for the 16 incoming themes and rewrites READMEs.
