---
phase: 41-pilot-pair-seed-first-planned-promotion
plan: 01
subsystem: ui
tags: [static-site, tailwind, editorial, brutalist, seed-promotion, themes-json, generated-artifacts]

# Dependency graph
requires:
  - phase: 39/40
    provides: PROMOTION.md contract, planned.mjs seed-wins merge, authoring CLI add/scaffold
provides:
  - abstract_brutalist_ui is a live catalogued theme (mockup, README, manifest, theme tokens)
  - the seed-to-live promotion path proven end to end in one commit
  - the seed card removed from the Upcoming shelf through the seed merge alone
affects: [42, 43, 44, 45, 46]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Seed promotion: catalog.mjs add --page (variant mode) flips status to live; metadata is then hand-edited in mockups.json"
    - "House theme README: scaffold first, then fill every TODO(author) hole; CMP list reconciles 1:1 with data-component hooks"
    - "Post-promotion pin sweep: every failing literal is rewritten as an assertion of the new truth, never deleted"

key-files:
  created:
    - abstract_brutalist_ui/index.html
    - abstract_brutalist_ui/README.md
    - abstract_brutalist_ui/variants.html
  modified:
    - mockups.json
    - themes.json
    - references/INDEX.md
    - index.html
    - catalogue.json
    - components.json
    - components.html
    - theme-preview.html
    - upcoming.html
    - scripts/lib/byte-baseline.test.mjs
    - scripts/lib/catalogue.test.mjs
    - scripts/lib/components.test.mjs
    - scripts/lib/markdown-corpus.test.mjs
    - scripts/lib/planned.test.mjs
    - scripts/lib/promotion.test.mjs
    - scripts/lib/themes.data.test.mjs
    - scripts/lib/themes.test.mjs
    - scripts/lib/variants.test.mjs

key-decisions:
  - "radius is the engine's canonical zero \"0\", not the UI-SPEC's \"0px\" - the length grammar rejects a zero with a unit"
  - "the type-scale token is written on both the poster stage and the specimen region so the ladder re-renders with the display"
  - "XL stays aria-disabled below 480px and a click there shows the clamp error line; there is no reset control or M handler"
  - "the promoted entry keeps order 22 and its prompt/references; only status, pages, title, subtitle, density, tags and note change"

patterns-established:
  - "A seed README is written from scratch with the scaffold CLI, then every hole is filled before the strict gate"
  - "After a promotion, the suite's only red tests are the two byte-baseline ones until Phase 46 re-records"

requirements-completed: [MOCK-01]

# Metrics
duration: 22min
completed: 2026-12-10
---

# Phase 41 Plan 01: Pilot Pair Seed Promotion Summary

**Promoted abstract_brutalist_ui from seed to live: a self-contained 7-region editorial-brutalist poster mockup, a house README reconciling 7/7 CMP hooks, a zero-exemption 10-token theme set with hard-box/paper-grain effects, and every generated artifact regenerated in one atomic commit.**

## Performance

- **Duration:** 22 min
- **Started:** 2026-12-10T02:30:11Z
- **Completed:** 2026-12-10T02:51:43Z
- **Tasks:** 2
- **Files modified:** 21 committed (+3 created)

## Accomplishments

- Authored `abstract_brutalist_ui/index.html`: 7 `CMP-0N // NAME` regions with matching aria-labels, one h1, Fraunces 400/800 + IBM Plex Mono, Tailwind v3 Play CDN with the config after the script, and four stateful behaviours (type scale, set variant, grid overlay, accent swatches).
- Wrote the house-format README from the scaffold up: prompt blockquote + reconstructed marker, colour-token table, type and density sections, translation table, 7 parseable CMP rows, reference material, files and notes - zero scaffold residue.
- Flipped the manifest entry to live via variant mode, then set the editorial metadata while keeping id, folder, order 22, references, prompt and pages intact.
- Added the 10-token theme set (`#f4efe6` paper, `#0b6b62` accent, `#c2412b` alt, radius `0`, hard box + grain 0.06/0.08); all 8 contrast pairs pass with zero exemptions and the worst-case composited overlay check returns no findings.
- Regenerated all 28 artifacts; the promoted theme is now the grid card, a variants page, a theme-preview option and has left the Upcoming shelf (meter 21/38 → 22/38).
- Updated every failing test pin to the new truth (19 locations across 9 files), leaving only the two expected byte-baseline reds.

## Task Commits

The plan forbids committing before the promotion is complete, so Task 1 is deliberately uncommitted and Task 2 makes the single atomic commit:

1. **Task 1: Author the mockup and house README** - no commit (plan prohibition: one atomic commit at the end)
2. **Task 2: Promote, author the theme set, regenerate, sweep pins, gate** - `f830ba7` (feat)

## Pin Sweep

Every failing pin from the first full-suite run, with its rewrite:

| File:line | Old | New | Why |
|---|---|---|---|
| `themes.data.test.mjs:33` | themes length 21 | 22 | the promoted theme is now in themes.json |
| `themes.data.test.mjs:36/43` | "21 live folders", abstract absent | "22 live folders", abstract present | no seed remains |
| `themes.data.test.mjs:140-145` | "seed theme added" mutates abstract | "extra theme added" mutates synthetic `ghost_ui` | abstract is a real key now |
| `themes.test.mjs:581` | abstract not in complete file | abstract in complete file | manifest-visible |
| `themes.test.mjs:594` | extra key = abstract | extra key = `ghost_ui` | abstract is no longer extra |
| `themes.test.mjs:606` | defaultTheme = abstract throws | defaultTheme = `ghost_ui` throws | abstract is a valid default now |
| `themes.test.mjs:675` | abstract absent from entries | abstract present | predicate exactness |
| `variants.test.mjs:67/85` | 21 variants, abstract not an artifact | 22 variants, abstract is an artifact | promotion adds its variants page |
| `variants.test.mjs:333/343` | abstract never a missing artifact | abstract is an expected artifact (missing on an empty tree) | seed premise gone |
| `variants.test.mjs:487/511-514` | seed exists and is absent from card/noscript | no seed entry; promoted theme present in both slices | assertion of the new truth |
| `components.test.mjs:452-460` | 244 components, 234 readme, 21 hooks, 11 matched | 251, 241, 28, 18 (measured) | README + hooks now counted |
| `components.test.mjs:462` | `cmpLessThemes: ['abstract_brutalist_ui']` | `[]` | it has CMP rows |
| `components.test.mjs:466` | abstract coverage all zeros | 7/7/7/0/0/0 (measured) | matched 1:1 |
| `components.test.mjs:566-573` | seed empty-state text, no README link | coverage line + README link, no empty-state text | normal section now |
| `catalogue.test.mjs:113` | seed with null url/preview/readme/themePage | live entry with real URLs (`index.html#/abstract_brutalist_ui/index.html`, variants page) | promoted |
| `markdown-corpus.test.mjs:47` | 23 markdown files | 24 | new theme README |
| `planned.test.mjs:479` | 17-item shelf, seed last | 16 items, no seed | seed-wins merge has nothing left |
| `promotion.test.mjs:101-104` | seed exactly once in merge | seed absent from merge | same |
| `byte-baseline.test.mjs:112/117` | 27 artifacts / 25 HTML | 28 / 26 | one more variants artifact + one more page |

Predicted pins that did **not** fail (`effects.safety.test.mjs:113`, `theme-preview.test.mjs:751`, `render.test.mjs:212`, `artifacts.test.mjs:347`, `manifest.test.mjs:58`, and the `components.test.mjs:453-460` line partly) were left untouched: their values are derived or were already correct, and a passing test is never edited.

Expected red, deliberately **not** re-recorded (Phase 46 owns the single re-record):

| File:line | Test | Measured state |
|---|---|---|
| `byte-baseline.test.mjs:132` | the 24 pre-existing artifacts are byte-identical | drifted exactly: `catalogue.json`, `components.json`, `components.html`; 0 variants drifted |
| `byte-baseline.test.mjs:186` | index.html differs only by the hero hunk | index.html differs beyond the hero hunk |

## Promotion Gate Snapshot

- `node scripts/catalog.mjs validate --strict` → **passed, 0 errors / 0 warnings**: 22 entries, 26 pages, 22 folders, 22 themes checked, 16 planned themes, 26 self-contained pages with 0 relative-asset issues, 22 house READMEs.
- `node scripts/catalog.mjs generate --check` → **all 28 artifacts up to date** (6 root + 22 variants).
- `node --test "scripts/lib/**/*.test.mjs"` → **682 tests, 678 pass, 2 fail, 2 skipped**; the 2 failures are exactly the byte-baseline pair above.
- Theme contract: 8/8 contrast pairs pass (text 15.20/16.27, muted 6.63/7.10, accent 5.57, label 5.57, border 15.20, focus 4.49), zero exemptions; composited overlay findings `[]`; the recorded residual stays `first_order_ui`/`label-on-accent` 4.43.
- Component index: themes 22 · components 251 · readmeEntries 241 · htmlHooks 28 · matched 18 · readmeOnly 223 · htmlOnly 10 · ambiguous 0; `cmpLessThemes []`; abstract coverage 7/7/7/0/0/0.

## Reviewed Artifact Delta

- One commit `f830ba7`: 21 files, +2599 / −755.
- Generated artifacts: `index.html`, `catalogue.json`, `components.json`, `components.html`, `theme-preview.html`, `upcoming.html` and the new `abstract_brutalist_ui/variants.html`. The other 21 variants pages were rewritten byte-identically (no diff).
- `upcoming.html`: the Seeded shelf card is gone, the meter reads 22/38, and the "latest" strip now leads with the promoted theme.
- Baseline fixture (`artifact-baseline.json`) untouched; `KD_RECORD_BASELINE` never run.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Radius value rejected by the theme grammar**
- **Found during:** Task 2 (themes.json entry)
- **Issue:** the UI-SPEC/plan value `"0px"` fails the engine's length grammar (`0` or a non-zero px/rem length); `validate` would reject the theme.
- **Fix:** used the engine's canonical `"0"` (21 existing sharp themes do the same). Same visual result, valid contract.
- **Files modified:** `themes.json`

**2. [Rule 1 - Bug] Hex casing normalised to the file convention**
- **Found during:** Task 2
- **Issue:** the plan lists uppercase hex; every existing themes.json entry is lowercase and the engine canonicalises colours to lowercase on output.
- **Fix:** authored the entry lowercase so the committed source matches the emitted bytes. Values are unchanged.
- **Files modified:** `themes.json`

### Deliberate Plan-Driven Adjustments

- **Task 1 has no commit.** The plan's prohibition ("MUST NOT commit before the promotion is complete") overrides the per-task commit protocol; the single atomic commit is `f830ba7`.
- **The tree is not fully clean after the commit.** `.planning/ROADMAP.md` and `.planning/STATE.md` were already modified before execution and are orchestrator-owned (this executor was told not to update them); the phase PLAN/UI-SPEC files remain untracked. None were touched or committed.

**Total deviations:** 2 auto-fixed (1 blocking, 1 bug-level normalisation).
**Impact on plan:** no scope creep; both changes are contract-compliance, not design changes.

## Known Stubs

- `abstract_brutalist_ui/index.html` `#specimenEmpty`: the empty-state copy (`NO SPECIMENS IN THIS VARIANT`) is the documented defensive zero-case of the specimen list renderer. All three variants ship specimens, so it stays hidden. It is intentional and does not block the plan goal; the README Notes section documents it.

## Advisories Resolved

- Plan-checker note 1: `abstract_brutalist_ui/variants.html` carries the generated marker as `<!-- Generated by ... -->`; the must_haves `contains: "GENERATED"` check must be read case-insensitively (verified: marker present).
- Plan-checker note 2: the mockup's inline script is a bare `<script>` tag, so the extraction verify sees it (verified: `node --check` passes).

## Threat Surface Scan

No new surface beyond the plan's threat model. The inline script writes dynamic strings with `textContent` and fixed CSS custom properties only (T-41-01); no `window.parent/top`, storage or history APIs (T-41-02); no rAF loop (T-41-03); the palette-vs-theme-token difference is documented in the README (T-41-04).

## Issues Encountered

- None beyond the radius grammar rejection, handled under deviations.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- The seed path is proven end to end; `submarine_sonar_ui` (planned → live) is the remaining half of Phase 41 in plan 41-02/41-03.
- The byte baseline stays expected-red until Phase 46; do not re-record it in the planned-path work.

---
*Phase: 41-pilot-pair-seed-first-planned-promotion*
*Completed: 2026-12-10*

## Self-Check: PASSED

- Created files exist: `abstract_brutalist_ui/index.html`, `abstract_brutalist_ui/README.md`, `abstract_brutalist_ui/variants.html`, `41-01-SUMMARY.md`.
- Commit exists: `f830ba7` (`feat(41-01): promote abstract_brutalist_ui from seed to live`).
- Gates re-confirmed on the committed tree: validate --strict 0/0, generate --check clean over 28 artifacts, suite 678 pass / 2 expected byte-baseline fails / 2 skips.
