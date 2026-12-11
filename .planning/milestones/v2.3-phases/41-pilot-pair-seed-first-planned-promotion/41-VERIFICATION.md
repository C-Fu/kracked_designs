---
phase: 41-pilot-pair-seed-first-planned-promotion
verified: 2026-12-10T00:00:00Z
status: passed
score: 9/9 must-haves verified
overrides_applied: 0
deferred: # Items addressed in later phases - not actionable gaps
  - truth: "Browser-level confirmation of the house floor: 320-360px rendering, zero console errors in the iframe preview, interactive behaviour feel"
    addressed_in: "Phase 46"
    evidence: "Phase 46 success criterion 3: 'Browser UAT over plain HTTP passes on desktop and mobile, light and dark themes, iframe preview, open-in-new-tab and the JS-off shelf, with zero console errors.'"
  - truth: "The byte baseline is re-recorded once under the pre-written attribution table (currently deliberately expected-red)"
    addressed_in: "Phase 46"
    evidence: "Phase 46 success criterion 2: 'Exactly one attributed KD_RECORD_BASELINE=1 re-record matches the pre-written attribution table...' - 41-03-SUMMARY.md carries the ledger."
  - truth: "The stale root README seed sentence and the milestone prose counts are updated to the post-v2.3 reality"
    addressed_in: "Phase 46"
    evidence: "Phase 46 success criterion 4: 'The prose counts in PROJECT.md and the READMEs are updated to the post-v2.3 reality (38 themes, 44 artifacts, 0 seeds).' README.md lines 137-139 still describe abstract_brutalist_ui as a seed; handed to Phase 46 in the 41-03 ledger."
---

# Phase 41: Pilot Pair - Seed + First Planned Promotion Verification Report

**Phase Goal:** Both promotion paths are proven once end to end: the seed becomes a live theme and the first planned theme is authored, promoted and drained atomically.
**Verified:** 2026-12-10
**Status:** passed
**Re-verification:** No - initial verification (no previous VERIFICATION.md exists)

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
| --- | --- | --- | --- |
| 1 | `abstract_brutalist_ui` is a live catalogued theme: house README, live manifest entry (no seed status), 10-token theme set with effects, variants page and preview working | ✓ VERIFIED | `mockups.json`: `status: live`, order 22, density consumer, one default page. `catalogue.json` entry has real `url`/`previewUrl`/`readme`/`themePage`; `theme-preview.html` has its `<option>` + per-theme CSS; `abstract_brutalist_ui/variants.html` regenerated and up to date; README has all house sections and the exact manifest prompt. |
| 2 | `submarine_sonar_ui` ships as a house-floor mockup with its README, manifest entry and theme set | ✓ VERIFIED | `mockups.json`: `status: live`, order 23, density enterprise. 9 `data-component` hooks reconciled 9:9 with the README CMP list; 9 stateful behaviours wired in the script (sweep/visibility/reduced-motion, selection, ping cooldown, range/mode, waterfall pin, acknowledge, fire-control two-step, drop-track two-step with reachable empty state, station console); house README complete; theme set present. |
| 3 | Both mockups meet the house floor: one self-contained HTML file, Tailwind v3 Play CDN with `tailwind.config` after the script, Google Fonts, iframe-safe, no relative assets, usable at 320px, zero console errors by static audit | ✓ VERIFIED | Both: exactly 1 `cdn.tailwindcss.com`, config after it, `fonts.googleapis.com` css2, 0 relative `src`/`href`, 1 `<h1>`, no `window.parent/top`, `localStorage`, `sessionStorage`, history writes or `document.cookie`. Abstract: 7 hooks, 4 behaviours, `matchMedia('(min-width: 480px)')` XL guard, 7 `min-width:0`, 44px controls, 0 `100vw`, mobile-first 768/900/1024 breakpoints. Sonar: 9 hooks, 9 behaviours, `aspect-ratio: 1/1`, sticky table header + `overflow-x:auto`, waterfall `min-height:160px`, 0 `100vw`, `prefers-reduced-motion` + `visibilitychange` pause. Inline scripts pass `node --check` (7,314 and 31,489 chars). Static id cross-check: 0 missing, 0 duplicate ids; the one dynamic `.row-action` class is created before it is queried. Runtime rendering/console confirmation deferred to Phase 46 UAT. |
| 4 | Each promotion is one atomic commit: the theme is live everywhere and the planned row is drained; `planned ∩ manifest = ∅` still passes | ✓ VERIFIED | `f830ba7` (41-01): 21 files - mockup, README, variants, `mockups.json`, `themes.json`, `references/INDEX.md`, 6 root artifacts + new variants page, 9 test files. `5338086` (41-02): 18 files - mockup, README, variants, `mockups.json`, `themes.json`, drained `planned-themes.json`, artifacts, pins. No other theme folder touched. Independent merge check: planned-manifest overlap `[]`, planned-on-disk overlap `[]`. |
| 5 | The shelf merge shows the seed no longer duplicated and the promoted concept gone from planned | ✓ VERIFIED | Working tree and commits: `upcoming.html` at `f830ba7` = 16 planned cards, no seed card, sonar still planned, meter 22/38; at `5338086` and HEAD = 15 cards (the exact 15 planned ids, in order), no seed card, no sonar card, meter 23/38. The "Latest in the catalogue" strip lists both as live themes. |
| 6 | Both token sets pass the zero-exemption 8-pair matrix and the composited overlay gate keeps the recorded residual exactly `first_order_ui`/`label-on-accent` 4.43 | ✓ VERIFIED | Independent run against `themes.mjs`: `CONTRAST_EXEMPTIONS` = `[]`; abstract 0 matrix findings / 0 composited findings (worst: focus-on-background 4.49 ≥ 3, accentAlt is a focus-indicator role); sonar 0 / 0 (worst: border-on-background 4.38 ≥ 3). `effects.safety.test.mjs` passes with the pinned residual `first_order_ui`/`label-on-accent` 4.43, min 4.5, overlays `['scanlines']` - no new residual. |
| 7 | `validate --strict` is 0 errors / 0 warnings | ✓ VERIFIED | Re-ran: `✓ validate passed - 23 entries, 27 pages, 23 folders (0 errors, 0 warnings)`; counters: 23 folders, 23 manifest entries, 27 pages, 23 themes, 15 planned themes, 0 loose root html, 27 self-contained with 0 relative-asset issues, 67 README links, 23 house READMEs, 141 UTF-8 files. |
| 8 | `generate --check` names no stale, missing or orphaned artifact | ✓ VERIFIED | Re-ran: all 29 paths up to date (6 root + 23 `variants.html`), including both new variants pages. |
| 9 | The suite's only failures are the expected byte-baseline ones, and no pre-existing variants page is among them | ✓ VERIFIED | Re-ran: 682 tests, 678 pass, 2 fail, 2 skipped. Failures exactly `byte-baseline.test.mjs:132` (byte-identity; aborts at first drift `catalogue.json`) and `:186` (index hero hunk). Independent hash sweep of all 24 recorded artifacts: 21 identical, drifted exactly `catalogue.json`, `components.json`, `components.html`, **0** variants pages. Baseline fixture untouched since Phase 38 (`702a6a4`); recorder never run. |

**Score:** 9/9 truths verified

### Deferred Items

Items not yet met but explicitly addressed in later milestone phases.

| # | Item | Addressed In | Evidence |
| --- | --- | --- | --- |
| 1 | Browser-level house-floor confirmation (320-360px, console errors, interactions) | Phase 46 | SC3: browser UAT with zero console errors |
| 2 | Single byte-baseline re-record (currently deliberately expected-red) | Phase 46 | SC2: exactly one attributed re-record |
| 3 | README/PROJECT prose counts + stale seed sentence | Phase 46 | SC4: prose updated to post-v2.3 reality, 0 seeds |

### Required Artifacts

| Artifact | Expected | Status | Details |
| --- | --- | --- | --- |
| `abstract_brutalist_ui/index.html` | Authored editorial-brutalist poster mockup | ✓ VERIFIED | 34,563 B, 7 CMP regions, 4 behaviours, self-contained, iframe-safe |
| `abstract_brutalist_ui/README.md` | House-format README with reconciled CMP list | ✓ VERIFIED | 8,243 B; all house sections; 7 parseable CMP rows = 7 hooks; prompt matches manifest |
| `abstract_brutalist_ui/variants.html` | Generated per-theme variant page | ✓ VERIFIED | 52,948 B, generated marker, in `generate --check` |
| `submarine_sonar_ui/index.html` | Authored sonar-console mockup | ✓ VERIFIED | 59,816 B, 9 CMP regions, 9 behaviours, self-contained, iframe-safe |
| `submarine_sonar_ui/README.md` | House-format README with reconciled CMP list | ✓ VERIFIED | 8,005 B; all house sections; 9 parseable CMP rows = 9 hooks; prompt matches manifest |
| `submarine_sonar_ui/variants.html` | Generated per-theme variant page | ✓ VERIFIED | 50,414 B, generated marker, in `generate --check` |
| `themes.json` | Both 10-token sets with effects, manifest order | ✓ VERIFIED | 23 sets, default `imperial_ui`, keys equal manifest folder order; abstract `box.hard`+grain, sonar CRT+grain |
| `mockups.json` | Live entries (no seed) at orders 22/23 | ✓ VERIFIED | 23 entries, 0 seeds |
| `planned-themes.json` | Drained: 15 rows, no sonar, orders not renumbered | ✓ VERIFIED | 15 rows, orders 2..16 |
| `upcoming.html` | Shelf without seed/sonar cards, meter 23/38 | ✓ VERIFIED | 15 planned cards exactly matching the planned ids; meter 23/38 |
| `scripts/lib/fixtures/artifact-baseline.json` | Untouched (no re-record) | ✓ VERIFIED | Last commit `702a6a4` (Phase 38); 24 recorded paths |

### Key Link Verification

| From | To | Via | Status | Details |
| --- | --- | --- | --- | --- |
| `abstract_brutalist_ui/README.md` CMP rows | `abstract_brutalist_ui/index.html` hooks | token-set equality | ✓ WIRED | 7 = 7, same order |
| `submarine_sonar_ui/README.md` CMP rows | `submarine_sonar_ui/index.html` hooks | token-set equality | ✓ WIRED | 9 = 9, same order |
| `mockups.json` default page | `*/index.html`, catalogue card, viewer, variants | `pages[0].default` | ✓ WIRED | Both entries: one default page; `catalogue.json` entries carry the resolved URLs |
| `themes.json` entry | `*/variants.html` + `theme-preview.html` | exact theme coverage | ✓ WIRED | validate 23 themes checked 0/0; preview option + CSS for both |
| `plannedEntries(manifest, planned)` | Upcoming shelf | seed-wins merge | ✓ WIRED | 15 merged items, none seed/planned for the promoted ids |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| --- | --- | --- | --- | --- |
| `catalogue.json` cards | manifest entries | `mockups.json` (23 live) | Yes | ✓ FLOWING |
| `upcoming.html` shelf | planned rows | `planned-themes.json` (15) | Yes | ✓ FLOWING |
| `theme-preview.html` | theme tokens | `themes.json` (23) | Yes | ✓ FLOWING |
| `abstract_brutalist_ui/index.html` | poster state | in-page variant/scale/accent state | Yes - rendered via textContent/CSS vars | ✓ FLOWING |
| `submarine_sonar_ui/index.html` | contact table / scope / waterfall | in-page contact state (rows, markers and waterfall share it) | Yes - `createElement` + `textContent` | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| --- | --- | --- | --- |
| Strict validation | `node scripts/catalog.mjs validate --strict` | 0 errors / 0 warnings, 23 entries, 27 pages | ✓ PASS |
| Artifact freshness | `node scripts/catalog.mjs generate --check` | 29/29 up to date | ✓ PASS |
| Full suite | `node --test "scripts/lib/**/*.test.mjs"` | 682 tests: 678 pass, 2 fail (expected byte-baseline), 2 skipped | ✓ PASS (expected red only) |
| Byte-identity drifted set | independent SHA-256 over 24 recorded artifacts | drifted exactly `catalogue.json`, `components.json`, `components.html`; 0 variants | ✓ PASS (documented expectation) |
| Contrast and effects | `node --test scripts/lib/effects.safety.test.mjs scripts/lib/themes.data.test.mjs` | 21/21 pass; residual 4.43 pinned; zero exemptions | ✓ PASS |
| Inline script syntax | `node --check` on extracted scripts | abstract OK, sonar OK | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| --- | --- | --- | --- | --- |
| MOCK-01 | 41-01, 41-02, 41-03 | Pilot pair: abstract promoted seed → live mockup and sonar authored + promoted from planned; both land with their full catalogue entry and drain the shelf in one atomic commit each | ✓ SATISFIED | Commits `f830ba7` and `5338086`; 23 live entries / 0 seeds; 15 planned rows; shelf meter 23/38; gates green except the sanctioned byte-baseline red. `.planning/REQUIREMENTS.md` still shows the checkbox unchecked / "Pending" - orchestrator bookkeeping, not a code gap. |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| --- | --- | --- | --- | --- |
| `abstract_brutalist_ui/index.html` | `#specimenEmpty` | Defensive empty state of the specimen renderer | ℹ️ Info | Documented zero-case; all three variants ship specimens, so it stays hidden. Not a stub. |
| `scripts/lib/effects.safety.test.mjs` | 113 | Test title says "all 21 themes" while the loop covers all live themes (23) | ℹ️ Info | Cosmetic stale literal; test passes. Recorded by 41-03, not changed in this phase. |
| `README.md` | 137-139 | Still describes `abstract_brutalist_ui` as a seed | ℹ️ Info | Stale prose only; deferred to Phase 46 (SC4). The manifest and catalogue are correct. |
| `mockups.json` note vs. `themes.json` palette | - | Manifest palette differs from theme tokens | ℹ️ Info | Accepted in the plan's threat model (T-41-04) and documented in the README. |

No TODO/FIXME/placeholder markers, no empty implementations, no hardcoded-empty data feeding user-visible output were found in either new mockup.

### Human Verification Required

None for this phase - the browser-level confirmations (320-360px rendering, console errors in the iframe, interaction feel) are Phase 46's UAT scope (see Deferred Items) and could not be run here (no HTTP server may be started in this verification; the Playwright MCP blocks `file://` and the browse relay is not reachable).

### Gaps Summary

No gaps found. Both promotion paths are proven end to end in the codebase: `abstract_brutalist_ui` is a fully live 7-region editorial poster with a zero-exemption theme set, and `submarine_sonar_ui` is a 9-region, 9-behaviour sonar console promoted from the planned shelf and drained without renumbering. Each landed as exactly one atomic commit, the shelf merge is disjoint (23 live / 15 planned, no seed, no duplicate), and every gate was independently re-run: `validate --strict` 0/0, `generate --check` 29/29, and the suite red only on the two deliberately expected byte-baseline tests (drifted set exactly `catalogue.json`, `components.json`, `components.html`; 0 variants pages). The remaining work - one attributed baseline re-record, browser UAT and prose counts - is Phase 46's acceptance scope, not a Phase 41 gap.

---

_Verified: 2026-12-10_
_Verifier: OpenCode (gsd-verifier)_
