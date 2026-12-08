---
phase: 21-reference-comparison-cmp-backfill
verified: 2026-12-08T03:40:00Z
status: passed
score: 30/30 must-haves verified
behavior_unverified: 0
overrides_applied: 0
---

# Phase 21: Reference Comparison & CMP Backfill Verification Report

**Phase Goal:** Every theme's reference material is comparable side-by-side with its mockup in the catalogue, with honest resolution and attribution, and the three CMP-less theme READMEs carry real component entries.
**Verified:** 2026-12-08T03:40:00Z
**Status:** passed
**Re-verification:** No - initial verification

> The `verification.fingerprint` / `verification.status` queries are unavailable in this runtime (the installed gsd-tools has no `verification` command), so `covered_files`/`covered_digest` are omitted rather than hand-written.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
| --- | --- | --- | --- |
| 1 | Reference section renders one row per reference: image at intrinsic size capped by max-width, clip link row, or nothing when empty | ✓ VERIFIED | references tests "real gundam reference…", "absence…", "clip row…" pass |
| 2 | Reference URLs are folder-relative, per-segment encoded, escaped, never leading slash | ✓ VERIFIED | "reference classification, labels and per-segment URL encoding" (%20/%28/%29) passes |
| 3 | alt/aria-label carry only the basename; source note only on an exact INDEX row | ✓ VERIFIED | "source note: rendered only when an INDEX row matches…", "loadReferenceAssets: real INDEX notes…" pass |
| 4 | Images lazy + async, intrinsic width/height when known, no skeleton/script/runtime fetch | ✓ VERIFIED | markup assertions in references and variants tests; no script in the section |
| 5 | Broken image shows its alt inside the still-working link, no retry UI | ✓ VERIFIED | markup emits alt text inside `<a class="ref-open">` with no script/error box |
| 6 | Mixed image/clip lists render each shape; a clip gets no poster or placeholder frame | ✓ VERIFIED | "clip row: play glyph, encoded href and type badge; no poster or placeholder frame" passes |
| 7 | Zero/one/many: no section, one row, stacked rows in manifest order, no count copy | ✓ VERIFIED | "absence…", "no pages…" and the determinism test over three references pass |
| 8 | Long filenames and notes are emitted in full - no ellipsis, no slicing | ✓ VERIFIED | source inspection: no truncation in `references.mjs`; CSS wraps |
| 9 | renderReferenceSection is pure and deterministic; only the loader touches disk | ✓ VERIFIED | "determinism: two renders are byte-identical and Map insertion order never changes bytes" passes |
| 10 | The section sits between `</header>` and the listing with one h2 and a first-row-equal preview href | ✓ VERIFIED | "reference section placement…" passes for gundam and wipeout |
| 11 | A theme with no references renders no section and its variants.html bytes are unchanged | ✓ VERIFIED | `git diff --quiet -- first_order_ui/variants.html` exits 0; "reference absence…" passes |
| 12 | The root catalogue card gains no markup | ✓ VERIFIED | "reference data never leaks into the catalogue…" passes |
| 13 | catalogue.json envelope/entries unchanged except counts.componentCount | ✓ VERIFIED | `git diff -U0 -- catalogue.json` shows exactly `"componentCount": 203` → `244` |
| 14 | The section is static HTML - no script, button, on* handler or javascript: URL | ✓ VERIFIED | "reference accessibility…" asserts the header→main slice has none |
| 15 | VARIANTS_CSS carries the UI-SPEC declarations verbatim; no new custom property or literal colour; no --accent in .ref rules | ✓ VERIFIED | "reference CSS…" passes (custom-property set equals the 10 root names) |
| 16 | Accessibility: labelledby resolves, list semantics, alt/labels, aria-hidden glyph, focus ring inherited | ✓ VERIFIED | "reference accessibility…" passes |
| 17 | Responsive: ≤640px meta/source take flex-basis:100%, badge nowrap, long names break, nothing fixed-width | ✓ VERIFIED | CSS inspection plus the 320px browser check below |
| 18 | Every href/src in a real reference-bearing variants.html resolves from the folder after decoding | ✓ VERIFIED | "reference links resolve on disk after decoding, spaces and parentheses included" passes |
| 19 | 296x251 renders exactly 296x251 on desktop; 1920x1080 shrinks to row width with aspect preserved | ✓ VERIFIED | Browser (1280x900): vectra-texture 296x251 natural → 296x251 rendered; wipeout 1920x1080 → 1100x620 in a 1132px row (ratio 1.7778 vs 1.7753) |
| 20 | At 320px: no horizontal scroll and metadata stacks below the media | ✓ VERIFIED | Browser (320x700): scrollWidth 305 = clientWidth 305; .ref-meta flex-basis 100%; meta top 487 below image bottom 471 |
| 21 | The three READMEs carry house-format CMP-01..N rows, no gaps, no cross-theme ids | ✓ VERIFIED | components index: harry 11, metro 16, shoes 14 readme entries; validate --strict reports no COMPONENT finding |
| 22 | Every backfilled status falls out of the indexer - all readme-only; no mockup edited | ✓ VERIFIED | counts readmeOnly +41; `git diff --quiet` on the three index.html files exits 0 |
| 23 | Totals move by exactly the authored rows; matched/htmlOnly/ambiguous unchanged; cmpLessThemes = ['abstract_brutalist_ui'] | ✓ VERIFIED | 203→244, 193→234, 182→223; matched 11, htmlOnly 10, ambiguous 0; cmpLessThemes pinned |
| 24 | No CMP row unparseable and no token repeats within a theme | ✓ VERIFIED | `validate --strict` 0 errors |
| 25 | Artifacts regenerated, baseline re-pinned with v2.0 provenance, and the full gate green | ✓ VERIFIED | see gate table below |
| 26 | catalogue.json only delta is counts.componentCount, no references key | ✓ VERIFIED | `git diff -U0` single line; catalogue test asserts no references key |
| 27 | ROADMAP SC1: before/after comparison surface reachable without opening the folder, no mockup HTML edited | ✓ VERIFIED | the section is on every reference-bearing variants.html, linked from every root card; three mockups unchanged |
| 28 | ROADMAP SC2: at or below native resolution, lazy, attribution/link, no placeholder | ✓ VERIFIED | truths 1-8 and 19-20 above |
| 29 | ROADMAP SC3: CMP entries from actual markup with honest statuses, no invented ids, no ambiguous joins | ✓ VERIFIED | truths 21-24 above |
| 30 | ROADMAP SC4: catalogue.json/components.json deltas deliberate and reviewed; validate --strict and generate --check green | ✓ VERIFIED | 21-03-SUMMARY records the deltas; both gates exit 0 |

**Score:** 30/30 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | ----------- | ------ | ------- |
| `scripts/lib/references.mjs` | metadata + rendering API | ✓ VERIFIED | exports IMAGE_EXTS, referenceKind, referenceTypeLabel, referenceUrl, imageSize, parseReferenceIndex, loadReferenceAssets, renderReferenceSection |
| `scripts/lib/references.test.mjs` | unit suite | ✓ VERIFIED | 15 tests pass |
| `scripts/lib/variants.mjs` | CSS block + data argument | ✓ VERIFIED | BASE_CSS + REFS_CSS compose VARIANTS_CSS; 4th argument wired |
| `scripts/lib/variants.test.mjs` | page-level locks | ✓ VERIFIED | 25 tests pass |
| `scripts/lib/artifacts.mjs` | 5th data argument | ✓ VERIFIED | optional, defaults to {} |
| `scripts/catalog.mjs` | loads reference assets | ✓ VERIFIED | generate branch only |
| `harry_potter_moodboard_ui/README.md` | CMP-01..11 | ✓ VERIFIED | table parses 11 entries, 0 failures |
| `metro_ui/README.md` | CMP-01..16 | ✓ VERIFIED | 16 entries, 0 failures |
| `shoes_ui/README.md` | CMP-01..14 | ✓ VERIFIED | 14 entries, 0 failures |
| `scripts/lib/components.test.mjs` | successor pin | ✓ VERIFIED | 244/234/223 + cmpLessThemes |
| `scripts/lib/byte-baseline.test.mjs` | v2.0 provenance, reference-aware | ✓ VERIFIED | fixture renamed, context passes referenceAssets everywhere |
| `scripts/lib/fixtures/artifact-baseline.json` | refreshed pin | ✓ VERIFIED | 24 hashes + index exception |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | --- | --- | ------ | ------- |
| references.mjs | mockups.json | loadReferenceAssets iterates references[] | ✓ WIRED | called by catalog.mjs generate |
| references.mjs | references/INDEX.md | parseReferenceIndex exact-path lookup | ✓ WIRED | three real notes pinned by test |
| references.mjs | html.mjs | esc() on every interpolated value | ✓ WIRED | hostile-basename test |
| variants.mjs | references.mjs | renderReferenceSection(resolved, referenceAssets) | ✓ WIRED | section present in 10 pages |
| artifacts.mjs | variants.mjs | render closure passes the 4th argument | ✓ WIRED | variants tests with real assets |
| catalog.mjs | references.mjs | loadReferenceAssets(root, manifest) | ✓ WIRED | generate --check green |
| READMEs | components.mjs | parseReadmeComponents reads the tables | ✓ WIRED | +41 readme records |
| components.test.mjs | components.mjs | buildComponentIndex real-corpus counts | ✓ WIRED | pin matches measured |
| byte-baseline.test.mjs | artifacts.mjs | expectedArtifacts 5th argument | ✓ WIRED | determinism test with shuffled keys |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| references suite | `node --test scripts/lib/references.test.mjs` | 15 tests, 15 pass | ✓ PASS |
| variants suite | `node --test scripts/lib/variants.test.mjs` | 25 tests, 25 pass | ✓ PASS |
| components suite | `node --test scripts/lib/components.test.mjs` | 30 tests, 30 pass | ✓ PASS |
| byte baseline suite | `node --test scripts/lib/byte-baseline.test.mjs` | 5 tests, 4 pass, 1 skipped (record block) | ✓ PASS |
| full suite | `node --test scripts/lib` | 445 tests, 443 pass, 0 fail, 2 skipped | ✓ PASS |
| validation | `node scripts/catalog.mjs validate --strict` | 0 errors, 0 warnings | ✓ PASS |
| artifact drift | `node scripts/catalog.mjs generate --check` | 26 artifacts up to date | ✓ PASS |
| catalogue delta | `git diff -U0 -- catalogue.json` | one line: componentCount 203 → 244 | ✓ PASS |
| desktop sizing | Playwright at 1280x900 on shoes/wipeout variants | 296x251 native; 1920x1080 → 1100x620 | ✓ PASS |
| 320px layout | Playwright at 320x700 on gundam variants | no horizontal scroll; metadata stacked | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ---------- | ----------- | ------ | -------- |
| CATL-13 | 21-01, 21-02 | Before/after comparison between a reference image and the resulting mockup | ✓ SATISFIED | reference section on every reference-bearing variants page, pinned by 40 tests |
| CATL-18 | 21-03 | CMP backfill for harry_potter_moodboard_ui, metro_ui, shoes_ui | ✓ SATISFIED | 41 rows, all readme-only, index 203 → 244 |

### Anti-Patterns Found

None - no TODO/FIXME/XXX markers in the phase's changed source, no stub renderers, no placeholder outputs.

### Human Verification Required

None - both UI-SPEC backstops were exercised in a real browser during verification.

### Gaps Summary

No gaps. One warning from code review (unvalidated injected dimensions) was fixed in `8ab23f2`; three Info notes are recorded as accepted in `21-REVIEW-DISPOSITION.md`.

### Notes

- The shared checkout was actively written by other sessions: a reader-TOC commit and an in-flight reader-search edit landed mid-phase. The byte baseline therefore pins the tree as measured at record time; if the owning session reverts its reader change, the pin must be re-taken.
- The `index.html` exception baseline was recorded from a working tree that already carried another session's regenerated prompt-helper paragraph; the hero-hunk logic itself is unchanged.

---

_Verified: 2026-12-08T03:40:00Z_
_Verifier: SubQ Savant (gsd-verifier workflow, run inline)_
