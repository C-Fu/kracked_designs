---
gsd_state_version: 1.0
milestone: v1.1
milestone_name: Catalogue Depth
status: planning
stopped_at: Phase 5 context gathered
last_updated: "2026-12-06T15:14:29.294Z"
last_activity: 2026-12-06 — Milestone v1.1 roadmap created (Phases 5–8, 8/8 requirements mapped)
progress:
  total_phases: 4
  completed_phases: 0
  total_plans: 0
  completed_plans: 0
---

# Project State

## Project Reference

See: `.planning/PROJECT.md` (updated 2026-12-05)

**Core value:** Anyone (human or AI) can go from "which mockup looks like what I need" to "here is its prompt, design language, palette, components, and live preview" in one click.
**Current focus:** Milestone v1.1 Catalogue Depth — Phase 5 Artifact Registry & Public Catalogue Data

## Current Position

Phase: 5 — Artifact Registry & Public Catalogue Data (not started)
Plan: —
Status: Defining requirements complete; roadmap created, ready to plan Phase 5
Last activity: 2026-12-06 — Milestone v1.1 roadmap created (Phases 5–8, 8/8 requirements mapped)

## Performance Metrics

**Velocity:**

- Total plans completed: 14
- Plans per phase: 4 (P1), 3 (P2), 3 (P3), 4 (P4)

**By Phase:**

| Phase | Plans | Status |
|-------|-------|--------|
| 01 Foundation & Publishing Plumbing | 4 | verified |
| 02 Theme Reorganisation | 3 | verified |
| 03 Documentation & Prompt Formula | 3 | verified |
| 04 Catalogue, Live Preview & Discovery | 4 | verified |
| 05 Artifact Registry & Public Catalogue Data | TBD | not started |
| 06 Per-Theme Variant Pages | TBD | not started |
| 07 Component Index | TBD | not started |
| 08 Authoring Workflow | TBD | not started |

**Gate:** `validate --strict` 0 errors · `generate --check` up to date · 58 tests pass.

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

### Pending Todos

- Rotate the GitHub PAT once cataloguing is finished (it appeared in earlier tool output).
- Re-encode `wipEout…25398` — the compressed cut (22.0 MB) is *larger* than its 14.7 MB source (`references/INDEX.md`).
- Optionally replace the 16 reconstructed prompts with the author's originals.
- `first_order_ui` has no `data-component` hooks despite being a component kit — deferred to v2.

### Blockers/Concerns

- **GitHub settings need one manual visit:** set the default branch to `master`, and Pages source to `master` / `(root)`. Not automatable.
- Nothing has been pushed yet. `origin/master` still lacks the mockup corpus until the first push.
- On this machine `git hash-object` applies the `*.html text eol=lf` clean filter; use `Get-FileHash` or `hash-object --no-filters` for byte comparisons, or CRLF files (13 of the mockups) report false differences.

## Session Continuity

**Last session:** 2026-12-06T15:14:29.282Z
**Stopped at:** Phase 5 context gathered
**Resume file:** .planning/phases/05-artifact-registry-public-catalogue-data/05-CONTEXT.md

### Tooling notes for this machine

- `gsd-sdk` cannot receive JSON args through PowerShell (quoting corruption). Use `node scripts/gsd.mjs query …` instead.
- Git identity + remote are repo-local via `scripts/load-git-env.ps1` (`. .\scripts\load-git-env.ps1`). Never commit `git.env`.
- `Start-Process -ArgumentList` splits values containing spaces — quote commit messages explicitly or use a message file.
- `git ls-files --error-unmatch` writes to stderr and aborts PowerShell loops; capture into a `HashSet` from `git ls-files` instead.
- PowerShell 5.1 mangles `||`, `??`, `&&` and backticks inside inline `node -e` strings. Put non-trivial checks in a `.cjs` file under `%TEMP%\opencode\` and run that.
- The in-app browser's `oc-preview:` shim strips `location.hash`; serve the repo over a plain `http.createServer` to test routing.
