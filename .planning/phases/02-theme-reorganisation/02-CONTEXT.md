# Phase 2: Theme Reorganisation - Context

**Gathered:** 2026-12-05
**Status:** Ready for planning
**Revised:** 2026-12-05 after research — three roadmap reference assignments were factually wrong; corrected below and confirmed against the pixels.

<domain>
## Phase Boundary

Move every mockup and every reference asset into exactly one lowercase `<subject>_ui/` folder, so the repo root holds only planning/tooling files. Nothing is lost, duplicated or accidentally edited. This phase does **not** write the folder READMEs (Phase 3) or the catalogue page (Phase 4); it only repairs README *links* that break because of a move.

Deliverables:
- 16 root mockups moved into their theme folders, two verified duplicates deleted, `teenage_engineering_ui` finished.
- Multi-page folders normalised (`bridge-console.html`, `dark-mode.html`, `design-system-reference.html`, `full-mockup.html`).
- All reference assets placed inside their theme's `references/`, hash-named files renamed meaningfully, the two unassignable ones resolved by inspection, orphans parked and logged in `references/INDEX.md`.
- One **seed theme** (`abstract_brutalist_ui`) that holds references for a mockup not yet built.
- `mockups.json` complete (24 entries incl. the seed), `node scripts/catalog.mjs validate` green with Phase 2's pending codes promoted to errors.

</domain>

<decisions>
## Implementation Decisions

### Move execution
- The reorganisation runs through `node scripts/reorganize.mjs --apply`, not by hand. The engine encodes the table; Phase 2 **amends** it first (see corrections below), then applies.
- Moves use `git mv` for tracked files so history follows; untracked files are `fs.rename`d after the destination directory exists, and verified by SHA-256 equality.
- A byte-identity baseline is captured from `git show HEAD:<path>` before any move, so success criterion 2 ("bytes unchanged, hash comparison not eyeball") is provable.

### Reference corrections (research verified by pixel inspection)
- `references/600f21a7…jpg` is a **Harry Potter collage**, not a CAD render → `harry_potter_moodboard_ui/references/harry-potter-collage.jpg`.
- `references/D9785234…jpg` is the **Y2K bedroom illustration**, not a Harry Potter moodboard → `yumeroom_ui/references/y2k-bedroom.jpg`.
- `references/798215114_…jpg` (teal/coral abstract) is the **seed for a future abstract-brutalist theme** → `abstract_brutalist_ui/references/`.
- The neo-brutalist split stays as planned: 7 `.webp` tiles → `appliance_ui/references/`, 5 screenshots → `financial_audit_ui/references/`.

### Duplicates that must not survive
- `wtrp_weather_telemetry_relay_platform.html` — still tracked at root and byte-identical to `teenage_engineering_ui/index.html`. The Phase 1 table marked it `skip-done` and would never remove it. It becomes a **verified delete** with `expectSha256`.
- `galactic_empire_first_order_bridge_tactical_consoles_design_system.md` at root — byte-identical to the `first_order_ui/` copy and absent from the table. Becomes a **verified delete**.
- `cyberpunk_hud_inventory_interface_dark.html` — unchanged plan, verified delete.

- **Seed theme encoding** — **Reversibility:** costly — every consumer (validator, catalogue generator, Phase 3 docs checker) reads `mockups.json`, so adding a `seed` status means three readers must agree on what it means. Getting it wrong means a ghost card in the catalogue or a build that demands an `index.html` that does not exist.
  - Chosen: add `seed` to `STATUSES`; a seed entry has **empty `pages`**; the manifest allows zero pages only when `status === 'seed'`; the validator requires a seed folder to exist and to contain at least one file under `references/`; any future catalogue generator must skip `seed` entries.

### Rename policy
- Descriptive names replace hash-named and stale ones (`JORDANTRIANGLEPFa` → `jordan-triangle-pf-a.png`, `257599_Microsoft…` → `metro-tiles.webp`, `teenage_engineering_ui`'s `.avif` → `teenage-engineering-ep-133-ko-ii.avif`).
- Compressed clips drop the `_compressed` suffix on intake.
- The four uncompressed originals are never moved or tracked; they stay gitignored in `references/wip3out/`, and that directory is kept because it is their only home.

### Validator strictness
- Promote to **error**: `CHK-02-pending-reference`, `CHK-03-pending-move`, `CHK-05-backticked-path`, and `CHK-05-dead-link` (for consistency — a dead link is a dead link whether backticked or not).
- `CHK-04-parent-access` and `CHK-06-bom` stay warnings.
- `PENDING_CODES` is emptied; it only ever suppressed the `(!)` marker in CLI output.

### Decided autonomously
- [Naming] id equals folder name — two-line edit in `mockups.json`; every consumer reads `folder`.
- [Manifest] new entries appended as `order` 9…24 in move-table order — a sort-only field.
- [Manifest] all 16 incoming mockups seed `prompt_reconstructed: true` — no prompt exists in any of their HTML (verified: the `<!-- -->` comments are section markers), so Phase 3 writes the reconstructions.
- [Parking] `references/INDEX.md` is a plain markdown table — a human document.
- [Clipping] references always live in a `references/` subfolder — consistent with the three existing folders that have any.

### Claude's Discretion
- Exact descriptive filenames for hash-named images; wording of `INDEX.md` rows; per-theme tags and one-line subtitles.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/lib/moves.mjs` — `MOVE_TABLE`, `buildPlan`, `applyPlan`, `listTree`; amend the table, do not build a second engine.
- `scripts/lib/manifest.mjs` — `validateManifestShape`, `normalisePath`, `STATUSES`.
- `scripts/lib/validate.mjs` — CHK-01..07, `PENDING_CODES`, `finding(level, code, msg, path)`.
- `scripts/catalog.mjs` — `validate [--json] [--strict]`, exit 0/1/2.
- `scripts/reorganize.mjs` — `--apply`, `--include-tentative`, `--only`, `--json`.

### Established Patterns
- Checks are pure functions that push findings and return counts; no exits, no logging inside `validate.mjs`.
- Tests: `node:test`, synthetic trees in `mkdtemp`, cleanup in `after()`.
- `manifest.test.mjs` asserts `mockups.length === 8` in two places — **must become 24** or the suite breaks.
- `git hash-object` without `--no-filters` reports false diffs on this machine (15 CRLF files). Compare `--no-filters` hashes or use `Get-FileHash`.

### Integration Points
- `mockups.json` → Phase 3 doc checks, Phase 4 cards/filters/viewer.
- `references/INDEX.md` → linked from the root README in Phase 3.
- `pages[]` → Phase 4 hash routes `#/<folder>/<page>`.
- `seed` status → Phase 4 must not render a card for it.

</code_context>

<specifics>
## Specific Ideas

- `yumeroom_ui`: `index.html` (components) + `full-mockup.html`.
- `wipeout_ui`: `index.html`, `dark-mode.html`, `design-system-reference.html`.
- `first_order_ui`: rename the long bridge-console filename to `bridge-console.html`.
- `imperial_ui` is deliberately its own theme, separate from First Order.
- `cyberpunk_ui` keeps the dark build as `index.html`; the root light variant becomes `cyberpunk_light_ui/index.html`.

</specifics>

<deferred>
## Deferred Ideas

- Building the `abstract_brutalist_ui` mockup itself — that is a future design task; Phase 2 only stores its seed reference.
- Re-encoding `wipEout…25398` (compressed 22.0 MB > 14.7 MB source) — needs the author's encoder settings; logged in `INDEX.md`.
- Provenance of the EP-133 photo (author-attributed; content confirmed as a Teenage Engineering EP-133 K.O. II).

</deferred>
