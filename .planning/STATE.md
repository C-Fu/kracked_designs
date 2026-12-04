# Project State

## Project Reference

See: `.planning/PROJECT.md` (updated 2026-12-05)

**Core value:** Anyone (human or AI) can go from "which mockup looks like what I need" to "here is its prompt, design language, palette, components, and live preview" in one click.
**Current focus:** Phase 1 complete — publishing plumbing in place, Phase 2 is the reorganisation

## Current Position

**Phase:** 01 — Foundation & Publishing Plumbing (complete)
**Plan:** 4 of 4
**Status:** Phase verified
**Last activity:** 2026-12-05 — Phase 1 executed and verified; branches joined; manifest, validator and move engine shipped

Progress: ██░░░░░░░░ 25%

## Performance Metrics

**Velocity:**
- Total plans completed: 4
- Plans per phase: 4 (Phase 1)

**By Phase:**

| Phase | Plans | Status |
|-------|-------|--------|
| 01 Foundation & Publishing Plumbing | 4 | verified |
| 02 Reorganisation & Reference Intake | — | not started |
| 03 Documentation & Prompt Formula | — | not started |
| 04 Catalogue & Live Preview | — | not started |

## Accumulated Context

### Decisions

- One theme = one folder, lowercase `<subject>_ui` (matches `gundam_ui`/`metro_ui`/`shoes_ui`).
- Existing committed folders are not churned; `cyberpunk_ui` keeps its light+dark pair (root light variant becomes its own `cyberpunk_light_ui`).
- Variants live as sibling pages in the same folder (`wipeout_ui/dark-mode.html`, `design-system-reference.html`; `yumeroom_ui/full-mockup.html`).
- Root cyberpunk dark HUD deleted (SHA-256 verified identical to `cyberpunk_ui/index.html`); Imperial console gets its own `imperial_ui`.
- Reference clips committed only as compressed cuts; originals (~91 MB) stay gitignored in place. Compressed clips are renamed on intake to drop `_compressed`.
- `shoes_ui` keeps all three `JORDANTRIANGLE*.png`; the Prism Folio prayer-times screenshot is parked for a future theme.
- `wtrp` → `teenage_engineering_ui/index.html` was done by the author; the engine verifies it as `skip-done`.
- `.planning/` is publicly readable under `.nojekyll`; accepted by design, mitigated with `robots.txt` and a no-secrets rule.

### Pending Todos

- Identify `teenage_engineering_ui/8dc25798…avif` (author to confirm) and rename it meaningfully during Phase 2.
- Deciding the two tentative reference moves (`600f21a7…` isometric city, `798215114_…` teal/mint) by palette match in Phase 2.
- Rotate the GitHub PAT once cataloguing is finished (it appeared in earlier tool output).
- Re-encode `wipEout…25398` — the compressed cut (22.0 MB) is *larger* than its 14.7 MB source.

### Blockers/Concerns

- **GitHub settings need one manual visit:** set the default branch to `master`, and Pages source to `master` / `(root)`. Not automatable.
- Nothing has been pushed yet. `origin/master` on GitHub still lacks the mockup corpus until the first push.
- On this machine `git hash-object` applies the `*.html text eol=lf` clean filter; use `Get-FileHash` or `hash-object --no-filters` for byte comparisons, or CRLF files (13 of the mockups) report false differences.

## Session Continuity

**Last session:** 2026-12-05
**Stopped at:** Phase 1 verified; Phase 2 (reorganisation) is next
**Resume file:** `.planning/phases/01-foundation-publishing-plumbing/01-CONTEXT.md`

### Tooling notes for this machine

- `gsd-sdk` cannot receive JSON args through PowerShell (quoting corruption). Use `node scripts/gsd.mjs query …` instead.
- Git identity + remote are repo-local via `scripts/load-git-env.ps1` (`. .\scripts\load-git-env.ps1`). Never commit `git.env`.
- `Start-Process -ArgumentList` splits values containing spaces — quote commit messages explicitly or use a message file.
- `git ls-files --error-unmatch` writes to stderr and aborts PowerShell loops; capture into a `HashSet` from `git ls-files` instead.
