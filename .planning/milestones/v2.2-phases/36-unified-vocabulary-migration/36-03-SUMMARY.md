---
phase: 36-unified-vocabulary-migration
plan: 03
subsystem: ui
tags: [css-tokens, theme-engine, page-rendering, migration, github-pages, light-theme-proof]

# Dependency graph
requires: [36-01, 36-02]
provides:
  - "The migration is complete: variants, components and render carry only the engine's --kd-* vocabulary"
  - "A repo-wide grep gate that fails on any reappearance of the ten legacy names in scripts/lib/*.mjs"
  - "Light-theme legibility proof: page-pair contrast recomputed from the emitted blocks for every light theme"
affects: [37, 38]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Role-first rename: every legacy use classified by role (link vs focus vs fill vs badge vs muted text) before mapping"
    - "Status badges are neutral outlined (border/text/surface), never theme-hued"
    - "Pins succeeded, not deleted: fixed-count pins become invariants against the engine's own output"

key-files:
  created:
    - .planning/phases/36-unified-vocabulary-migration/36-03-SUMMARY.md
    - .planning/phases/36-unified-vocabulary-migration/36-03-proof/ (8 browser screenshots)
  modified:
    - scripts/lib/variants.mjs
    - scripts/lib/components.mjs
    - scripts/lib/render.mjs
    - scripts/lib/variants.test.mjs
    - scripts/lib/components.test.mjs
    - scripts/lib/render.test.mjs
    - scripts/lib/page-effects.test.mjs
    - "23 regenerated HTML artifacts (index.html, components.html, 21 *_ui/variants.html)"

key-decisions:
  - "All 131 remaining legacy var() uses (variants 37, components 37, render 57) renamed by role; the four private :root palettes are gone"
  - "--dim splits by role: color: -> --kd-text-muted, border/stroke -> --kd-border (same rule as M2's reader)"
  - "--accent-2 splits by role: links -> --kd-accent, focus/hover indicators -> --kd-accent-alt, pressed fills -> --kd-accent with --kd-background label, badge tints -> neutral outlined"
  - "#0e1013 labels, #b8ff66 accents, #1b1f24 and the rgba(6,8,10,.86) viewer veil became theme-relative; only the four documented literals survive"
  - "html{color-scheme:dark} deleted from all three modules; the engine owns color-scheme (theme-preview per block, pages browser default)"
  - "::selection{background:--kd-accent;color:--kd-background} added to all three page stylesheets, not just render"
  - "The engine's luminance test finds 7 light themes (docs say six): the superset is proven, and every pair passes"

patterns-established:
  - "Vocabulary gate as a runnable check: zero legacy names as use or declaration across all non-test lib modules"
  - "Every :root/:root[data-theme] block on a page must come from the engine (no private palette can reappear)"

requirements-completed: [THEME-13, THEME-16, THEME-17]

# Metrics
duration: 25min
completed: 2026-12-09
---

# Phase 36 Plan 03: M3 - The Migration Completes Summary

**The last three modules (variants, components, render) move to the engine vocabulary, the last private palettes and `html{color-scheme:dark}` are deleted, the repo-wide legacy-name gate is clean, and all light themes pass the engine-math contrast proof with console-clean screenshots**

## Performance

- **Duration:** 25 min
- **Completed:** 2026-12-09
- **Tasks:** 3
- **Files modified:** 8 source/test modules + 23 regenerated artifacts + 8 proof screenshots

## Accomplishments

- `variants.mjs` and `components.mjs`: private `:root` palettes and `html{color-scheme:dark}` deleted; 74 `var()` uses renamed by role; status badges neutralised; `::selection` set.
- `render.mjs`: private palette and `color-scheme` deleted; 57 uses renamed; toast `cssText` and `#0e1013`/`#b8ff66` literals moved to tokens; `::selection` set; the viewer stage `#0a0c0e` and iframe `#fff` kept as documented exceptions.
- All fixed-count pins succeeded: neutral theme-file pins now assert "the token block and nothing else", single-`:root` pins assert every `:root` block comes from the engine, accent-confined pins assert the new role allowlists, and a new pin asserts every declared custom property is `--kd-*`, `--kdfx-*`, `--c` or `--cell-color`.
- Regenerated 23 artifacts; `catalogue.json`/`components.json` stayed byte-identical.
- Light-theme proof from the emitted blocks (7 themes the engine classifies as light - the docs said six) with all 8 page pairs passing; 8 screenshots captured over plain HTTP, all console-clean.

## M3

Ledger row (artifact delta, `git diff --stat` after `node scripts/catalog.mjs generate`):

| Step | Artifacts moved | Delta | Byte-identical |
|---|---|---|---|
| M3 - variants, components and render renamed by role; legacy blocks + color-scheme deleted | 23 HTML (index, components, 21 variants) | 458 insertions, 596 deletions | catalogue.json, components.json, theme-preview.html |

- `generate --check`: 26/26 up to date after regeneration.
- `validate --strict`: 0 errors, 0 warnings (22 entries, 25 pages, 22 folders).
- `git diff --exit-code -- catalogue.json components.json`: clean (exit 0).

### Role mapping record (131 uses: variants 37, components 37, render 57)

| Legacy name | Uses per module (v/c/r) | Role -> successor |
|---|---|---|
| `--bg` | 2/2/2 | page & control backgrounds -> `--kd-background` |
| `--panel` | 3/2/4 | rows, cards, inputs, sticky bars -> `--kd-surface` |
| `--line` | 11/4/11 | borders, dividers, strokes -> `--kd-border` |
| `--text` | 1/2/4 | primary text -> `--kd-text` |
| `--dim` | 10/12/11 | `color:` muted text -> `--kd-text-muted` (all 33; no dim stroke remained in these modules) |
| `--accent` | 2/2/4 | status badges -> neutral outlined (6); brand accent text & pressed fill -> `--kd-accent` (2) |
| `--accent-2` | 3/5/15 | links -> `--kd-accent` (8); focus/hover -> `--kd-accent-alt` (9); pressed fills -> `--kd-accent` (2); badge tints -> neutral (4) |
| `--radius` | 2/3/3 | panel/control corners -> `--kd-radius` |
| `--mono` | 2/3/2 | font stack -> `--kd-font-mono` |
| `--sans` | 1/2/1 | font stack -> `--kd-font-sans` |

Private `:root` palettes remaining in the four migrated modules: **0**. `html{color-scheme:dark}` remaining: **0**.

### Final grep gate

`node` one-liner over `scripts/lib/*.mjs` (tests excluded), pattern `var\(--(bg|panel|line|text|dim|accent|accent-2|radius|mono|sans)\)` plus the ten declaration forms `--<name>\s*:`:

```
gate clean: 0 legacy names in 16 non-test modules
```

The only surviving colour literals in the migrated modules are the four documented exceptions: `--c`/`--cell-color` data aliases, `rgba(6,8,10,.66)` (`::backdrop`), `#0a0c0e` (viewer stage) and `#fff` (iframe base).

### Light-theme proof

Page-pair contrast recomputed from the emitted `:root[data-theme="<folder>"]` blocks in each generated `variants.html` with the engine's own math (`contrastRatio`/`round2` from `themes.mjs`). The engine's luminance test classifies **7** themes as light (the docs recorded six - `cyberpunk_light_ui` is the seventh); all 56 pairs pass their role thresholds:

| Theme (background) | text/bg | text/surface | muted/bg | muted/surface | accent/bg | label/accent | border/bg | focus/bg |
|---|---|---|---|---|---|---|---|---|
| gundam_ui (#ffffff) | 18.58 | 17.15 | 8.14 | 7.51 | 6.45 | 6.45 | 18.58 | 6.22 |
| harry_potter_moodboard_ui (#f3e8d2) | 14.72 | 12.29 | 8.99 | 7.51 | 8.9 | 8.9 | 6.16 | 4.4 |
| teenage_engineering_ui (#e4e4e2) | 14.72 | 12.87 | 5.43 | 4.74 | 4.83 | 4.83 | 5.6 | 4.23 |
| yumeroom_ui (#f6f2ec) | 15.6 | 16.18 | 5.81 | 6.03 | 5.27 | 5.27 | 3.6 | 4.8 |
| financial_audit_ui (#f8f9fa) | 19.92 | 21 | 4.58 | 4.83 | 19.92 | 19.92 | 19.92 | 3.04 |
| wipeout_ui (#f7f9fb) | 18.52 | 19.55 | 7.13 | 7.53 | 5.34 | 5.34 | 18.52 | 15.16 |
| cyberpunk_light_ui (#cbced4) | 12.07 | 10.01 | 8.63 | 7.16 | 5.06 | 5.06 | 3.61 | 12.07 |

Thresholds: body text 4.5, ui/focus 3. The two brightest light themes by background luminance are `gundam_ui` (1.000) and `financial_audit_ui` (0.946).

Screenshots (1280×900, plain `http.createServer` on 127.0.0.1, committed under `36-03-proof/`, every page 0 console errors / 0 warnings):

| File | Page | Theme |
|---|---|---|
| 01-root-default-imperial.png | index.html | default `imperial_ui` (pageTheme policy: root uses the default) |
| 02-components-default-imperial.png | components.html | default `imperial_ui` |
| 03-variants-gundam.png | gundam_ui/variants.html | gundam_ui (brightest) |
| 04-variants-financial-audit.png | financial_audit_ui/variants.html | financial_audit_ui (second brightest) |
| 05-preview-gundam.png | theme-preview.html#theme/gundam_ui | gundam_ui |
| 06-preview-financial-audit.png | theme-preview.html#theme/financial_audit_ui | financial_audit_ui |
| 07-root-gundam-tokens-injected.png | index.html + gundam token block injected in the browser | gundam_ui (injection proof, not the artifact) |
| 08-components-gundam-tokens-injected.png | components.html + gundam token block injected | gundam_ui (injection proof, not the artifact) |

Root/components render under the default theme only (the `pageTheme` policy gives no per-page switch), so the two injected shots close that gap without touching any artifact.

## Task Commits

Each task was committed atomically:

1. **Task 1: Rename variants.mjs and components.mjs by role** - `fbe4da7` (feat)
2. **Task 2: Rename render.mjs, delete the last legacy block and color-scheme, final grep gate** - `5e4b5b2` (feat)
3. **Task 3: Regenerate, light-theme proof, M3 record** - this commit (feat: artifacts + proof + SUMMARY)

## Files Created/Modified

- `scripts/lib/variants.mjs`, `scripts/lib/components.mjs`, `scripts/lib/render.mjs` - palettes and `color-scheme` deleted; 131 uses renamed by role; literals audited; `::selection` added
- `scripts/lib/variants.test.mjs`, `components.test.mjs` - token-literal pins replaced by vocabulary invariants (no `:root`, no legacy names, `--kd-accent` confined to link/selection, `--kd-accent-alt` to focus, no hue-mixed badges)
- `scripts/lib/render.test.mjs` - forward-link CSS pins moved to `--kd-*`
- `scripts/lib/page-effects.test.mjs` - neutral byte-equality and single-`:root` pins succeeded; new vocabulary pin
- 23 HTML artifacts - regenerated (generator output, never hand-edited)
- `36-03-proof/*.png` - the 8 browser screenshots

## Decisions Made

- Role rules applied consistently across all three modules: link text = `--kd-accent`; `:focus-visible` and hover indicators = `--kd-accent-alt`; pressed/selected fills = `--kd-accent` with a `--kd-background` label (the MATRIX `label-on-accent` pair); status/classification badges = neutral outlined; muted text = `--kd-text-muted`; strokes = `--kd-border`.
- The viewer veil `rgba(6,8,10,.86)` is not the `::backdrop` exception, so it became `color-mix(in srgb, var(--kd-background) 86%, transparent)`; `.slow`'s `#1b1f24` became `--kd-surface`.
- `::selection` was added to variants and components too, not only render: §4 of the UI-SPEC states it once for every page.
- Radius literals were left as literals (only `--radius` uses became `--kd-radius`), following M2's reader precedent; the viewer stage keeps 12px and fullscreen 0 per D-02.
- Screenshots are committed under the phase dir so the "screenshots exist" proof is durable rather than a temp-dir claim.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing critical functionality] `::selection` extended to all three page stylesheets**
- **Found during:** task 1/2
- **Issue:** The plan names `::selection` only in task 2, but variants.html and components.html are full pages too; UI-SPEC §4 defines it as a global decision.
- **Fix:** The same `::selection{background:var(--kd-accent);color:var(--kd-background)}` rule was added to all three page CSS constants.
- **Commit:** `fbe4da7`, `5e4b5b2`

**2. [Rule 2 - Missing critical functionality] The `.viewer` overlay and `.slow` notice literals**
- **Found during:** task 2
- **Issue:** `rgba(6,8,10,.86)` and `#1b1f24` are dark-assumed literals outside the four exceptions; on a light theme the fallback notice would stay dark.
- **Fix:** theme-relative `color-mix` for the veil and `--kd-surface` for the notice.
- **Commit:** `5e4b5b2`

### Documented discrepancy (not a conflict)

The planning docs say "six light themes"; the engine's own luminance classification finds seven (adds `cyberpunk_light_ui`). All seven were proven - a strict superset of the six.

## Issues Encountered

None. `byte-baseline.test.mjs` stays excluded while expected red (re-record at Phase 38); every other suite is green: 599 tests, 598 pass, 1 host skip.

## User Setup Required

None.

## Next Phase Readiness

- Phase 36 complete (M1, M2, M3 all landed); Phase 37 (CRT curvature) can build on one vocabulary.
- The legacy-name gate is the regression check for every later plan touching `scripts/lib`.

---

*Phase: 36-unified-vocabulary-migration*
*Completed: 2026-12-09*

## Self-Check: PASSED

- `36-03-SUMMARY.md` exists and is committed with this plan
- Task commits exist: `fbe4da7` (T1), `5e4b5b2` (T2)
- `36-03-proof/` holds 8 screenshots (01-08), all pages console-clean over plain HTTP
- Final legacy-name gate: clean across 16 non-test modules
- `node --test` (byte-baseline excluded): 599 tests, 598 pass, 0 fail, 1 host skip
- `generate --check` 26/26 · `validate --strict` 0 errors, 0 warnings · `catalogue.json`/`components.json` byte-identical
