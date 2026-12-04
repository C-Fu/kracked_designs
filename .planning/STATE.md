# Project State

## Project Reference

See: `.planning/PROJECT.md` (updated 2026-12-05)

**Core value:** Anyone (human or AI) can go from "which mockup looks like what I need" to "here is its prompt, design language, palette, components, and live preview" in one click.
**Current focus:** Roadmap created — no phase started

## Current Position

**Phase:** None — ready for Phase 1
**Plan:** —
**Status:** Ready to plan
**Last activity:** 2026-12-05 — Project initialized; research complete; requirements defined; roadmap created

Progress: ░░░░░░░░░░ 0%

## Performance Metrics

**Velocity:**
- Total plans completed: 0
- Average duration: —
- Total execution time: —

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| — | — | — | — |

## Accumulated Context

### Decisions

- One theme = one folder, lowercase `<subject>_ui` (matches `gundam_ui`/`metro_ui`/`shoes_ui`).
- Existing committed folders are not churned; `cyberpunk_ui` keeps its light+dark pair.
- Variants live as sibling pages in the same folder (`wipeout_ui/dark-mode.html`, `design-system-reference.html`; `yumeroom_ui/full-mockup.html`).
- Root cyberpunk dark HUD deleted (byte-identical to `cyberpunk_ui/index.html`); Imperial console gets its own `imperial_ui`.
- Reference clips committed only after the author compresses them offline; originals (~91 MB) never enter git.
- `shoes_ui` keeps all three `JORDANTRIANGLEPF*.png`; the Prism Folio prayer-times screenshot is parked for a future theme.
- Author hand-started `teenage_engineering_ui` (wtrp mockup → `index.html` + one reference `.avif`); its reference image identity is still unidentified.
- Root mockups rang true on placings except `wtrp_weather_telemetry_relay_platform.html`, which the author prefers under `teenage_engineering` — taken as the naming signal for that family.

### Pending Todos

- Identify `teenage_engineering_ui/8dc2579888b1251cf4954b35dc13d7f599607cc2ead9de626131d34e5154448b.avif` (author to confirm) and rename it meaningfully during Phase 2.
- Rotate the GitHub PAT once cataloguing is finished (shown in earlier tool output).
- `.planning/` is currently reachable from Pages — resolved in Phase 1.

### Blockers/Concerns

- Phase 2 cannot start until the baseline commit in Phase 1 lands; moves on untracked files would lose history.
- Pages settings (deploy from `master` / root, and the `.planning/` exclusion mechanism) need one visit to the GitHub repo settings — not automatable from here.

## Session Continuity

**Last session:** 2026-12-05
**Stopped at:** Roadmap approved context — awaiting start of Phase 1
**Resume file:** None

### Tooling notes for this machine

- `gsd-sdk` cannot receive JSON args through PowerShell (quoting corruption). Use `node scripts/gsd.mjs query …` instead — it calls the SDK entry directly with verbatim argv and loads `git.env`.
- Git identity + remote are repo-local via `scripts/load-git-env.ps1` (`. .\scripts\load-git-env.ps1`). Never commit `git.env`.
