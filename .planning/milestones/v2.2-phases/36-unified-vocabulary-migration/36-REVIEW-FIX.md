---
phase: 36-unified-vocabulary-migration
fixed_at: 2026-12-09T18:03:53Z
review_path: .planning/phases/36-unified-vocabulary-migration/36-REVIEW.md
iteration: 1
findings_in_scope: 5
fixed: 4
skipped: 1
status: partial
---

# Phase 36: Code Review Fix Report

**Fixed at:** 2026-12-09T18:03:53Z
**Source review:** .planning/phases/36-unified-vocabulary-migration/36-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 5
- Fixed: 4
- Skipped: 1

## Fixed Issues

### WR-01: `renderPageThemeCss` emits token values without validation

**Files modified:** `scripts/lib/themes.mjs`, `scripts/lib/themes.test.mjs`
**Commit:** a84d728
**Applied fix:** `renderPageThemeCss` now resolves the entry once, calls `validateTheme(resolvedKey, tokens)` before `renderDeclarations` (mirroring `renderThemeCss`), and emits from the validated tokens. A malformed `themes.json` entry now fails with the named `ThemeError` (e.g. `theme-token-set` naming the theme and missing token) instead of `TypeError: … reading 'trim'`. Added the unit test `page theme css: a malformed theme entry fails by name before emitting`, covering both the keyless and keyed page paths.

### IN-01: Reader search-stepper hover was a no-op

**Files modified:** `scripts/lib/reader.mjs` plus the 23 regenerated HTML artifacts
**Commit:** 43edadb
**Applied fix:** `.reader-search-step:hover:not(:disabled)` now sets `border-color:var(--kd-text-muted)` (the successor of the pre-migration `--dim`) instead of repeating `--kd-border`, restoring hover feedback. Artifacts regenerated; `catalogue.json`/`components.json` unchanged.

### IN-03: Neutral status badges used `--kd-text-muted`

**Files modified:** `scripts/lib/components.mjs`, `scripts/lib/variants.mjs` plus the 22 regenerated HTML artifacts
**Commit:** d5c5778
**Applied fix:** `.badge`, `.badge-readme-only`, `.badge-html-only` (components) and `.badge` (variants) now use `color:var(--kd-text)` per UI-SPEC §3's neutral outlined treatment. Minimal change (label colour only; no fill added since the badges already sit on `--kd-surface` rows). Artifacts regenerated; `catalogue.json`/`components.json` unchanged.

### IN-04: Vocabulary pin's `--c`/`--cell-color` allowance was dead

**Files modified:** `scripts/lib/page-effects.test.mjs`
**Commit:** ea90362
**Applied fix:** `styleContent()` now also collects inline `style="…"` attribute values, so the pin actually exercises the two documented data aliases (declared only inline by `variants.mjs:131`, `markdown.mjs:73,1091`) and would catch a legacy custom property declared inline. The helper's other consumers are unaffected (inline values are appended after all `<style>` blocks and contain no `--kdfx-*` references).

## Skipped Issues

### IN-02: Hard-coded purple in `MARKDOWN_CSS`

**File:** `scripts/lib/markdown.mjs:129`
**Reason:** Pre-existing rule outside the migrated modules. The suggested remap to `var(--kd-accent)` / `color-mix` would change shipped visuals across all 21 themes (theme-preview renders every theme), which this phase's hard rule forbids; adding a fifth documented literal exception would change plan intent. Left deliberately for a follow-up. (`ui-monospace,monospace` at lines 130-134 is a generic family stack, not a colour literal.)
**Original issue:** `.md-prompt{border-left:3px solid #7c6df2;…}` ships a theme-independent colour on every page that includes the reader stylesheet, and the phase's claim that every remaining literal is a documented exception does not hold for the artifact as a whole.

---

_Fixed: 2026-12-09T18:03:53Z_
_Fixer: OpenCode (gsd-code-fixer)_
_Iteration: 1_
