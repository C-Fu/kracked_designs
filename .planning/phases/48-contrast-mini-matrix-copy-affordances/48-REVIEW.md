---
phase: 48-contrast-mini-matrix-copy-affordances
reviewed: 2026-12-13T01:35:04Z
depth: standard
files_reviewed: 3
files_reviewed_list:
  - scripts/lib/atlas.mjs
  - scripts/lib/atlas.test.mjs
  - scripts/lib/artifacts.test.mjs
findings:
  critical: 0
  warning: 3
  info: 2
  total: 5
status: issues_found
---

# Phase 48: Code Review Report

**Reviewed:** 2026-12-13T01:35:04Z
**Depth:** standard
**Files Reviewed:** 3
**Status:** issues_found

## Summary

Phase 48 adds the engine-derived contrast mini-matrix, the two hidden per-card payloads (CSS block and W3C DTCG JSON) and the guarded copy script to `scripts/lib/atlas.mjs`, extends the atlas contract suite from 13 to 21 tests, and moves the atlas `<script>` count pin in `artifacts.test.mjs` from 0 to 1.

No Critical (BLOCKER) issues were found. Escaping is complete: every manifest/theme-derived interpolation into the rendered HTML goes through `esc()` (card id/title/density, chip values, palette hexes, matrix attributes, payloads, button labels), and the script body interpolates no data at all. The payload round-trip is sound (`esc()` in, HTML parsing out, `textContent` copied verbatim), the DTCG tree and CSS block are single serialisation points with fixed insertion order, and the matrix uses the engine's own `MATRIX`/`contrastRatio`/`round2` so the page cannot drift from the contrast gate.

Gates run locally: `validate --strict` passes (38 entries / 42 pages), `generate --check` passes (45 artifacts up to date), and `node --test "scripts/lib/**/*.test.mjs"` is 703 pass / 1 fail - the only failure is the byte-baseline successor pin (45 !== 44), which is the deliberately expected red until Phase 50 and is not reported as a finding.

The findings below are WARNING-level robustness/a11y defects in the copy interaction (both inherited from the 48-UI-SPEC reference script, so fixing them needs a spec amendment), one silent-failure path in `renderAtlasPage`, and two INFO-level contract/test-quality notes.

## Warnings

### WR-01: Fallback copy steals keyboard focus and never restores it

**File:** `scripts/lib/atlas.mjs:266-278` (`fallbackCopy`, called from `copyText` at 279-288)
**Severity:** WARNING
**Issue:** `fallbackCopy` appends a `<textarea>`, calls `area.select()` (which focuses the textarea in every major browser) and then removes it with `document.body.removeChild(area)`. Removing the focused element blurs it - `document.activeElement` falls back to `<body>` - so after a copy in the fallback path (insecure context, or `navigator.clipboard.writeText` rejected) a keyboard user loses their tab position, and the `Copied` / `Copy failed, try again` acknowledgement is not on a focused element at all. The copy is the only feedback for this control, so the state change is effectively unannounced. Mouse users see the text change; keyboard/screen-reader users do not get the same signal.
**Fix:** Remember the active element and restore focus after the temporary textarea is removed (this deviates from the 48-UI-SPEC reference script, so the spec needs the same amendment):
```js
function fallbackCopy(text) {
  var area = document.createElement("textarea");
  var ok = false;
  var active = document.activeElement;
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
  document.body.removeChild(area);
  if (active && active.focus) active.focus();
  return ok;
}
```

### WR-02: Overlapping copy clicks can leave two restore timers pending

**File:** `scripts/lib/atlas.mjs:298-310`
**Severity:** WARNING
**Issue:** `timer` is cleared at click time (`clearTimeout(timer)` before the asynchronous copy starts) but it is assigned inside the asynchronous callback. With the clipboard API both clicks' callbacks can be in flight: click 1 resolves and sets `timer1`, click 2 (already started, so its `clearTimeout` ran while `timer` was still `null`) resolves and sets `timer2` without cancelling `timer1`. `timer1` then fires ~1400 ms after the first resolution and resets the button to its idle text while the second `Copied` acknowledgement should still be showing. The 48-UI-SPEC rule is "one `setTimeout` handle per button, cleared before re-set"; the clear-before-set invariant does not actually hold across overlapping copies.
**Fix:** Guard the callback against stale resolutions (a generation counter), or at minimum clear before assigning:
```js
var generation = 0;
button.addEventListener("click", function () {
  clearTimeout(timer);
  var mine = ++generation;
  copyText(payload.textContent, function (ok) {
    if (mine !== generation) return;
    button.textContent = ok ? "Copied" : "Copy failed, try again";
    ...
```

### WR-03: `renderAtlasPage` silently renders an unstyled page when `defaultTheme` is not a live theme

**File:** `scripts/lib/atlas.mjs:330-338`
**Severity:** WARNING
**Issue:** `renderPageThemeCss(themeFile)` returns `''` (by design) when `themeFile.defaultTheme` has no entry in `themeFile.themes`, and `renderAtlasPage` does not notice: it emits the atlas with no `--kd-*` block at all, so every page-chrome rule that depends on `--kd-*` (all of `PAGE_CSS`/`ATLAS_CSS`) resolves to nothing. I confirmed this by rendering with `defaultTheme: 'ghost_ui'` while the live theme exists: the `<style>` block starts directly with `*{box-sizing:border-box}` and contains no `:root` theme block, yet the page renders (the only `:root`/`--kd-background` strings left are inside the copy payloads). `renderThemeCss` (themes.mjs) already fails loud with `theme-default` for exactly this input, and `generate` does not run the coverage validation that `validate --strict` does, so a typo in `defaultTheme` produces a broken committed artifact instead of a named error.
**Fix:** Fail by name before emitting, e.g. after `themeEntries(manifest, themeFile)`:
```js
if (!themeFile || !themeFile.themes || !Object.prototype.hasOwnProperty.call(themeFile.themes, themeFile.defaultTheme)) {
  throw new ThemeError('theme-default', `themes.json: defaultTheme "${themeFile && themeFile.defaultTheme}" is not a theme entry`, { theme: themeFile && themeFile.defaultTheme });
}
```
(or call `validateThemeFile(themeFile, manifest)` here - the shared engine fix).

## Info

### IN-01: `.atlas-copy` uses `min-block-size` where the UI-SPEC declares `min-height`

**File:** `scripts/lib/atlas.mjs:78`
**Severity:** INFO
**Issue:** The 48-UI-SPEC reference stylesheet declares `.atlas-copy{...min-height:44px...}` and states the executor "may not change a value". The implementation uses `min-block-size:44px`. The 48-02 summary documents why (the `reader.test.mjs` D-01 pin at `scripts/lib/reader.test.mjs:839-846` asserts exactly one `min-height:44px` across `scripts/lib/*.mjs`), and in horizontal writing mode the computed target is identical - but the spec and the code now disagree, and logical properties have a narrower browser floor than `min-height` (a pre-2020 browser silently loses the 44px touch target instead of ignoring just a property it does not know).
**Fix:** Keep the code, amend `48-UI-SPEC.md` to declare `min-block-size:44px` (or relax the D-01 pin to count both forms) so the contract matches the shipped bytes.

### IN-02: Several new test loops can pass vacuously if the card markup changes

**File:** `scripts/lib/atlas.test.mjs:433-444` (also `:471-481`, `:483-507`)
**Severity:** INFO
**Issue:** `cardsOf(html)` keys off the exact `<li class="atlas-card" ` prefix. The `copy affordances` test and both payload tests iterate the result with `forEach` but never assert the card count, so if the opening tag ever changes (e.g. attribute reorder, extra class), those tests silently run zero iterations and stay green. The matrix tests happen to fail loudly because they index `cards[index]`, but these three do not.
**Fix:** Add one assertion per test before the loop:
```js
const cards = cardsOf(html);
assert.equal(cards.length, liveThemeFolders(realManifest).length, 'one card per live theme');
```

---

_Reviewed: 2026-12-13T01:35:04Z_
_Reviewer: OpenCode (gsd-code-reviewer)_
_Depth: standard_
