---
phase: 46-v2-3-acceptance
reviewed: 2026-12-11T02:02:47Z
depth: standard
files_reviewed: 7
files_reviewed_list:
  - README.md
  - scripts/lib/byte-baseline.test.mjs
  - scripts/lib/effects.safety.test.mjs
  - scripts/lib/fixtures/artifact-baseline.json
  - scripts/lib/render.mjs
  - scripts/lib/render.test.mjs
  - scripts/lib/theme-preview.test.mjs
findings:
  critical: 0
  warning: 3
  info: 2
  total: 5
status: issues_found
---

# Phase 46: Code Review Report

**Reviewed:** 2026-12-11T02:02:47Z
**Depth:** standard
**Files Reviewed:** 7
**Status:** issues_found

## Summary

The v2.3 acceptance artefacts were reviewed adversarially against the tree, not against the summaries.

**Independently re-verified (all pass):**

- **Fixture integrity:** all 42 recorded hashes were recomputed from disk with `node:crypto` sha256 over `readFile` - 42/42 match. The fixture's key order equals `expectedArtifacts` order exactly (4 root + 38 variants), `sourceCommit` is `ae6c516` (the parent of the record commit `b75e441`), `algorithm` is `sha256`, `newArtifacts` is `["theme-preview.html", "upcoming.html"]` and there is no `indexHtml` block.
- **Attribution:** every CHANGED/UNCHANGED/NEW row's prior hash equals the old fixture value (or `unrecorded`) and its current hash equals the new fixture and disk. Diffing the old fixture (24 artifacts + the exception block) against the new one shows exactly the 3 changed root artefacts, index.html added in full and 17 new variants - nothing unattributable. The index.html current hash in the table equals the recorded full hash.
- **Gates (re-run now):** `validate --strict` 0 errors/0 warnings (38 entries, 42 pages, 38 folders); `generate --check` 44/44 up to date; the full suite is 683 tests, 681 pass, 0 fail, 2 skips. The record is green in the tree as committed.
- **Prose counts:** the README Themes table has exactly 38 rows, one per live folder, no duplicates, and every density matches `mockups.json`; `planned-themes.json` has 0 rows and the manifest has 0 seeds.
- **Viewer fix:** the `location.replace` + dismiss-walk design was traced against the joint-session-history model. Iframe-added entries fire `popstate` inside the frame (same-document) or `load` in the frame (cross-document), while the viewer's own top-level entry fires `popstate` on the router - so the walk steps one entry per event and the `data-closing` branch prevents a re-open. The `route()` guard is placed before `open()`, and the `frame.src =` assignment is gone. I found no double-step path I could prove.
- **index.html static facts** (matching the UAT rows' static values): 38 `article.card`, the shelf heading "Every planned theme is live", `aria-valuenow="38"`, `id="upcoming"`, 38 noscript top-level entries, 38 variants anchors, exactly one iframe.

**Not re-verified:** the browser UAT matrix itself (no browser session was run for this review), and the "one run only" property of the record - only its result in the tree can be checked, and it is internally consistent.

**Key concerns:** the README provenance split is factually wrong against the manifest (WR-01, and it cannot be corrected now without moving index.html bytes and breaking the recorded baseline); the recorder writes the fixture before proving the tree matches the renderer (WR-02); and a pre-existing Back-button desync remains in the viewer's route (WR-03).

No security findings: the changed surface is prose, tests and a fixture; the client script keeps all dynamic values out of HTML strings (`textContent`/DOM properties), the embedded JSON still escapes `<`, and the new iframe navigation goes through a property write, not markup.

## Warnings

### WR-01: README provenance counts contradict mockups.json (22 verbatim / 16 reconstructed vs the real 5 / 33)

**File:** `README.md:227-230`
**Issue:** The sentence reads "Twenty-two prompts are quoted verbatim ... The other sixteen were reconstructed". `mockups.json` records 5 verbatim entries (`first_order_ui`, `gundam_ui`, `harry_potter_moodboard_ui`, `metro_ui`, `shoes_ui`) and 33 reconstructed ones, and `validate.mjs:358-377` enforces each theme README's marker against that flag (`validate --strict` passes, so 33 READMEs carry the reconstructed marker). The v2.3 plan carried the same wrong split, so this is not an executor slip - but all 17 promoted themes were authored with `--reconstructed`, so the update added 17 to the wrong bucket. Because the root README is baked into index.html, correcting this sentence now would move recorded bytes and require a second record (forbidden), so it needs to be carried to the milestone audit.
**Fix:**
```markdown
Five prompts are quoted verbatim, as the author wrote them. The other
thirty-three were reconstructed from each mockup's code and palette, and every
one of those READMEs carries an explicit warning saying so. If a prompt is not
marked reconstructed, it is the real thing.
```
(A prose test asserting the split against the manifest would have caught this; there is none today.)

### WR-02: the recorder pins on-disk bytes before proving they equal the renderer

**File:** `scripts/lib/byte-baseline.test.mjs:96-101`
**Issue:** The recorder hashes `readFile(join(root, path))` and immediately overwrites the fixture. If the working tree is stale relative to the renderers (e.g. an artifact was edited but not regenerated), the recorder writes the stale hashes first; only the later "42 recorded artifacts are byte-identical" test notices (`rendered !== committed`), after the fixture is already clobbered. Under the one-run-only record policy that mistake cannot simply be re-run - and if the recorder is run alone (`--test-name-pattern`), nothing notices at all. The recorder also never asserts the expected record set size before writing.
**Fix:**
```js
const { manifest, artifacts } = await context();
const baseline = artifacts.filter(
  (artifact) => artifact.path !== 'theme-preview.html' && artifact.path !== 'upcoming.html',
);
assert.equal(baseline.length, 42, 'the expected record set, checked before anything is written');
// ...build fixture...
for (const artifact of baseline) {
  const rendered = artifact.render(manifest);
  const committed = await readFile(join(root, artifact.path), 'utf8');
  assert.equal(rendered, committed, `${artifact.path}: regenerate before recording`);
  fixture.artifacts[artifact.path] = sha256(rendered);
}
```
Optionally write to a temp file and rename so a crash cannot truncate the fixture.

### WR-03: browser Back onto a foreign-hash entry leaves the viewer open (pre-existing, not introduced by 78e33fa)

**File:** `scripts/lib/render.mjs:601-604`
**Issue:** `route()` only reconciles the viewer for an empty hash, `#`, or a `data-closing` marker. If the user clicked a plain fragment link (`#grid`, `#upcoming` - the hero nav creates a real history entry) before opening a card, one Back moves the URL to `#grid` while the viewer stays open: the URL no longer represents the UI, and only a second Back (or Close) recovers. The dismiss path was hardened with the marker; the plain Back path was not. This predates the phase (the diff only adds the viewer branch), but it is in the exact history-handling code the phase touched.
**Fix:** close the viewer when a popstate lands on a non-viewer, non-readme target while it is open:
```js
} else if (
  !location.hash ||
  location.hash === "#" ||
  (readmeDialog && readmeDialog.hasAttribute("data-closing")) ||
  viewer.hasAttribute("data-closing") ||
  (viewer.hasAttribute("open") && target.kind === "none" && !coldRoute)
) {
```

## Info

### IN-01: stale count-bearing test titles survive the count-free sweep

**File:** `scripts/lib/render.test.mjs:212` and `scripts/lib/theme-preview.test.mjs:751`
**Issue:** `render.test.mjs:212` still says "23 manifest-ordered templates" while the test asserts `2 + liveThemeFolders(manifest)` = 40; `theme-preview.test.mjs:751` still says "21 options, 21 theme blocks" while its assertions derive from `themeEntries` = 38. The 46-01 sweep renamed three "all 21 themes" titles but missed these two. No assertion is wrong - only the titles mislead.
**Fix:** `real corpus: manifest-ordered templates with page-relative raw paths, after the viewer, before the first script (D-03, D-04)` and `real data: one option and one theme block per live theme, deterministic bytes`.

### IN-02: the byte-identical test can throw a TypeError instead of a clean assertion

**File:** `scripts/lib/byte-baseline.test.mjs:131`
**Issue:** `artifacts.find((artifact) => artifact.path === path).render(manifest)` dereferences the `find` result unguarded. It is only safe because the earlier successor test asserts the fixture paths are expected artifacts; run alone (`--test-name-pattern`), a stray fixture path would crash with `Cannot read properties of undefined` rather than name the path.
**Fix:**
```js
const artifact = artifacts.find((candidate) => candidate.path === path);
assert.ok(artifact, `${path} is an expected artifact`);
const rendered = artifact.render(manifest);
```

---

_Reviewed: 2026-12-11T02:02:47Z_
_Reviewer: OpenCode (gsd-code-reviewer)_
_Depth: standard_
