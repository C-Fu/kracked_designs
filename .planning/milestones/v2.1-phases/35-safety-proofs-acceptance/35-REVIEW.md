---
phase: 35-safety-proofs-acceptance
status: issues_found
depth: standard
scope:
  - scripts/lib/themes.mjs
  - scripts/lib/effects.safety.test.mjs
  - scripts/lib/theme-preview.mjs
  - scripts/lib/theme-preview.test.mjs
  - scripts/lib/page-effects.test.mjs
  - scripts/lib/byte-baseline.test.mjs
  - scripts/lib/fixtures/artifact-baseline.json
  - theme-preview.html
findings:
  critical: 0
  warning: 2
  info: 4
---

# Phase 35 Code Review

**Scope:** the hand-written sources and tests changed by Phase 35 (1 engine module, 1 new safety suite, the preview module and its battery, the page-effects pin, the recorder note and the baseline fixture, plus the one regenerated artifact), reviewed against the diff `e9cab85..HEAD`. `theme-preview.html` is generated output, reviewed separately as the byte event in `35-02-SUMMARY.md` / `35-03-SUMMARY.md`.

**Verdict:** no Critical findings. Two Warnings: one fixed during this review, one recorded as an approved-spec deviation. Four INFO observations.

## Findings

### W-01: the cap-max count used the minimum-ratio pair per theme (FIXED)
- **File:** `scripts/lib/effects.safety.test.mjs` (`D-01 recorded limit`)
- **Detail:** counting failures from each theme's minimum ratio can hide a failing higher-ratio pair behind a passing lower-ratio one (a 3.5:1 body-text pair fails 4.5 while a 3.2:1 border pair passes 3). That is exactly the min-vs-threshold inference error the plan's shipped-case claim had. Measured by worst margin the count is 20/21, not 17/21.
- **Disposition:** fixed - the test now tracks the worst margin per theme (`round2(ratio - minRatio)`) and logs `20/21 themes fail some pair; tightest 2.56:1 on first_order_ui/label-on-accent against 4.5:1 (margin -1.94)`. The global minimum ratio at cap stays 2.03:1 on `financial_audit_ui`/`focus-on-background`. The recorded numbers in `35-01-SUMMARY.md` and `35-03-SUMMARY.md` were corrected.

### W-02: the mobile scroll padding deviates from the approved UI-SPEC
- **File:** `scripts/lib/theme-preview.mjs` (`KIT_CSS`)
- **Detail:** the UI-SPEC locks `128px`; the UAT measured the 320px bar at 147px (the Theme label wraps above the select), so an anchored section landed 19px under the bar. Raised to `160px`.
- **Disposition:** recorded deviation - preview-only CSS, re-pinned, regenerated; the spec's stated intent (an anchor jump clears the bar) now holds. Documented in `35-03-SUMMARY.md`.

## INFO

### IN-01: `effectOverlaySources` resolves under the synthetic key `overlay`
- **File:** `scripts/lib/themes.mjs`
- **Detail:** an invalid effects object would name theme `"overlay"` in the error rather than the caller's real theme key. `checkCompositedContrast`'s findings still carry the real key.
- **Disposition:** open (accepted; the signature is the plan's contract and invalid data fails loudly before any output).

### IN-02: the D-01 recorded residual pins a failing pair
- **File:** `scripts/lib/effects.safety.test.mjs` (`D01_RECORDED_RESIDUAL`)
- **Detail:** `first_order_ui`/`label-on-accent` 4.43:1 vs 4.5:1 is pinned exactly so it is an alarm in both directions. It is still a real shipped failure awaiting a human decision (accept, change the model, or change the theme data - the last two need a re-record).
- **Disposition:** open (recorded limit; no cap, threshold, theme or pair may change under this phase's prohibitions).

### IN-03: `worstCaseContrast` recomputes the overlay sources per pair
- **File:** `scripts/lib/themes.mjs`
- **Detail:** eight calls per theme in the proof loop re-derive the four sources each time; trivial cost and it keeps the helper pure over `(tokens, pair)`.
- **Disposition:** open (accepted).

### IN-04: `compositeOver` does not validate the overlay's channels
- **File:** `scripts/lib/themes.mjs`
- **Detail:** a malformed `{ r, g, b }` would serialise an invalid hex that `contrastRatio` then rejects with a named error - it fails loudly downstream, it can never silently pass.
- **Disposition:** open (accepted; the only producers are the engine's own sources).

## Security notes (STRIDE cross-check)

- T-35-01: caps and math are imported from the engine; the sensitivity drill proves the validator can fail; no cap or threshold was edited.
- T-35-02: measured ratios, the cap-max limit and the flash counts are recorded in the SUMMARYs; the residual is recorded rather than claimed away.
- T-35-03: four pure functions, no disk, no DOM, no new import in `themes.mjs`.
- T-35-04: one change listener, one `setAttribute` and one `removeAttribute` site, pinned by string tests.
- T-35-05: the control is baked hidden, a read-only wiring check precedes the single reveal, `[hidden]` display is never overridden, and it fails closed.
- T-35-06: UAT rows 2-4 observed the computed play-state and overlay opacity; the artifact delta carries measured SHA-256.
- T-35-07: only `theme-preview.html` regenerated; `generate --check` 26/26; the byte baseline is green with no re-record; the envelopes are byte-identical.
- T-35-08: the fixture is recorder-written; the scratch checker is 9/9; the reviewed diff is `sourceCommit`-only.
- T-35-09: every UAT row carries an observed value; the JS-off row ran in a genuinely disabled context; a checker rejects a row without evidence.
- T-35-10: the gate runs on the final tree; a PASS row carries an evidence pointer.
- T-35-SC: zero dependencies added.
