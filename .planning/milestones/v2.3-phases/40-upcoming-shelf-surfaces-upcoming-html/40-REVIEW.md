---
phase: 40-upcoming-shelf-surfaces-upcoming-html
reviewed: 2026-12-10T00:00:00Z
depth: standard
files_reviewed: 25
files_reviewed_list:
  - llms.txt
  - planned-themes.json
  - scripts/catalog.mjs
  - scripts/lib/artifacts.mjs
  - scripts/lib/html.mjs
  - scripts/lib/planned.mjs
  - scripts/lib/render.mjs
  - scripts/lib/themes.mjs
  - scripts/lib/upcoming.mjs
  - scripts/lib/artifacts.test.mjs
  - scripts/lib/authoring.test.mjs
  - scripts/lib/byte-baseline.test.mjs
  - scripts/lib/catalogue.test.mjs
  - scripts/lib/components.test.mjs
  - scripts/lib/manifest.test.mjs
  - scripts/lib/markdown-corpus.test.mjs
  - scripts/lib/page-effects.test.mjs
  - scripts/lib/planned.test.mjs
  - scripts/lib/reader.test.mjs
  - scripts/lib/render.test.mjs
  - scripts/lib/theme-preview.test.mjs
  - scripts/lib/themes.test.mjs
  - scripts/lib/upcoming.test.mjs
  - scripts/lib/validate.test.mjs
  - scripts/lib/variants.test.mjs
findings:
  critical: 0
  warning: 3
  info: 8
  total: 11
status: findings
---

# Phase 40: Code Review Report

**Reviewed:** 2026-12-10
**Depth:** standard
**Files Reviewed:** 25
**Status:** findings

## Summary

The shelf renderer, the root shelf section, the registered `upcoming.html` artifact and the `llms.txt` pointer are structurally sound: all data values are escaped, both surfaces are server-rendered from one renderer and one stylesheet, ids are unique, the shelf markup borrows no grid/viewer hooks, and output is deterministic. I re-ran the gates (`validate --strict` 0/0, `generate --check` 27/27 up to date, full suite 682 tests / 679 pass / 1 expected byte-baseline failure / 2 skipped) and they match the summaries.

No critical or security findings. Three warnings: one latent logic bug in the meter/strip "live" count (a draft theme is counted twice, once as live and once as a Building shelf card), one count-pin conversion that encodes a different definition than the production count and will fail spuriously on a draft, and one count-pin conversion that became a tautology on the implementation. The remaining items are test-quality and consistency notes.

## Warnings

### WR-01: A draft theme is counted twice - once as "live" (meter/strip) and once as a shelf item

**File:** `scripts/lib/upcoming.mjs:122-126`
**Issue:** `shelfModel` computes `live` from `liveThemeMockups()`, whose predicate is `status !== 'seed' && pages.length > 0` (`scripts/lib/themes.mjs:1087-1091`). `plannedEntries()` places manifest `draft` entries on the shelf as `Building` (`scripts/lib/planned.mjs:285-296`). A draft therefore lands in **both** `liveThemes` and `items`: `total = live + shelf` inflates by one per draft, `percent` is wrong, and the "Latest in the catalogue" strip can list a theme whose own card says `Building`. `STATUSES` includes `draft` (`manifest.mjs:21`), `catalogue.json` counts only `status: "live"`, and the 40-UI-SPEC defines `live = manifest.mockups.filter(e => e.status === 'live').length` - so the shelf disagrees with the rest of the site. Demonstrated with a one-draft manifest: `live=1, shelf=1, total=2` for a single theme. No draft exists in the real manifest today, so current output is correct; the unit test at `upcoming.test.mjs:78-98` misses it because its draft fixture has `pages: []`.
**Fix:**
```js
// live must mean live, not "catalogue-visible": a draft is a Building shelf item,
// never a live theme (manifest validation guarantees live entries have pages).
const liveThemes = manifest.mockups.filter((entry) => entry.status === 'live');
```
and add a draft-with-pages case to the meter test asserting `total` counts it once.

### WR-02: Converted count pins use different definitions than the production counts and will fail on a draft

**File:** `scripts/lib/catalogue.test.mjs:86-92`
**Issue:** Production `counts.live` is `status === 'live'` and `counts.pages` sums pages over **every** mockup (`scripts/lib/catalogue.mjs:81-84`). The new derivation uses `status !== 'seed' && pages.length > 0` for `live` and sums pages only over those entries. The expressions only coincide while no draft exists - and the same test file's synthetic draft case (lines 95-113) asserts `live: 1, pages: 3` for one live + one draft, i.e. drafts are not live but their pages are counted. Verified with a two-entry draft manifest: production `live: 1`, derivation `live: 2`. The comment "only a real divergence can fail here" is therefore false; a legitimate `draft` entry fails it.
**Fix:**
```js
assert.deepEqual(out.counts, {
  entries: realManifest.mockups.length,
  live: realManifest.mockups.filter((e) => e.status === 'live').length,
  seeds: realManifest.mockups.filter((e) => e.status === 'seed').length,
  pages: realManifest.mockups.reduce((n, e) => n + e.pages.length, 0),
  componentCount: realComponentCount,
});
```

### WR-03: `components.test.mjs` themes pin is a tautology on the implementation

**File:** `scripts/lib/components.test.mjs:453`
**Issue:** `themes: manifest.mockups.length` is literally the expression `buildComponentIndex` uses (`scripts/lib/components.mjs:210`), and the test passes the same `manifest` object, so the assertion cannot fail for any input. This is exactly the "never a tautology on the function under test" rule 40-03 established. If the implementation had been wrong (e.g. counted only live themes), the test would have encoded the same bug.
**Fix:** Pin the milestone fact with a reason, or derive from an independent source:
```js
assert.deepEqual(index.counts, {
  themes: 22, // KEEP: one milestone fact - 21 live + 1 seed folder
  ...
});
```

## Info

### IN-01: `themes.test.mjs` count pin derives from the fixture it is checking

**File:** `scripts/lib/themes.test.mjs:580`
**Issue:** `completeThemeFile` builds its `themes` map from the same live predicate that `liveThemeFolders` returns (`themes.test.mjs:567-575`), so `Object.keys(file.themes).length === liveThemeFolders(realManifest).length` is true by construction. Only the `validateThemeFile` assertion on line 579 still does real work.
**Fix:** Keep a KEEP literal for the milestone count, or compare against the committed `themes.json` key count read independently.

### IN-02: `page-effects.test.mjs` artifact-count pin is now a tautology (or an accidental uniqueness check)

**File:** `scripts/lib/page-effects.test.mjs:380`
**Issue:** `rendered` is a Map built from `artifactsFor(ctx, ctx.themeFile)`, so `rendered.size === artifactsFor(ctx, ctx.themeFile).length` compares the array to a Map of itself; it can only fail on duplicate artifact paths. The original `26` was a real completeness pin.
**Fix:** If duplicate paths are the concern, assert it directly (`assert.equal(new Set(paths).size, paths.length)`); otherwise derive from `ROOT_GENERATED_NAMES.size + liveThemeFolders(manifest).length`.

### IN-03: `reader.test.mjs`'s rewritten artifact discovery no longer checks completeness

**File:** `scripts/lib/reader.test.mjs:850-861`
**Issue:** Root pages are discovered by scanning for `GENERATED_MARK`, then the test asserts only `files.length > 0`. A page that dropped the mark (or an artifact missing on disk) silently shrinks the checked set; the previous pin asserted exactly 24 pages.
**Fix:** Derive the expected root set from `ROOT_GENERATED_NAMES` filtered to files on disk and `deepEqual` it with `files`, keeping the variants discovery as is.

### IN-04: Copy deviations from the UI-SPEC

**File:** `scripts/lib/upcoming.mjs:217, 290` (also `:187-189`)
**Issue:** The UI-SPEC pins the root empty heading as "Every planned theme is live**.**" (with the period) and the footer link as "← Back to the catalogue"; the rendered output has no period and says "Back to catalogue". Additionally the detailed empty state renders `<div class="shelf-head"></div>`, an empty bordered element, when the count summary is empty.
**Fix:** Align the strings with the contract (or amend the UI-SPEC), and emit the head only when `count` is non-empty.

### IN-05: `SHELF_STATUSES` is dead in production - the status vocabulary is duplicated as literals

**File:** `scripts/lib/planned.mjs:44` (consumers: `scripts/lib/upcoming.mjs:129-131, 151, 251`)
**Issue:** The constant is exported and tested but never consumed. `upcoming.mjs` re-encodes `'Planned'`/`'Seeded'`/`'Building'` in the count buckets, the badge class and the `hasSeeded` reader decision, so renaming a status in the constant would change nothing and the surfaces would drift.
**Fix:** Derive the count buckets from `SHELF_STATUSES` (e.g. build a lowercase-keyed map) and use the constant for the seeded check, or delete the export and let the literals be the vocabulary.

### IN-06: `ROOT_GENERATED_NAMES` is exported mutable shared state

**File:** `scripts/lib/artifacts.mjs:31-38`
**Issue:** `export const ROOT_GENERATED_NAMES = new Set([...])` - any importer can `.add()`/`.delete()` and change artifact scanning, orphan detection and every test that spreads it into expected path lists. `Object.freeze` cannot protect a Set.
**Fix:** Keep a module-private Set for lookups and export a frozen array (`Object.freeze([...])`) for consumers, or export a function returning a copy.

### IN-07: Byte-baseline fixture metadata will stay wrong at the Phase 46 re-record

**File:** `scripts/lib/byte-baseline.test.mjs:94, 129`
**Issue:** The recorder hardcodes `newArtifacts: ['theme-preview.html']` while deliberately excluding `upcoming.html` from hashes (line 77), and the successor test pins that literal with `deepEqual`. Running the recorder in Phase 46 will not record `upcoming.html` as a new artifact, and the pin keeps the omission silent.
**Fix:** At the Phase 46 re-record, add `'upcoming.html'` to `newArtifacts` and update the pin in the same commit.

### IN-08: Stale count language and remaining shelf-length pins

**File:** `scripts/lib/artifacts.test.mjs:347`; `scripts/lib/theme-preview.test.mjs:751`; `scripts/lib/planned.test.mjs:479-493`
**Issue:** Two test names still state hardcoded counts ("all 24 pages" - there are 25; "21 options, 21 theme blocks" - now derived), and `planned.test.mjs` pins the 17-item shelf length plus seed-last ordering, which goes red on the next theme promotion - the exact class of count pin the 40-03 sweep was meant to convert. The promotion path is designed, not hypothetical.
**Fix:** Rename the tests to the derived phrasing; in `planned.test.mjs` derive the expected length from the planned file + seed count (or mark it a deliberate KEEP with a comment).

---

_Reviewed: 2026-12-10_
_Reviewer: OpenCode (gsd-code-reviewer)_
_Depth: standard_
