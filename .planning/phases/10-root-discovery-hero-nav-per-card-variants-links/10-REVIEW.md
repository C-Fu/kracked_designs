# Phase 10 Plan 01 — Code Review

**Reviewed:** 2026-12-07 · **Depth:** standard (inline — this subagent runtime exposes no `Agent()` spawn, so the reviewer pass ran sequentially in-context per the execute-phase fallback rule) · **Scope:** `scripts/lib/render.mjs`, `scripts/lib/render.test.mjs`, `scripts/lib/variants.test.mjs`, `index.html` (generated) · **Base:** `c102b2a` (pre-execution HEAD) · **Reviewed at:** `352d26d`

## Verdict

**0 Critical · 0 open Warnings · 3 Info.** No fixes required; no additional commit needed. The change implements CATL-19 and CATL-20 exactly as planned: two appended hero anchors, unconditional per-card variants anchors with singular/plural count labels and theme-named aria-labels in the uniform `--accent-2` treatment, the `<noscript>` Variants twin, successor-invariant tests sliced per region, and a byte-confined regeneration of `index.html` alone.

## Findings

| # | Severity | Location | Finding | Disposition |
|---|----------|----------|---------|-------------|
| 1 | Info | `scripts/lib/render.test.mjs` hero-nav test (CATL-19) | The "no count in hero label" check runs `/\d/` against the label *constants* rather than text extracted from the rendered HTML. The rendered bytes are already pinned exactly by the preceding `indexOf` exact-substring assertions, so the digit check is belt-and-braces, not a hole. | No fix — exact-substring pins carry the guarantee; a rendered-label extraction would add parsing for no additional coverage. |
| 2 | Info | `scripts/lib/variants.test.mjs` real-manifest test, line 385 | The noscript visible-text pin `countOf(noscript, '>Variants</a>') === 21` would also match a page label literally named `Variants`. No such label exists in the manifest and `validate --strict` gates labels, so the risk is theoretical. | No fix — the adjacent per-slice href set-equality (line 384) is the load-bearing invariant; the text pin is a mirror, not the sole guard. |
| 3 | Info | `scripts/lib/variants.test.mjs` single-page test, line 358 | `html.match(/<noscript>[\s\S]*?<\/noscript>/)[0]` would throw a `TypeError` instead of a clean assertion failure if `renderCatalogue` ever stopped emitting `<noscript>`. | No fix — pre-existing pattern reused from the real-manifest test (line 383); failure mode is still loud, only less descriptive. |

## Checks performed (all pass)

- **D-01/D-02 (hero):** anchors appended after `Seeds &amp; reference index` in the order `components.html` → `#grid`; the three existing hero anchors byte-identical in the diff; no count in either label; labels are ASCII literals (no interpolation → no escaping surface).
- **D-03/D-04 (treatment):** `.variants` rule is `color:var(--accent-2);text-decoration:none` plus `.variants:hover,.variants:focus-visible{text-decoration:underline}`; no other CSS declaration changed (diff shows exactly the one rule replaced + one rule added); no spacing/font/token edits; no muted single-page tier (label text is the only differentiator).
- **D-04/CATL-20 (card anchor):** unconditional (no `pages.length > 1` condition remains); `pages.length === 1 → '1 page'`, else `${pages.length} pages`; `0` unreachable for cards (live filter requires `pages.length > 0`, `render.mjs:109`); aria-label `Open {esc(title)} variants — {label}` with em dash verified as U+2014 in both `render.mjs` source and committed `index.html` bytes; folder/title interpolate only through `esc()`; anchor sits in `.card-meta` after the `.card-main` close (line 58), never nested (line 55 closes `.card-main` before `.card-meta` opens).
- **D-06 (noscript twin):** `<a href="{folder}/variants.html" aria-label="Open {title} variants">Variants</a>` after the density span and before the per-page `<ul>`; README link, density span, and page links byte-identical in the diff.
- **D-05 freeze:** zero diff lines touch `CLIENT_JS`, `baked()`, toolbar/viewer markup, or the baked catalogue-data line (automated scan over the full `index.html` diff: 0 matches for `CLIENT_JS|catalogue-data|__CATALOGUE__|script` in added/removed lines).
- **T-10-01 (escaping):** quote-bearing-title successor test green (`&quot;` inside aria-label, negative assertion for attribute breakout); `esc()` is the only interpolation path.
- **T-10-02 (target safety):** card-region hrefs set-equal `expectedArtifacts(realManifest, fixtureIndex)` variants paths (21, derived — no hard-coded folder list); seed folder derived from the manifest (`abstract_brutalist_ui`) absent from both card and noscript slices; gundam_ui present exactly once per slice.
- **T-10-03 (router):** no `#grid` support code added anywhere — the fragment is a plain hero `href`; runtime proof (Task 4) exercised the frozen `parseHash` null-degradation live (see `10-01-SUMMARY.md` Runtime HTTP Proof).
- **P13 (test succession):** all three retired 3-badge pins replaced by sliced successor invariants in the same change; suite rose 153 → **155 tests** (154 pass, 1 skipped, 0 fail); render+variants pair at 30 tests (baseline 24); no `exactly three` / no-badge / gundam-absent assertion remains.
- **Byte gate:** `git diff c102b2a..HEAD -- index.html` = exactly 25 hunks in the four permitted groups (1 `.variants` CSS, 1 hero, 21 card-meta, 1 noscript); `git status` clean except planning docs; `components.json`, `catalogue.json`, `components.html`, and all 21 `variants.html` untouched.
- **Gates:** `node --check scripts/lib/render.mjs` clean; `generate --check` exit 0 (all 25 artifacts up to date); `validate --strict` exit 0 (0 errors, 0 warnings); full suite 155 tests / 154 pass / 1 skipped / 0 fail.

## Re-review

Not required: no Critical or Warning findings, so no fix commits exist to re-review. The three Info findings are documented robustness notes with no behavioural risk.
