---
gsd_state_version: "1.0"
milestone: v1.1
milestone_name: Catalogue Depth
status: Awaiting next milestone
stopped_at: Milestone v1.1 complete
last_updated: "2026-12-06T17:43:21.320Z"
last_activity: 2026-12-07
last_activity_desc: Milestone v1.1 completed and archived
state_head: 48d4b85f234393cba73c0b385be0cee788e56f0a
progress:
  total_phases: 4
  completed_phases: 4
  total_plans: 8
  completed_plans: 8
  percent: 100
current_phase: null
current_phase_name: null
---

# Project State

## Project Reference

See: `.planning/PROJECT.md` (updated 2026-12-07)

**Core value:** Anyone (human or AI) can go from "which mockup looks like what I need" to "here is its prompt, design language, palette, components, and live preview" in one click.
**Current focus:** Planning next milestone — v1.1 Catalogue Depth shipped 2026-12-07; define the next milestone with `/gsd:new-milestone`

## Current Position

Phase: Milestone v1.1 complete
Plan: —
Status: Awaiting next milestone
Last activity: 2026-12-07 — Milestone v1.1 completed and archived

## Performance Metrics

**Velocity:**

- Total plans completed: 22
- Plans per phase: 4 (P1), 3 (P2), 3 (P3), 4 (P4), 2 (P5), 2 (P6), 2 (P7), 2 (P8)

**By Phase:**

| Phase | Plans | Status |
|-------|-------|--------|
| 01 Foundation & Publishing Plumbing | 4 | verified |
| 02 Theme Reorganisation | 3 | verified |
| 03 Documentation & Prompt Formula | 3 | verified |
| 04 Catalogue, Live Preview & Discovery | 4 | verified |
| 05 Artifact Registry & Public Catalogue Data | 2 | complete (verified 12/12; digest stale at close — see Deferred Items) |
| 06 Per-Theme Variant Pages | 2 | complete (verified 12/12; digest stale at close — see Deferred Items) |
| 07 Component Index | 2 | complete (verified 13/13; digest stale at close — see Deferred Items) |
| 08 Authoring Workflow | 2 | complete (verified 14/14) |

**Gate:** `validate --strict` 0 errors, 0 warnings · `generate --check` 25 artifacts up to date · 151 tests (150 pass, 1 host symlink-permission skip).

## Accumulated Context

### Decisions

- One theme = one folder, lowercase `<subject>_ui` (matches `gundam_ui`/`metro_ui`/`shoes_ui`).
- Existing committed folders are not churned; `cyberpunk_ui` keeps its light+dark pair (root light variant becomes its own `cyberpunk_light_ui`).
- Variants live as sibling pages in the same folder (`wipeout_ui/dark-mode.html`, `design-system-reference.html`; `yumeroom_ui/full-mockup.html`; `first_order_ui/bridge-console.html`).
- Root cyberpunk dark HUD deleted (SHA-256 verified identical to `cyberpunk_ui/index.html`); Imperial console gets its own `imperial_ui`.
- Reference clips committed only as compressed cuts; originals (~91 MB) stay gitignored in place. Compressed clips are renamed on intake to drop `_compressed`.
- `shoes_ui` keeps all three `JORDANTRIANGLE*.png`; the Prism Folio prayer-times screenshot is parked for a future theme.
- `wtrp` → `teenage_engineering_ui/index.html` was done by the author; the engine verifies it as `skip-done`.
- `.planning/` is publicly readable under `.nojekyll`; accepted by design, mitigated with `robots.txt` and a no-secrets rule.
- **Manifest status `seed`**: a theme with references but no mockup. Seeds have empty `pages`, require ≥1 reference, and are skipped by the catalogue and the docs checks.
- **Catalogue is generated, not hand-written**: `renderCatalogue()` writes the root `index.html` from `mockups.json`; Pages runs no build, so the file is committed and `generate --check` is the drift gate.
- **Hash routing** (`#/<folder>/<page>`), one lazy iframe, fullscreen on the wrapper, iframe `src` removed on close.
- **One prompt per theme**: the README quote and the manifest prompt must be identical; `validate` enforces it (`DOCS-01-prompt-mismatch`).
- **v1.1 — one artifact map** (`GEN-01`): `generate` renders all 25 artifacts through `scripts/lib/artifacts.mjs`; `--check` byte-compares stale/missing/orphaned. Full decision log in PROJECT.md.
- **v1.1 — frozen public envelope** (`CATL-11`): `catalogue.json` schema `1.0` is a whitelist projection (`note`/`order`/`references` never leak), deterministic, with `componentsUrl`.
- **v1.1 — variants are generated siblings** (`CATL-10`/`CATL-15`): script-free `<folder>/variants.html` per live theme; Preview reuses `#/<folder>/<page>`; no mockup HTML edited.
- **v1.1 — component index** (`CATL-12`/`VAL-01`): one parse → `components.json` + `components.html` (203 records); exact-token/slug joins only; gaps are data, corruption-only errors.
- **v1.1 — authoring** (`WORK-10`/`WORK-11`): `add` validate-before-write/atomic, `scaffold` house skeleton whose `TODO(author):` holes fail `--strict` (`DOCS-02`); neither auto-generates or commits.

### Pending Todos

- Rotate the GitHub PAT once cataloguing is finished (it appeared in earlier tool output).
- Re-encode `wipEout…25398` — the compressed cut (22.0 MB) is *larger* than its 14.7 MB source (`references/INDEX.md`).
- Optionally replace the 16 reconstructed prompts with the author's originals.
- `first_order_ui` has no `data-component` hooks despite being a component kit — deferred to v2.

### Blockers/Concerns

- **GitHub settings need one manual visit:** set the default branch to `master`, and Pages source to `master` / `(root)`. Not automatable.
- Nothing has been pushed yet. `origin/master` still lacks the mockup corpus until the first push.
- On this machine `git hash-object` applies the `*.html text eol=lf` clean filter; use `Get-FileHash` or `hash-object --no-filters` for byte comparisons, or CRLF files (13 of the mockups) report false differences.

## Deferred Items

Items accepted as tech debt at the v1.1 close (2026-12-07), most recent first. Full list: `.planning/milestones/v1.1-MILESTONE-AUDIT.md` (`tech_debt` block).

| Category | Item | Status | Deferred At | Milestone |
|----------|------|--------|-------------|-----------|
| verification_overrides | Phases 05-07 verification digests stale at close (later phases changed shared covered files); superseded by the v1.1 milestone audit re-verification at `5085633` | override closeout | 2026-12-07 | v1.1 |
| tech_debt | Phase 6/7 UI-review warnings (18/24, 19/24, no blockers): back-link UA margin, text-height tap targets, no root forward link to `components.html` (deliberate freeze) | accepted into backlog | 2026-12-07 | v1.1 |
| tech_debt | 13 INFO-level code-review notes (Phases 5-8); no `*-SECURITY.md` for Phases 5-8 (STRIDE mitigations in code/tests); SUMMARY-frontmatter under-listing (7/8) | accepted into backlog | 2026-12-07 | v1.1 |
| tech_debt | Publishing pending: push `master`, GitHub default-branch/Pages settings, PAT rotation | accepted into backlog | 2026-12-07 | v1.1 |

## Session Continuity

**Last session:** 2026-12-06T16:14:37.467Z
**Stopped at:** Milestone v1.1 complete and archived
**Resume file:** .planning/PROJECT.md (next step: `/gsd:new-milestone`; v1.1 phase artifacts under `.planning/milestones/v1.1-phases/`)

### Tooling notes for this machine

- `gsd-sdk` cannot receive JSON args through PowerShell (quoting corruption). Use `node scripts/gsd.mjs query …` instead.
- Git identity + remote are repo-local via `scripts/load-git-env.ps1` (`. .\scripts\load-git-env.ps1`). Never commit `git.env`.
- `Start-Process -ArgumentList` splits values containing spaces — quote commit messages explicitly or use a message file.
- `git ls-files --error-unmatch` writes to stderr and aborts PowerShell loops; capture into a `HashSet` from `git ls-files` instead.
- PowerShell 5.1 mangles `||`, `??`, `&&` and backticks inside inline `node -e` strings. Put non-trivial checks in a `.cjs` file under `%TEMP%\opencode\` and run that.
- The in-app browser's `oc-preview:` shim strips `location.hash`; serve the repo over a plain `http.createServer` to test routing.

## Operator Next Steps

- Start the next milestone with /gsd-new-milestone
