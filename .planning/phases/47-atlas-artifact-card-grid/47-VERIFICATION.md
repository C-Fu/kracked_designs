---
phase: 47-atlas-artifact-card-grid
verified: 2026-12-13T02:52:21+08:00
status: passed
score: 12/12 must-haves verified
overrides_applied: 0
deferred:
  - truth: "The byte-baseline successor pin (44 artifacts / 42 recorded paths) matches the post-atlas artifact set"
    addressed_in: "Phase 50"
    evidence: "Phase 50 success criterion 4: 'Exactly one attributed KD_RECORD_BASELINE=1 re-record was run, and its diff matches the pre-written attribution table with no unattributable hash.' Project constraint: expected-red until Phase 50, not a gap."
browser_verification:
  tooling: "Playwright MCP against a temporary plain-HTTP static server (127.0.0.1:8321) serving the repo root; server and browser stopped after the checks"
  desktop_1280: "3 grid tracks, 38 cards, 2-column chip grid in every card, palette strip single row, badges nowrap, scrollWidth 1265 = clientWidth 1265 (no horizontal scroll)"
  320px: "1 grid track, 38 cards, 2-column chip grid, page padding 16px 16px 48px, palette single row, badges nowrap, scrollWidth 305 = clientWidth 305, zero overflowing elements"
  chip_legibility: "For every colour chip in every theme the chosen ink equals the maximum of the text/background candidates; sampled light (gundam_ui, min 6.22) and dark (cyberpunk_ui, min 4.31) themes; global minimum 3.51 (botanical_ui border chip, where both candidates are weak - the UI-SPEC's documented best-available strategy)"
  console: "Only a favicon.ico 404 from the test server; the page itself made one request (atlas.html 200)"
---

# Phase 47: Atlas Artifact & Card Grid Verification Report

**Phase Goal:** Users can open `atlas.html` and compare every theme's token set, palette, effect signature, typography, radius and density at a glance, one card per theme in manifest order.
**Verified:** 2026-12-13T02:52:21+08:00 (browser checks added 2026-12-13T02:56+08:00)
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

Merged from ROADMAP.md Phase 47 Success Criteria (1–4) and the three plans' `must_haves`.

| #   | Truth | Status | Evidence |
| --- | ----- | ------ | -------- |
| 1 | One card per live theme, in manifest order | ✓ VERIFIED | `atlas.html` has 38 `<li class="atlas-card" id="...">`; independently recomputed manifest order (order asc, then folder) matches the id sequence exactly; `atlas.test.mjs` pins it against `liveThemeFolders` |
| 2 | Each card shows all 10 `--kd-*` tokens as hex chips with role labels, plus the palette strip | ✓ VERIFIED | 380 `data-token` chips (38 × 10) in `TOKEN_KEYS` order with the fixed labels (`Background` … `Font mono`); 38 `aria-hidden` palette strips with one titled swatch per manifest hex in data order |
| 3 | Each card shows effect signature, typography stack, radius and density badge | ✓ VERIFIED | 38 `<dl class="atlas-meta">` with Type/Radius/Effects; 38 `Signature: ` captions; density badge equals the manifest word for all 38 cards; independent engine parity check: 0 mismatches across 38 themes for ink, signature, meta type and radius |
| 4 | `atlas.html` is in the generated artifact set; `generate --check` up to date; stale/missing/orphaned named by `--check` | ✓ VERIFIED | `generate --check` exit 0 listing all 45 artifacts including `atlas.html`; registered in `ROOT_GENERATED_NAMES` (after `upcoming.html`) and `expectedArtifacts` (artifacts.mjs:40,78); `checkArtifacts` names expected artifacts stale/missing and scanned-but-unexpected paths orphaned; `artifacts.test.mjs:325` pins the stale line naming `atlas.html` |
| 5 | No `<script>`/`<noscript>`; page complete without JS | ✓ VERIFIED | 0 script, 0 noscript tags in `atlas.html`; pinned by `atlas.test.mjs` and the cross-page invariant branch in `artifacts.test.mjs` |
| 6 | `GENERATED_MARK` in the head comment and the default theme's complete `--kd-*` block under `:root` | ✓ VERIFIED | Marker and `:root {` present; no `data-theme`, no private `:root` literal in `atlas.mjs` |
| 7 | At ≤640px the grid collapses to one column via the exact UI-SPEC media query | ✓ VERIFIED | `@media (max-width:640px){.page{padding:16px 16px 48px}.atlas-grid{grid-template-columns:1fr}}` present as the last rule in the style block |
| 8 | Colour chip ink is the engine's measured max-contrast choice (background on a rounded tie); value chips dashed | ✓ VERIFIED | Renderer uses `round2(contrastRatio(...)) > ...` strict comparison; independent recomputation over all 38 themes: 0 ink mismatches; `atlas.test.mjs` recomputes rather than rubber-stamping |
| 9 | Metadata carries the full font stack, full radius and the engine's own signature caption | ✓ VERIFIED | `signatureText(effectSignature(resolveEffects(...)))` reused from `theme-preview.mjs`, never re-derived; independent parity check 0 mismatches; Type/Radius rows carry the full canonical values |
| 10 | Renderer is pure and deterministic, LF-only | ✓ VERIFIED | No Date/locale/random/disk; `atlas.html` contains no `\r`; `atlas.test.mjs` determinism test passes under double render plus reversed theme-map, token-key and manifest order |
| 11 | Contract tests pin the renderer (12 engine-derived) and every moved count pin is swept, not deleted | ✓ VERIFIED | `node --test scripts/lib/atlas.test.mjs` → 12 pass, 0 fail; `atlas.html` pinned at artifacts.test.mjs:134,151,165,268,295,325,385, variants.test.mjs:83, and the `--chip`/`--chip-ink` allowlist at page-effects.test.mjs:338-345 |
| 12 | Byte baseline untouched; successor pin the only expected red; all non-baseline tests and the artifact gate green | ✓ VERIFIED | `node --test` (all except byte-baseline) → 692 tests, 691 pass, 0 fail, 1 skip, exit 0; byte-baseline → exactly `successor pins: 44 artifacts…` red and `the 42 recorded artifacts are byte-identical` green; `KD_RECORD_BASELINE` unset; fixture/test file unchanged in git |

**Score:** 12/12 truths verified

### Deferred Items

| # | Item | Addressed In | Evidence |
|---|------|-------------|----------|
| 1 | Byte-baseline successor pin (44 / 42 paths) vs the real 45-artifact set | Phase 50 | Phase 50 success criterion 4: exactly one attributed re-record matching the attribution table. The project states this expected-red is not a gap. |

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `scripts/lib/atlas.mjs` | Pure atlas renderer exporting `renderAtlasPage`, `ATLAS_CSS` | ✓ VERIFIED | 223 lines; imports only html/reader/themes/theme-preview; no stub markers |
| `scripts/lib/artifacts.mjs` | `atlas.html` in the generated artifact set | ✓ VERIFIED | In `ROOT_GENERATED_NAMES` (line 40) and `expectedArtifacts` (line 78) |
| `atlas.html` | Committed generated page with `GENERATED_MARK` | ✓ VERIFIED | 98,539 bytes, 38 complete cards, no script, LF only |
| `scripts/lib/atlas.test.mjs` | Atlas renderer contract suite (min 180 lines) | ✓ VERIFIED | 294 lines, 12 tests, all pass |
| `scripts/lib/artifacts.test.mjs` | Updated artifact-set pins | ✓ VERIFIED | `'atlas.html'` at 7 sites plus the `theme-missing` assertion |
| `scripts/lib/variants.test.mjs` | Updated root artifact order pin | ✓ VERIFIED | `'atlas.html'` at line 83 |
| `scripts/lib/page-effects.test.mjs` | Extended data-alias allowlist | ✓ VERIFIED | `--chip`/`--chip-ink` at lines 344-345; without-theme filter excludes both theme-file-requiring renderers |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| `artifacts.mjs` | `atlas.mjs` | `renderAtlasPage` render closure | ✓ WIRED | Import at line 26, used at line 78 |
| `atlas.html` | `themes.json` | `renderPageThemeCss(themeFile)` under `:root` | ✓ WIRED | `:root {` block present; no private `:root` |
| `atlas.mjs` | `themes.mjs` | `TOKEN_KEYS`/`canonicalTokenValue`/`contrastRatio`/`round2`/`resolveEffects` | ✓ WIRED | Imported and used in `renderChip`/`effectCaption` |
| `atlas.mjs` | `theme-preview.mjs` | `effectSignature` + `signatureText` | ✓ WIRED | Used verbatim in `effectCaption`; no local re-derivation |
| `atlas.test.mjs` | `atlas.mjs` / `theme-preview.mjs` | `renderAtlasPage` assertions; caption parity recomputed | ✓ WIRED | Imports both; ink/caption expectations recomputed from the engine |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| `atlas.html` cards | `entry.tokens`, `mockup.palette`, `mockup.density` | `themeEntries(manifest, themes.json)` + `liveThemeMockups` Map by folder | Yes — 38 real themes, independent engine parity check 0 mismatches | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Artifact drift gate | `node scripts/catalog.mjs generate --check` | All 45 artifacts up to date, exit 0 | ✓ PASS |
| Manifest validator | `node scripts/catalog.mjs validate --strict` | 0 errors, 0 warnings (38 entries / 42 pages / 38 folders), exit 0 | ✓ PASS |
| Atlas contract suite | `node --test scripts/lib/atlas.test.mjs` | 12 pass, 0 fail | ✓ PASS |
| Full suite minus baseline | `node --test <all test files except byte-baseline>` | 692 tests, 691 pass, 0 fail, 1 skip, exit 0 | ✓ PASS |
| Byte-baseline expected red | `node --test scripts/lib/byte-baseline.test.mjs` | Exactly one red: `successor pins: 44 artifacts…`; recorded-artifacts byte test green | ✓ PASS (documented expected-red) |

Step 7b: runnable entry points existed, so the gates above served as the spot-checks.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ---------- | ----------- | ------ | -------- |
| ATLAS-01 | 47-01, 47-03 | Root `atlas.html` generated from themes.json + mockups.json through the artifact map, registered in the generated-artifact set, drift-checked byte-for-byte by `generate --check` | ✓ SATISFIED | Registration verified; `generate --check` exit 0 naming atlas.html; stale-line pin |
| ATLAS-02 | 47-02, 47-03 | Each card carries its 10 `--kd-*` tokens as hex chips with role labels plus the palette strip | ✓ SATISFIED | 380 chips, fixed labels, 38 palette strips; pinned by tests |
| ATLAS-04 | 47-02, 47-03 | Each card carries effect signature, typography stack, radius and density badge; manifest order | ✓ SATISFIED | 38 meta footers with engine captions; density and order independently re-checked |

No orphaned requirements: `REQUIREMENTS.md` maps exactly ATLAS-01/02/04 to Phase 47 and all three are claimed by plans.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| — | — | None found in `atlas.mjs` / `atlas.test.mjs` (no TODO/FIXME/placeholder/empty-return stubs) | — | — |

### Human Verification (performed in-browser)

The three visual checks were executed with browser tooling (Playwright MCP) against a temporary plain-HTTP server on `127.0.0.1:8321` serving the repo root; the server and browser were stopped afterwards. Port 8123 was already in use (`EADDRINUSE`), so the server ran on 8321.

#### 1. Desktop visual scan (1280×900) ✓ PASS

Measured in the rendered page: `window.innerWidth` 1280; `.atlas-grid` computed to **3 column tracks** (the ≥1100px layout); **38 cards**; the chip grid computed to **2 columns in every card**; every palette strip measured ≤26px (single row); every badge computed `white-space: nowrap`; `scrollWidth` 1265 = `clientWidth` 1265 (no horizontal scroll). The page loaded with the expected title and one request (`atlas.html` → 200).

#### 2. 320px layout ✓ PASS

Resized to 320×800: `.atlas-grid` computed to **1 column track** (the ≤640px override); page padding computed `16px 16px 48px`; the chip grid stayed **2 columns**; palette strips stayed single-row; badges stayed nowrap; `scrollWidth` 305 = `clientWidth` 305 (the 305 is the scrollbar-adjusted viewport); a full-DOM scan found **zero elements** extending past the viewport on either side.

#### 3. Chip legibility across light and dark themes ✓ PASS

For every colour chip of every theme, the rendered `--chip-ink` was compared against the `--chip` paint and against both candidates (the theme's `text` and `background`). In all sampled themes the chosen ink is the **maximum** available contrast. Sampled light theme `gundam_ui` (`#ffffff` ground): minimum chip ratio **6.22**. Sampled dark theme `cyberpunk_ui` (`#0a0910` ground): minimum **4.31**. Global minimum across 38 themes: **3.51** on `botanical_ui`'s `border` chip (`#75836a`, text 3.23 / background 3.51) — a mid-tone token where neither candidate reaches 4.5, exactly the UI-SPEC's documented best-available strategy ("it does not invent a colour when both candidates are weak"). Every chip paints its own token; value chips render dashed.

The only console message was a `favicon.ico` 404 from the test server, not a page defect.

### Gaps Summary

No gaps. All 12 must-have truths are verified in the codebase, and every gate was re-run independently: `validate --strict` 0/0, `generate --check` all 45 artifacts up to date, the atlas contract suite 12/12, the full non-baseline suite green (692 tests, 0 fail, 1 guarded skip), and the byte-baseline suite red on exactly the documented successor pin (deferred to Phase 50 per the project constraint). The three visual checks were then performed in a real browser (Playwright, temporary local HTTP server) and all passed: 3-column desktop grid with 38 cards and 2-column chips, a single-column 320px layout with no horizontal overflow, and engine-maximised chip ink across light and dark themes. The phase goal is achieved.

---

_Verified: 2026-12-13T02:52:21+08:00_
_Verifier: OpenCode (gsd-verifier)_
