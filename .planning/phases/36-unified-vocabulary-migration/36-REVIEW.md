---
phase: 36-unified-vocabulary-migration
reviewed: 2026-12-09T09:53:34Z
depth: standard
files_reviewed: 11
files_reviewed_list:
  - scripts/lib/themes.mjs
  - scripts/lib/reader.mjs
  - scripts/lib/components.mjs
  - scripts/lib/variants.mjs
  - scripts/lib/render.mjs
  - scripts/lib/themes.test.mjs
  - scripts/lib/reader.test.mjs
  - scripts/lib/components.test.mjs
  - scripts/lib/variants.test.mjs
  - scripts/lib/render.test.mjs
  - scripts/lib/page-effects.test.mjs
findings:
  critical: 0
  warning: 1
  info: 4
  total: 5
status: findings
---

# Phase 36: Code Review Report

**Reviewed:** 2026-12-09T09:53:34Z
**Depth:** standard (per-file review plus cross-file tracing of every production consumer of the changed exports)
**Files Reviewed:** 11 changed files (5 source modules, 6 test files); `scripts/lib/artifacts.mjs` was inspected too (unchanged) for `themeFile` threading
**Status:** findings (no BLOCKERs)

## Summary

The migration is coherent and well-evidenced. I independently checked, rather than trusting the summaries:

- **Gates:** `node --test` over all 21 lib suites except the documented-red `byte-baseline.test.mjs` → 599 tests, 598 pass, 1 skip, 0 fail. `node scripts/catalog.mjs generate --check` → 26/26 up to date, exit 0. `node scripts/catalog.mjs validate --strict` → 0 errors, 0 warnings.
- **Vocabulary:** no legacy name (`var(--bg)` … `--sans:` declarations) survives in the 5 modules or in any of the 23 generated pages; the only `--kd-*` names referenced anywhere are the ten contract names; every `var(--kd-*)` and `var(--kdfx-*)` in every generated page is declared in that same page; no stylesheet has unbalanced braces.
- **Page policy:** all 21 `*_ui/variants.html` carry exactly one unique selector, `:root[data-theme="<folder>"]`, and it equals the `<html data-theme>` attribute (0 mismatches); `index.html` and `components.html` carry `:root` only; each page's 10 token values equal that page's theme entry in `themes.json` (0 mismatches, checked against all 21 themes).

No BLOCKER-level defect was provable. The one WARNING is an error-handling gap in the new engine entry point; the Info items are small consistency/coverage nits. The known/accepted items named in the dispatch (byte baseline red until Phase 38, per-theme `color-scheme` only on theme-preview, repo-wide gate as a command with per-module pins for 3 of 4 modules) were checked against the implementation and are not re-reported.

## Warnings

### WR-01: `renderPageThemeCss` emits token values without validation, so a malformed `themes.json` crashes `generate` with a raw `TypeError` instead of a `ThemeError`

**File:** `scripts/lib/themes.mjs:1304-1322` (emit at line 1320; compare `renderThemeCss` at `themes.mjs:1214`)
**Severity:** WARNING

**Issue:** `renderThemeCss` runs `validateTheme(entry.key, entry.tokens)` for every theme before emitting anything, so a bad token yields the project's named `ThemeError` with theme/token detail. `renderPageThemeCss` skips that step and passes the raw entry to `renderDeclarations`, which reaches `canonicalizeToken` → `value.trim()` (`themes.mjs:200`). `loadThemes` only shape-validates the envelope (`validateThemeShape`), and `generate` renders `index.html` first (`scripts/catalog.mjs:201-203`, artifact order in `artifacts.mjs:65-75`), before `theme-preview.html` would ever reach the validating `renderThemeCss`. Reproduced:

```
renderPageThemeCss({ defaultTheme: 'x_ui', themes: { x_ui: { background: '#000000' } } })
→ TypeError: Cannot read properties of undefined (reading 'trim')
```

A hand-edited `themes.json` missing one token therefore fails with an unactionable stack trace rather than `theme "x_ui" token "surface": expected …`. `renderPageEffectCss` shares the pattern, but the new function is the one now on every page's critical path.

**Fix:** validate before emitting, mirroring `renderThemeCss`:

```js
const tokens = themeFile.themes[resolvedKey];
validateTheme(resolvedKey, tokens);
const block = [`${selector} {`, renderDeclarations(tokens), '}'].join('\n');
```

## Info

### IN-01: Reader search-stepper hover is a no-op after the role mapping

**File:** `scripts/lib/reader.mjs:96-97`
**Issue:** The base rule sets `border:1px solid var(--kd-border)` and the hover rule now sets `border-color:var(--kd-border)` again. Pre-migration it went from `--line` to the stronger `--dim`, i.e. hover gave feedback; the `--dim` border → `--kd-border` mapping collapsed both sides to the same token, so the hover state is now indistinguishable. No test covers it.
**Fix:** Give the hover a distinct successor, e.g. `border-color:var(--kd-text-muted)` (muted text is the closest role to the old `--dim` emphasis) or `var(--kd-accent-alt)`.

### IN-02: The hard-coded purple in `MARKDOWN_CSS` is not one of the four documented literal exceptions

**File:** `scripts/lib/markdown.mjs:129` (shipped inside `READER_CSS`, `reader.mjs:54`)
**Issue:** `.md-prompt{border-left:3px solid #7c6df2;…;background:rgba(124,109,242,.08)}` still ships a theme-independent colour on every page that includes the reader stylesheet, and `MARKDOWN_CSS` also hard-codes `ui-monospace,monospace` (`markdown.mjs:130-134`). The phase's literal audit scoped to the four migrated modules, where it is accurate; the UI-SPEC/Plan claim that "every remaining literal is a documented exception" does not hold for the artifact as a whole because of this pre-existing rule. Not introduced by this phase, but it is the one remaining non-exception literal in the shipped CSS.
**Fix:** In a follow-up, map it to the engine vocabulary, e.g. `border-left:3px solid var(--kd-accent); background: color-mix(in srgb, var(--kd-accent) 8%, transparent)`, or add it to the documented exception list deliberately.

### IN-03: Status badges `readme-only` / `html-only` (and the variants density badge) use `--kd-text-muted` where the UI-SPEC specifies `--kd-text`

**File:** `scripts/lib/components.mjs:496-500`, `scripts/lib/variants.mjs:34`
**Issue:** UI-SPEC §3 and the 36-03 must-have say the neutral badge is `--kd-border` outline + `--kd-text` label + `--kd-surface` fill. `.badge-matched`/`.badge-ambiguous` follow it, but `.badge`, `.badge-readme-only`, `.badge-html-only` (and the variants `.badge`) use `--kd-text-muted` and no fill. Contrast is still gated (`muted-on-surface` passes MATRIX), so this is a spec-consistency nit, not a legibility bug.
**Fix:** Use `color:var(--kd-text)` for the status badges, or amend the UI-SPEC/ledger to record that gap badges are intentionally muted.

### IN-04: The new vocabulary pin never exercises its own `--c`/`--cell-color` allowance and misses inline declarations

**File:** `scripts/lib/page-effects.test.mjs:285-297` (helper `styleContent` at lines 96-98)
**Issue:** The assertion allows `--c` and `--cell-color`, but `styleContent()` only joins `<style>` blocks, while those aliases are declared exclusively in inline `style="…"` attributes (e.g. `variants.mjs:131`, `markdown.mjs:73,1091`). The allowance is therefore dead code, and a legacy custom property declared inline would not be caught by this pin (the repo-wide grep gate is the only thing covering that surface).
**Fix:** Scan inline style attributes as well, e.g. append `[...html.matchAll(/style="([^"]*)"/g)].map((m) => m[1]).join('\n')` to `styleContent(html)`, which also makes the two documented aliases actually tested.

---

_Reviewed: 2026-12-09T09:53:34Z_
_Reviewer: OpenCode (gsd-code-reviewer)_
_Depth: standard_
