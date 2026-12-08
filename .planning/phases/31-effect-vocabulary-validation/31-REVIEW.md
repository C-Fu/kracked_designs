---
phase: 31-effect-vocabulary-validation
reviewed: 2026-12-08T19:18:48Z
depth: standard
files_reviewed: 4
files_reviewed_list:
  - scripts/lib/themes.mjs
  - scripts/lib/themes.test.mjs
  - scripts/lib/validate.mjs
  - scripts/lib/validate.test.mjs
findings:
  critical: 0
  warning: 0
  info: 3
  total: 3
  necessity: 0
status: issues_found
---

# Phase 31: Code Review Report

**Reviewed:** 2026-12-08T19:18:48Z
**Depth:** standard
**Files Reviewed:** 4
**Status:** issues_found

## Summary

Reviewed the Phase 31 source changes: the effect-contract section in `themes.mjs` (one `EFFECT_SPEC` literal, deeply frozen derived tables, shape + value validation, hasOwnProperty resolution, neutrality and the reserved pause constants), the 16 new tests in `themes.test.mjs`, the fifth finding bucket in `validate.mjs` classified by `err.code === EFFECT_ERROR_CODE`, and the extended ordering plus never-throw tests in `validate.test.mjs`.

The security-critical paths hold: enum values are accepted only by exact membership in a frozen allowlist and every downstream name is derived from `EFFECT_SPEC`, never from the authored string; resolution never spreads authored keys, so `__proto__`/`constructor`/`prototype` can never reach a resolved shape; strengths are rejected - never rounded or clamped - for wrong type, non-finiteness, `-0`, out-of-range and >2-decimal values; and per-level exact-set checks with sorted unknown names make the first error independent of input key order. The bucket classification is structural (instanceof + code), and the ordering test asserts all five codes in one call with `last(THEME-04) < first(THEME-05)`. No existing test, pin or assertion was removed or weakened; the suite grew 515 -> 532 (530 pass, 2 host skips).

No Critical or Warning findings. Three Info observations, none requiring a change in this phase.

## Info

### IN-01: An authored unknown key reaches only the finding message, not any CSS

**File:** `scripts/lib/themes.mjs:530-586`
**Issue:** For an unknown family/field the dotted `path` embeds the authored key (`effects.<key>`), so the key text appears in the ThemeError message and in the THEME-05 finding message. This is safe today - the message is consumed by the CLI (text or JSON-escaped) and tests, never interpolated into a stylesheet or an HTML page - but it is the one authored string that survives into output.
**Fix:** None now. If a future consumer ever renders finding messages into HTML, escape at that surface rather than weakening the named path.

### IN-02: `resolveEffects` re-applies `round2` to strengths validation already canonicalised

**File:** `scripts/lib/themes.mjs:588-610`
**Issue:** `validateEffects` accepts a strength only when `raw === round2(raw)`, so the resolver's `round2(authored[field])` is the identity on every accepted value. The redundancy is harmless and keeps "one shared formatter" explicit at the resolution boundary.
**Fix:** None - removing it would couple resolution to the validator's precision rule instead of the formatter contract.

### IN-03: The pause selector is a reserved contract with no consumer yet

**File:** `scripts/lib/themes.mjs:465-469`
**Issue:** `REDUCE_EFFECTS_ATTRIBUTE` / `REDUCE_EFFECTS_SELECTOR` are exported and pinned but intentionally emit nothing this phase (D-05). A later phase must honour exactly `:root[data-reduce-effects="true"]`; a drifting selector would silently stop pausing effects.
**Fix:** None now. Phase 32/35 owns the CSS consumer; the pin here is what keeps the two sides honest.

---

_Reviewed: 2026-12-08T19:18:48Z_
_Reviewer: SubQ Savant (gsd-code-reviewer equivalent, inline - no Agent tool in this runtime)_
_Depth: standard_
