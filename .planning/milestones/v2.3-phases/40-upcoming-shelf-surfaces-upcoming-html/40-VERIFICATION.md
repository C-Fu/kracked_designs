---
phase: 40-upcoming-shelf-surfaces-upcoming-html
verified: 2026-12-10T01:30:00Z
status: passed
score: 5/5 roadmap success criteria, 15/15 plan must-have truths
overrides_applied: 0
re_verification:
  previous_status: none
  previous_score: none
  gaps_closed: []
  gaps_remaining: []
  regressions: []
gaps: []
deferred: []
human_verification: []
---

# Phase 40: Upcoming Shelf Surfaces & `upcoming.html` Verification Report

**Phase Goal:** The Upcoming shelf becomes a real browsable surface on the root catalogue and on its own generated page, fully server-rendered, deep-linkable and drift-checked.
**Verified:** 2026-12-10
**Status:** passed
**Re-verification:** No - initial verification
**Requirements verified:** SHELF-03, SHELF-04, SHELF-06, SHELF-07, SHELF-08

All gates were re-run independently from the codebase, not taken from the SUMMARYs. The deliberately expected-red byte-baseline `index.html` assertion (Phase 46 owns the re-record) is documented below and is not counted as a gap, per the phase constraints.

## Goal Achievement

### Roadmap Success Criteria

| # | Success Criterion | Status | Evidence |
| - | ----------------- | ------ | -------- |
| 1 | Root catalogue shows the shelf section (replacing the seed note) with concept cards (title, slug, one-line concept, palette swatches, tags, status badge), legend, `#upcoming` anchor and per-item anchors, fully usable with JavaScript off | ✓ VERIFIED | `index.html` has `<section class="shelf shelf-root" id="upcoming" aria-labelledby="upcoming-heading">` as the last content block; 17 compact cards with `id="<theme>"` and static `upcoming.html#<id>` anchors; legend/meter/strip present; `.seed-note` and its CSS are gone; shelf markup has zero `<script>`, `data-folder`, `data-density` or `article.card`, so the viewer/filter scripts cannot hide it |
| 2 | `upcoming.html` generated, registered in the artifact map, full concept set with per-item deep links, `generate --check` fails on drift | ✓ VERIFIED | `upcoming.html` is in `ROOT_GENERATED_NAMES` and in `expectedArtifacts` (`renderUpcomingPage`); it carries `GENERATED_MARK`; 17 cards, 17 unique ids. Drift probe: one appended comment → `✗ stale: upcoming.html`, exit 1; file restored SHA-256-identical |
| 3 | Concept cards on `upcoming.html` show component chips from each theme's inventory | ✓ VERIFIED | 85 chips across the 16 planned cards; per-row chip lists equal `planned-themes.json` `components` for all 16 rows (scripted parity check, 0 mismatches); seeded card has no mockup inventory and renders no chips |
| 4 | Promoted-count progress meter and recently-shipped strip follow the manifest as themes drain | ✓ VERIFIED | Model is pure/derived: meter `live/(live+shelf)` = 21/38 (55%), progressbar aria values match; strip = 3 live themes with highest manifest `order` (`cyberpunk_light_ui`, `wipeout_ui`, `rackmount_ui`) - recomputed independently and identical; double render byte-identical |
| 5 | Empty shelf renders a permanent honest empty state (never hidden); `llms.txt` points at `planned-themes.json` and the Upcoming page | ✓ VERIFIED | With an empty manifest both tiers render `shelf-empty` (headings `Every planned theme is live` / `No themes are planned right now`), legend/meter/strip hidden, section and artifact still emitted unconditionally; `llms.txt` lines 18-21 link `upcoming.html` and `planned-themes.json` with absolute Pages URLs |

**Score:** 5/5 roadmap success criteria verified

### Plan Must-Have Truths

| # | Truth (plan) | Status | Evidence |
| - | ------------ | ------ | -------- |
| 1 | Planned row may omit `components`; malformed value fails PLAN-01 naming row and field (40-01) | ✓ VERIFIED | `validatePlannedShape`: absent and `[]` valid; `"A"` and `[1]` → `PLAN-01-invalid-data` with `id="x_ui"` and `"components" must be an array of non-empty strings`; unknown keys still rejected |
| 2 | All 16 shipped planned rows declare components; `plannedEntries()` carries them; manifest items default `[]` (40-01) | ✓ VERIFIED | `planned-themes.json`: 16/16 rows with non-empty `components`; `plannedEntries` copies the array; seed card shows no chips (default `[]`) |
| 3 | One `renderShelf(model, opts)` renders both tiers from the same model and stylesheet (40-01) | ✓ VERIFIED | Root uses `renderShelf(..., { detailed: false })` in `render.mjs`; page uses the detailed tier in `renderUpcomingPage`; both interpolate the single `SHELF_CSS` |
| 4 | Status derived from the manifest, never stored; seed appears exactly once (40-01) | ✓ VERIFIED | `plannedEntries` assigns Planned by default, Seeded/Building from `entry.status`, deletes rows shadowed by live entries; synthetic draft → `Building`; duplicate seed row still appears once with `source=manifest` |
| 5 | Meter, count summary and strip are pure manifest-derived and byte-identical twice (40-01) | ✓ VERIFIED | `shelfModel` computes `live`, `shelf`, `total`, `percent`, `counts`, `countSummary`, `recentlyShipped`; double render equality for both tiers |
| 6 | Root `#upcoming` shelf replaces the seed note, server-rendered, hero-nav anchor (40-02) | ✓ VERIFIED | See SC 1; nav contains `<a href="#upcoming">Upcoming themes</a>` beside Components / Theme preview |
| 7 | `upcoming.html` registered artifact with `GENERATED_MARK`, byte-compared by `generate --check` (40-02) | ✓ VERIFIED | See SC 2; registration in `artifacts.mjs` lines 31-38/74; mark in `html.mjs` and in the page head |
| 8 | Page lists the full merged set with per-item ids and chips; root lists the same items compactly from the same renderer (40-02) | ✓ VERIFIED | 17 items on both surfaces (16 planned + 1 seeded), same `shelfModel` order; detailed cards carry chips, compact cards link to their anchors |
| 9 | Meter and strip on both surfaces; legend only when non-empty (40-02) | ✓ VERIFIED | Both surfaces show meter/strip/legend; `renderShelf` emits the legend only when `model.shelf > 0` (observed hidden for a truly empty model) |
| 10 | Empty shelf still renders the permanent empty state on both surfaces - never hidden or removed (40-02) | ✓ VERIFIED | `render.mjs` always emits the section; `expectedArtifacts` always includes the page; empty-model renders verified for both tiers |
| 11 | After generate exactly `index.html` changes and `upcoming.html` is added; all other artifacts byte-identical (40-02) | ✓ VERIFIED | `git diff dd770a1^ 5b78743` over generated files shows only `index.html` and `upcoming.html`; the 24-artifact baseline test passes |
| 12 | `llms.txt` points at both surfaces with absolute Pages URLs; CHK-09 resolves them (40-03) | ✓ VERIFIED | `## Upcoming` section with both URLs; `LLMS_TARGETS` pins 7 links in order; all 7 targets exist on disk; `validate --strict` runs CHK-09 with 0 errors |
| 13 | Count pins converted to derived invariants with the same protective power; one literal milestone fact per surface (40-03) | ✓ Verified by spot-check | Deleted literals are replaced by derivations from independent sources (e.g. `2 + liveThemeFolders(manifest).length`, `Object.keys(readmes).length`, `expectedVariants.length`), never tautologies on the function under test; KEEP literals carry inline reasons |
| 14 | No assertion deleted or weakened to go green; byte baseline NOT re-recorded (40-03) | ✓ VERIFIED | Every removed assertion has a derived replacement (spot-checked render/variants/artifacts diffs); fixture `artifact-baseline.json` last changed in Phase 38, working tree clean |
| 15 | Interim gate green: validate 0/0, generate --check 27/27, suite green except the documented byte-baseline red (40-03) | ✓ VERIFIED | Re-run below: 0 errors/0 warnings; 27 artifacts up to date; 682 tests, 679 pass, 1 fail (the documented index exception), 2 skipped |

**Score:** 15/15 plan must-have truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `upcoming.html` | Detailed shelf page, 17 items, per-item ids, chips, `GENERATED_MARK` | ✓ VERIFIED | 67,906 bytes; 17 cards / 17 ids / 85 chips; no iframes, no external URLs, one reader script (progressive enhancement only) |
| `scripts/lib/upcoming.mjs` | `SHELF_CSS`, `shelfModel`, `renderShelf`, `renderUpcomingPage` | ✓ VERIFIED | All four exported and used by both surfaces |
| `scripts/lib/upcoming.test.mjs` | Renderer contract tests | ✓ VERIFIED | Exists; its tests pass in the suite |
| `scripts/lib/planned.mjs` | Optional `components`, validation, merge carry-through, `EMPTY_PLANNED_FILE` | ✓ VERIFIED | `PLANNED_ROW_OPTIONAL_KEYS=['components']`; frozen empty file; behaviour exercised above |
| `planned-themes.json` | 16 rows, each with `components` | ✓ VERIFIED | 16/16 rows carry non-empty component inventories |
| `scripts/lib/artifacts.mjs` | `upcoming.html` registration, exported `ROOT_GENERATED_NAMES` | ✓ VERIFIED | Name set includes it; artifact entry renders `renderUpcomingPage` |
| `scripts/lib/render.mjs` | Root shelf section, hero anchor, seed note removed | ✓ VERIFIED | Lines 135-136, 233, 248; no seed note |
| `llms.txt` | Both Upcoming links | ✓ VERIFIED | Absolute Pages URLs, resolves on disk |
| `scripts/lib/byte-baseline.test.mjs` | Updated pins, index exception left expected-red | ✓ VERIFIED | Documents the single expected red until Phase 46; upcoming expected-but-unrecorded |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| `upcoming.mjs` | `planned.mjs` | `shelfModel()` calls `plannedEntries()` | ✓ WIRED | `plannedEntries(manifest, plannedFile)` at line 121 |
| `upcoming.mjs` | `themes.mjs` | Reuses the live-theme predicate | ✓ WIRED | `liveThemeMockups(manifest)` at line 122 |
| `planned-themes.json` | `upcoming.mjs` | Row components reach detailed card chips | ✓ WIRED | 16/16 chip lists match the data |
| `artifacts.mjs` | `upcoming.mjs` | `expectedArtifacts` entry renders the page | ✓ WIRED | Line 74 |
| `render.mjs` | `upcoming.mjs` | Root interpolates `SHELF_CSS` and `renderShelf` | ✓ WIRED | Lines 233 and 136 |
| `index.html` | `upcoming.html` | Compact anchors and shelf page link | ✓ WIRED | 17 `upcoming.html#<id>` anchors plus the head page link |
| `llms.txt` | `upcoming.html` + `planned-themes.json` | Absolute Pages URLs checked by CHK-09 | ✓ WIRED | Both targets exist |
| `validate.test.mjs` | `llms.txt` | `LLMS_TARGETS` pins the exact URL list in order | ✓ WIRED | 7 targets including both Upcoming surfaces |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| Root shelf cards | `model.items` | `plannedEntries(manifest, plannedFile)` | Yes - 17 real entries from `planned-themes.json` + `mockups.json` | ✓ FLOWING |
| Page shelf cards | `model.items` + `item.components` | same model; row `components` | Yes - 85 chips matching the data | ✓ FLOWING |
| Meter | `model.live/total/percent` | `liveThemeMockups` + shelf length | Yes - 21/38, 55%, matching an independent computation | ✓ FLOWING |
| Recently-shipped strip | `model.recentlyShipped` | live themes sorted by manifest `order` desc | Yes - equals the independently computed top 3 | ✓ FLOWING |
| Legend / empty state | `model.shelf` / `model.items` | derived counts | Yes - legend iff non-empty, honest empty state at zero | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Strict validation | `node scripts/catalog.mjs validate --strict` | `✓ validate passed - 22 entries, 25 pages, 22 folders (0 errors, 0 warnings)`; 16 planned themes checked | ✓ PASS |
| Artifact drift gate | `node scripts/catalog.mjs generate --check` | All 27 artifacts up to date | ✓ PASS |
| Drift detection | Append one comment to `upcoming.html`, re-run `--check` | `✗ stale: upcoming.html`, exit 1; restored hash-identical | ✓ PASS |
| Full suite | `node --test "scripts/lib/**/*.test.mjs"` | 682 tests, 679 pass, 1 fail, 2 skipped; the only failure is `byte-baseline.test.mjs` "index.html differs only by the hero hunk" (documented expected red) | ✓ PASS (documented red) |
| Model determinism | Render both tiers twice | Byte-identical both times | ✓ PASS |
| Empty-state honesty | Render an empty manifest on both tiers | Empty state present; legend/meter/strip absent | ✓ PASS |
| Status derivation | Synthetic draft theme + duplicate seed row | Draft → `Building`; seed once, manifest wins | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ----------- | ----------- | ------ | -------- |
| SHELF-03 | 40-02 | Root shelf section replacing the seed note, cards, legend, anchors, no-JS, permanent empty state | ✓ SATISFIED | SC 1 + empty-model render |
| SHELF-04 | 40-02 | Generated `upcoming.html` registered and drift-checked | ✓ SATISFIED | SC 2 + drift probe |
| SHELF-06 | 40-01 | Component chips on `upcoming.html` cards | ✓ SATISFIED | SC 3 + chip parity |
| SHELF-07 | 40-01, 40-02 | Progress meter and recently-shipped strip | ✓ SATISFIED | SC 4 + recomputed strip/top-3 |
| SHELF-08 | 40-03 | `llms.txt` points at `planned-themes.json` and the Upcoming page | ✓ SATISFIED | SC 5 + CHK-09 targets |

No orphaned requirements: every requirement REQUIREMENTS.md maps to Phase 40 is claimed by at least one plan (`SHELF-05` belongs to Phase 39 and is already complete).

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| - | - | None | - | No TODO/FIXME/placeholder stubs in `upcoming.mjs`; the only "placeholder" matches on `upcoming.html` are the legitimate reader search input attribute |

No shelf markup uses `article.card`, `data-folder`, `data-density`, iframes or fake screenshots; no dates or `<time>` elements appear on either surface.

### Human Verification Required

None - every must-have truth is verifiable in the static output, and the no-JS behaviour follows from the plain-anchor server-rendered markup. Optional visual QA of responsive spacing is a polish concern, not a phase truth.

### Gaps Summary

No gaps. One test remains deliberately red: `byte-baseline.test.mjs` → "index.html differs only by the hero hunk". The index now differs by more than that hunk (the hero Upcoming anchor and the shelf section), which is exactly what this phase changes; the fixture was not re-recorded (last changed in Phase 38) and Phase 46 owns the attributed re-record. Per the phase constraints this is not a gap.

---

_Verified: 2026-12-10_
_Verifier: OpenCode (gsd-verifier)_
