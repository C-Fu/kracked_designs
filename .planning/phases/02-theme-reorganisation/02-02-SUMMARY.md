# Phase 2, Plan 02 — Execute the reorganisation

**Status:** Complete

## What happened

The 55-action move table was applied through `node scripts/reorganize.mjs --apply`
against a committed, frozen table (`bd7771d`).

### Pre-move baseline

`FILE-MOVES.md` captured the SHA-256 of all 55 source files **before** anything moved.

### Applied

`✓ applied 55 moves, skipped 0`.

### Post-move proof

| Check | Result |
|---|---|
| Every destination equals its source by SHA-256 | 55 / 55 `match` |
| Deletes: source gone | 3 / 3 |
| Deletes: the surviving duplicate still present with the same hash | 3 / 3 |
| Second dry run | `skip-done 52, skip-absent 3` — idempotent |
| Loose `.html` at repo root | 0 |
| Theme folders | 22 (21 built + 1 seed) |

## Corrections made during execution

Four things the original table had wrong, found by pixel inspection and by
checking the tree rather than trusting the roadmap:

1. `600f21a7…jpg` is a Harry Potter collage, **not** a CAD render → moved to `harry_potter_moodboard_ui/references/`.
2. `D9785234…jpg` is the Y2K bedroom, **not** a Harry Potter moodboard → moved to `yumeroom_ui/references/`.
3. `798215114_…jpg` seeds the planned abstract-brutalist theme → `abstract_brutalist_ui/references/` (a seed entry, not a built theme).
4. **`first_order_bridge_tactical_console_dark-red_and_light-white.html` was missing from the table entirely.** It would have been the only `.html` left at the repo root. Added as `rename-first-order-bridge` → `first_order_ui/bridge-console.html`. Its folder already held a byte-identical copy of the same file, which was removed.

Also found and fixed: `cyberpunk_ui`'s three reference clips (511 KB, already
committed) sat loose beside `index.html` rather than in `references/`; they were
moved with `git mv`. And six hash-named images inside `gundam_ui`, `harry_potter_moodboard_ui`,
`yumeroom_ui` and `shoes_ui` were given descriptive names and moved into those
folders' `references/`.

## A claim that did not survive checking

The research reported uncommitted mojibake damage in `harry_potter_moodboard_ui/index.html`.
It was false: the file is byte-identical to `HEAD` (25,335 bytes, 817 CRLF both),
`git hash-object --no-filters` equals the committed blob, and `git diff --ignore-cr-at-eol`
is empty. The `M` flag is a `core.autocrlf` artefact. Recorded as retracted in `02-RESEARCH.md`.

## Manifest

`mockups.json` rewritten to 22 entries: the 8 existing themes (references and
notes corrected to post-move reality), 13 incoming themes at orders 9–20, the
split-out `cyberpunk_light_ui` at 21, and the `abstract_brutalist_ui` seed at 22.
Palettes were extracted by counting literal `#RRGGBB` occurrences in each mockup,
not guessed. The incoming 13 carry `prompt_reconstructed: true` placeholders for
Phase 3 to replace with real reconstructions.
