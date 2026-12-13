---
phase: 49-discovery-contract-tests
verified: 2026-12-13T10:59:24+08:00
status: passed
score: 13/13 must-haves verified
overrides_applied: 0
deferred:
  - truth: "The byte-baseline successor pin and the recorded artifact hashes match the post-Phase-49 artifact set"
    addressed_in: "Phase 50"
    evidence: "Phase 50 success criterion 4: exactly one attributed KD_RECORD_BASELINE=1 re-record matching the pre-written attribution table. The project states this expected-red (45 !== 44 plus the index.html hash drift from the new nav link) is not a gap."
---

# Phase 49: Discovery & Contract Tests Verification Report

**Phase Goal:** The atlas is one click from the root page and named for AI crawlers, and its contract is pinned so renderer drift, non-determinism, engine-parity drift or missing no-JS content fails the suite.
**Verified:** 2026-12-13T10:59:24+08:00
**Status:** passed
**Re-verification:** No - initial verification (no previous VERIFICATION.md existed)

## Goal Achievement

### Observable Truths

Merged from ROADMAP.md Phase 49 Success Criteria (1-5) and the two plans' `must_haves`, deduplicated.

| #   | Truth | Status | Evidence |
| --- | ----- | ------ | -------- |
| 1 | The root hero nav carries exactly one `<a href="atlas.html">Design atlas</a>`, immediately after Theme preview and before Browse themes | ✓ VERIFIED | `render.mjs:560` renders it between the Theme preview and `#grid` anchors; the regenerated `index.html:563` carries it; `render.test.mjs:156-162` asserts `atlas > preview` and `browse > atlas` as strict inequalities |
| 2 | `llms.txt` carries exactly one atlas URL under `## Pages`, between `theme-preview.html` and `## Upcoming`, in the house format | ✓ VERIFIED | `llms.txt:17`, one match; `validate.test.mjs:18` `LLMS_TARGETS` has 8 entries with `atlas.html` between `theme-preview.html` and `upcoming.html`, and `:584` `deepEqual`s the real file's URL sequence against it |
| 3 | Both pinning tests are widened, never weakened: strict `>` nav order kept, full-sequence `deepEqual` over `LLMS_TARGETS` kept | ✓ VERIFIED | `render.test.mjs:159-163` are strict `>`; `validate.test.mjs:584` is the unchanged `deepEqual`; the real-file test also resolves every URL on disk (`:585-588`) |
| 4 | `index.html` is the only regenerated artifact that moved; `atlas.html` and the JSON envelopes are byte-identical | ✓ VERIFIED | `git diff --name-only 66659bb..HEAD` lists no `atlas.html` and no generated JSON; `generate --check` exit 0 (all 45 artifacts up to date); `git status --porcelain -- scripts/ llms.txt index.html atlas.html` is empty |
| 5 | The byte-baseline successor pin stays expected-red and untouched - Phase 50 owns the re-record | ✓ VERIFIED | No Phase 49 commit touched `byte-baseline.test.mjs` or `artifact-baseline.json`; running it reproduces exactly the documented red (`45 !== 44` and `index.html` hash `40aa8144...`); `KD_RECORD_BASELINE` never set |
| 6 | A committed fixture records one sha256 digest per live theme card, keyed by theme folder, in manifest order | ✓ VERIFIED | `scripts/lib/fixtures/atlas-contract.json`: `algorithm: "sha256"`, provenance + refresh strings, 38 cards; my independent recomputation matched all 38 digests and the manifest-ordered key list exactly |
| 7 | The pin test fails by theme name when any card's inner markup changes, and never rewrites the fixture | ✓ VERIFIED | `atlas.test.mjs:574-583` reads the fixture (one `readFileSync(CONTRACT)`), asserts the ordered key list then each digest with a message naming the theme and re-pin command; exactly one `writeFileSync(` in the file (the record test, `:571`) |
| 8 | Re-pinning happens only through the env-gated record test (`KD_RECORD_ATLAS_CONTRACT=1`) | ✓ VERIFIED | `atlas.test.mjs:564` `skip: process.env.KD_RECORD_ATLAS_CONTRACT !== '1'`; unset run reports the test skipped and the fixture unchanged |
| 9 | The pin covers exactly the live theme set: an added or removed theme fails the ordered-key `deepEqual` | ✓ VERIFIED | `atlas.test.mjs:579` `assert.deepEqual(Object.keys(fixture.cards), Object.keys(digests), ...)`; fixture key count 38 equals the live theme count |
| 10 | Card digests are pairwise distinct, so a degenerate card split cannot pass | ✓ VERIFIED | `atlas.test.mjs:585-589`; the digest slice starts after the opening tag's `>` (`:193`), so the id is excluded and the guard is not tautological; the guard test passes |
| 11 | Rendering twice produces byte-identical output, including under reversed theme key order | ✓ VERIFIED | `atlas.test.mjs:317-341`: double render equal, reversed theme map with reversed token key order equal, reversed manifest array and entry key order equal |
| 12 | For every theme and every one of the 8 pairs, the ratio baked into the page equals the engine's computed ratio | ✓ VERIFIED | `atlas.test.mjs:418-438` recomputes `round2(contrastRatio(tokens[fg], tokens[bg])).toFixed(2)` per theme x MATRIX pair (MATRIX is exactly 8 pairs), asserts the baked ratio plus data-fg/bg/threshold, and pins its own coverage at themes x 8 (304 comparisons) |
| 13 | A no-JS completeness test proves every card's content is present in the generated HTML with no script | ✓ VERIFIED | `atlas.test.mjs:546-561` strips the script, re-derives every card key in manifest order and asserts per card 10 chips, 8 matrix rows, 8 ratios, 2 payloads, the meta footer, the title, the id and both hidden payloads |

**Score:** 13/13 truths verified

### Deferred Items

| # | Item | Addressed In | Evidence |
|---|------|-------------|----------|
| 1 | Byte-baseline successor pin (44 artifacts / recorded hashes) vs the real 45-artifact set and the changed `index.html` | Phase 50 | Phase 50 success criterion 4: exactly one attributed re-record matching the attribution table. The project states this expected-red is not a gap. |

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `scripts/lib/render.mjs` | the hero-nav atlas anchor | ✓ VERIFIED | One line added at `:560` (commit diff is +1 line); no other nav change |
| `index.html` | regenerated root page with the atlas link | ✓ VERIFIED | `:563` carries the anchor exactly once; `generate --check` green; the only moved generated artifact |
| `llms.txt` | the machine-facing pointer | ✓ VERIFIED | `:17`, one URL, house format, positioned between theme-preview and Upcoming |
| `scripts/lib/fixtures/atlas-contract.json` | per-theme card digests plus provenance | ✓ VERIFIED | 38 sha256 digests in manifest order, `recordedFrom` + `refresh`, all independently reproduced |
| `scripts/lib/atlas.test.mjs` | cardDigests helper + pin, record and distinctness tests | ✓ VERIFIED | 589 lines, 25 tests (24 pass + 1 env-gated skip); no existing test renamed or removed |
| `scripts/lib/render.test.mjs` | re-pinned hero-nav order test | ✓ VERIFIED | Strict `>` assertions kept and extended to the atlas; the no-count check now runs on the rendered nav slice (`:165-167`) |
| `scripts/lib/validate.test.mjs` | re-pinned `LLMS_TARGETS` | ✓ VERIFIED | 8 entries, deepEqual kept, on-disk existence loop kept |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| `scripts/lib/render.mjs` | `index.html` | `node scripts/catalog.mjs generate` | ✓ WIRED | `generate --check` exit 0 with the anchor present exactly once in both files |
| `scripts/lib/validate.test.mjs` | `llms.txt` | `LLMS_TARGETS` deepEqual against the real URL sequence | ✓ WIRED | Test passes; 8/8 URLs resolve on disk |
| `scripts/lib/atlas.test.mjs` | `scripts/lib/atlas.mjs` | `renderAtlasPage(realManifest, realThemeFile)` | ✓ WIRED | Used by the pin, distinctness and parity tests |
| `scripts/lib/atlas.test.mjs` | `fixtures/atlas-contract.json` | readFileSync in the pin test, writeFileSync only in the record test | ✓ WIRED | Exactly one reader and one writer, writer env-gated |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| `fixtures/atlas-contract.json` | `cards[key]` | `cardDigests(renderAtlasPage(realManifest, realThemeFile))` | Yes - 38/38 digests independently recomputed and matched | ✓ FLOWING |
| `index.html` hero nav | atlas anchor | static markup in `render.mjs` | Yes - present once, between the intended neighbours | ✓ FLOWING |
| `llms.txt` | atlas URL | hand-maintained text, pinned against disk | Yes - resolves to `atlas.html` on disk | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Artifact drift gate | `node scripts/catalog.mjs generate --check` | exit 0, all artifacts up to date (atlas.html included) | ✓ PASS |
| Manifest/theme validator | `node scripts/catalog.mjs validate --strict` | 0 errors, 0 warnings (38 entries / 42 pages / 38 folders) | ✓ PASS |
| Atlas contract suite | `node --test scripts/lib/atlas.test.mjs` | 25 tests: 24 pass, 1 skip (record), 0 fail | ✓ PASS |
| Render + validate suites | `node --test scripts/lib/render.test.mjs scripts/lib/validate.test.mjs` | 80 pass, 0 fail | ✓ PASS |
| Pin falsification (my own check, not the project's tests) | In-memory tamper of one theme token, recompute digests | Tampered theme's digest changed; every other theme unchanged; fixture keys in manifest order | ✓ PASS |
| Byte-baseline expected red | `node --test scripts/lib/byte-baseline.test.mjs` | Exactly the documented red: `45 !== 44` and `index.html` hash `40aa8144...` | ✓ PASS (documented expected-red, deferred to Phase 50) |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ---------- | ----------- | ------ | -------- |
| ATLAS-06 | 49-01 | The atlas is reachable from the root hero nav and pointed at by `llms.txt` | ✓ SATISFIED | One nav anchor (pinned by strict order assertions) and one llms.txt URL (pinned by deepEqual plus on-disk resolution) |
| ATLAS-07 | 49-02 | Contract tests pin the renderer output, determinism under re-render, engine parity for every ratio, and no-JS completeness | ✓ SATISFIED | The per-theme digest pin (falsified - a card change fails by theme name), the determinism test, the 38 x 8 parity test and the no-JS completeness test |

No orphaned requirements: REQUIREMENTS.md maps exactly ATLAS-06/ATLAS-07 to Phase 49 and both are claimed by plans. (The REQUIREMENTS.md checkboxes remain open for ATLAS-03/05/06/07 - a milestone-close bookkeeping convention, consistent with Phase 48's already-passed entries, not an implementation gap.)

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| `scripts/lib/render.mjs` | 347, 581 | `::placeholder` CSS and an input `placeholder` attribute matched by a stub-marker scan | ℹ️ Info | Pre-existing, legitimate UI strings - not stub markers |

No TODO/FIXME/XXX/HACK markers in the phase's changed files, no empty implementations, no weakened assertions. The four Info findings from 49-REVIEW.md (IN-01..IN-04) are all fixed in `d7fea89`: the digest slice now excludes the opening tag (making the distinctness guard meaningful), the provenance reworded to match, the pin validates `algorithm`/`recordedFrom`, and the no-count check asserts on the rendered nav.

### Human Verification Required

None. The only new UI surface is one static anchor inheriting the existing `.index-nav` rules (no CSS changed in this phase); its presence, position, target and both pinning assertions are provable from bytes, and every success criterion is covered by an executed automated check.

### Gaps Summary

No gaps. All five ROADMAP success criteria and every plan must-have are verified in the codebase: the atlas is one click from the root page and named in `llms.txt`, both surfaces stay pinned by strong assertions, the renderer output is pinned per theme by a committed digest fixture that I falsified (a tampered theme changes only its own digest), determinism under reversed theme key order is pinned, all 304 theme x pair ratios are engine-derived, and no-JS completeness is proved by script removal. All gates re-ran green independently (`generate --check` exit 0, `validate --strict` 0/0, atlas 24 pass + 1 guarded skip, render+validate 80/80); the only red is the documented byte-baseline expected-red that Phase 50 owns.

---

_Verified: 2026-12-13T10:59:24+08:00_
_Verifier: OpenCode (gsd-verifier)_
