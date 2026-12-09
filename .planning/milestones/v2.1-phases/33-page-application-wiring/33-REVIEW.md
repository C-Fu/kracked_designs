---
phase: 33-page-application-wiring
status: issues_found
depth: standard
scope:
  - scripts/lib/themes.mjs
  - scripts/lib/variants.mjs
  - scripts/lib/render.mjs
  - scripts/lib/components.mjs
  - scripts/lib/artifacts.mjs
  - scripts/lib/themes.test.mjs
  - scripts/lib/page-effects.test.mjs
findings:
  critical: 0
  warning: 0
  info: 3
---

# Phase 33 Code Review

**Scope:** the 7 source/test files changed by Phase 33 (5 source modules, 2 test files), reviewed against the diff `79d567c..HEAD`.

**Verdict:** no Critical or Warning findings. Three INFO observations.

## Findings

### IN-01: `pageTheme` is resolved twice on variants pages
- **File:** `scripts/lib/variants.mjs` (`themeAttr`)
- **Detail:** `renderPageEffectCss(themeFile, resolved.folder)` resolves the page theme internally, then `pageTheme(themeFile, resolved.folder)` resolves it again for the attribute. Both calls are pure over the same inputs, so the values cannot disagree; a single shared resolution would still be tighter.
- **Disposition:** open (accepted; the duplication is two cheap lookups and keeps the helper's public contract the only resolution rule).

### IN-02: the global gate validates every theme on every page render
- **File:** `scripts/lib/themes.mjs` (`renderPageEffectCss`)
- **Detail:** deciding "does any theme have effects?" calls `isNeutralEffects` for all themes per page (21 × 26 renders per generate). That is intentional - it validates unrelated themes too, exactly like `renderThemeCss` - but it means one malformed theme fails every page render, not only its own.
- **Disposition:** open (accepted; consistent with the preview's completeness rule, and measured fast - the full suite runs in ~10 s).

### IN-03: unknown page key silently falls back to the default theme
- **File:** `scripts/lib/themes.mjs` (`pageTheme`)
- **Detail:** a provided key the theme file does not own resolves to `defaultTheme`, so a typo'd folder renders the default block instead of failing. This is the locked D-01 rule ("own key else default"), and the block/attribute still agree.
- **Disposition:** open (accepted; spec'd behaviour, covered by the fallback test).

## Security notes (STRIDE cross-check)

- T-33-01: the selector interpolates only a `hasOwnProperty`-checked key that is then `THEME_KEY_RE`-validated; `data-theme` is additionally `esc()`d. No injection path found.
- T-33-02: the reader reset is a static engine-owned literal, pinned exactly once and last.
- T-33-03/T-33-07: the containing-block ban is asserted over the slice and over every ancestor selector of the fixed UI by test.
- T-33-06: the byte gate (generate --check 26/26, byte-baseline green, git status) ran; the baseline fixture is untouched (`git diff --exit-code -- scripts/lib/fixtures/artifact-baseline.json` is clean).
- T-33-SC: zero dependencies added.
