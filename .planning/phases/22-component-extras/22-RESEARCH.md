# Phase 22: Component Extras - Research

**Researched:** 2026-12-08
**Domain:** Static catalogue extras - an authored `llms.txt` pointer plus a MATRIX-driven contrast section on the shipped theme preview
**Confidence:** HIGH - every claim below is grounded in the shipped code and tests read during this pass

## Objective

Answer "what do I need to know to PLAN Phase 22 well?" for the two deliverables in
`22-CONTEXT.md` (D-01..D-05) and `22-UI-SPEC.md`:

1. A hand-authored root `llms.txt` linked to the machine surfaces, guarded by one new
   `validate` check (`CHK-09-llms-link`).
2. A **Contrast matrix** section on `theme-preview.html` rendered from `MATRIX`, with
   engine-baked per-theme ratios and badge updates riding the existing theme switcher.

## Codebase Findings

### The engine is already the single source of truth

`scripts/lib/themes.mjs` ships exactly what this phase needs:

- `MATRIX` (line 235): 8 frozen pairs, each `{ id, fg, bg, role, minRatio }`, in fixed order:
  `text-on-background`, `text-on-surface`, `muted-on-background`, `muted-on-surface`,
  `accent-on-background`, `label-on-accent`, `border-on-background`, `focus-on-background`.
  `minRatio` is `ROLE_THRESHOLDS[role]` (4.5 for `body-text`, 3 for `ui-component` /
  `focus-indicator`).
- `contrastRatio(a, b)` (line 326) - WCAG ratio, order-free.
- `round2` (line 299) is **module-private** `const round2 = (value) => Math.round(value * 100) / 100;`
  `checkContrast` uses it for its findings. The UI-SPEC locks the baked ratio to
  "`round2(contrastRatio(fg, bg))` serialised with `toFixed(2)`", so `round2` must become an
  export rather than being re-implemented in the renderer (a second copy of the rounding
  would violate the no-duplicated-math constraint in spirit and drift silently).
- `themeEntries(manifest, themeFile)` (line 533) returns `{ key, title, tokens }` in manifest
  order - exactly the `data-ratios` segment order the UI-SPEC requires (21 segments here).
- `checkContrast` (line 338) is the blocking gate; `validateThemeFile` throws `theme-contrast`
  on any failure. Therefore every committed theme shows PASS in every row today: the FAIL
  treatment is for fixtures and the future live editor, not shipped data.

### The preview renderer is a pure string composer

`scripts/lib/theme-preview.mjs`:

- `SECTION_ORDER` (line 20) has 14 ids ending `breadcrumb`, `tokens`. The UI-SPEC makes
  `contrast` the 15th and last section ("the token strip is no longer the last section").
- `SECTION_HEADINGS` / `SECTION_NOTES` are frozen copy maps; `renderSection(id, defaultTokens)`
  emits `<section class="kit-section" id data-component="kit-<id>" aria-labelledby>` + `h2` +
  note + `.kit-demo`.
- `SECTION_SAMPLES` is the per-section markup map; `tokens` is special-cased in
  `renderSection` because it needs the default tokens. The contrast section needs both the
  default tokens and the full theme entry list, so it joins that special case (or receives a
  prebuilt demo string from `renderThemePreview`).
- `KIT_CSS` (line 82) is one template string, token-pure by construction. The existing
  `@media (max-width:640px)` block at its end already stacks `.kit-token` rows; the contrast
  rules can extend that block rather than adding a second media query.
- `THEME_ROUTE_JS` (line 455) is the single body script. `apply(key)` (line 497) is the one
  place a theme becomes active; it is called for a valid cold hash, every `change`, and every
  `popstate`. Adding `updateBadges(next)` after its `setAttribute` is the whole integration -
  no new listener, no history call.
- `renderThemePreview(manifest, themeFile)` (line 548) composes the document; the artifact is
  written through `expectedArtifacts` in `scripts/lib/artifacts.mjs`.

### The validate findings model

`scripts/lib/validate.mjs`:

- `finding(level, code, message, path)` builds `{ level, code, message, path }`.
- `collectFindings(rootDir)` runs each check into one `findings` array and a `summary` object.
  Checks that need disk use small helpers `pathExists`, `isDirectory`.
- `normalisePath` from `manifest.mjs` already rejects absolute paths and any `..` segment - the
  exact guard `CHK-09` needs after percent-decoding.
- `checkReadmeLinks` shows the established markdown-link extraction (`/\]\(([^)\s]+)/g`) and
  external-origin filtering pattern to mirror for `llms.txt`.
- `scripts/catalog.mjs` owns the CLI exit code; `printHuman` prints a subset of the summary
  counters (`referencePathsChecked` is collected but not printed, so a new counter need not be
  printed either).

### Test layout and baselines

- `node --test` is the gate. Baseline at v1.4 close (re-measured this pass): **362 tests,
  360 pass, 2 expected skips**.
- `scripts/lib/theme-preview.test.mjs` already extracts script functions with brace balancing
  (`functionSource`) and listener bodies (`listenerSource`), asserts token purity of
  `KIT_CSS`, section order/counts, one `popstate`, no `hashchange`/`localStorage`/`innerHTML`,
  and `apply`'s inertness. New invariants slot into the same helpers.
- `scripts/lib/validate.test.mjs` builds throwaway trees with `makeTree()` (tmpdir, manifest,
  house READMEs, optional `themes.json`) and asserts finding codes by name. `CHK-09` tests use
  the same harness.
- `scripts/lib/themes.test.mjs` pins `MATRIX`/`ROLE_THRESHOLDS` consistency and contrast math;
  `themes.data.test.mjs` pins the shipped 21-theme data against the gate.

## Design Decisions Locked by the Inputs

| Topic | Decision | Source |
|-------|----------|--------|
| `llms.txt` ownership | Authored root file, committed like README; **no artifact-map entry** | D-01 |
| `llms.txt` link check | `CHK-09-llms-link`, error level, path `llms.txt`, only when the file exists | D-02 / UI-SPEC |
| Row source | `MATRIX` itself, in order; exactly 8 rows | D-03 / UI-SPEC |
| Ratio baking | `data-ratios="<themeKey>:<ratio>,..."`, manifest order, `toFixed(2)` | D-04 / UI-SPEC |
| Client math | None - parse baked number, compare to baked `data-threshold` | D-04 / UI-SPEC |
| Badge update | `updateBadges(next)` called by the existing `apply()` | UI-SPEC |
| Badge treatments | PASS = accent text/border on background; FAIL = background ink on accent fill | D-05 / UI-SPEC |
| Artifact change | `theme-preview.html` only | ROADMAP criterion 5 |

## Validation Architecture

`nyquist_validation_enabled` is false for this project, so no VALIDATION.md is produced. The
plan-level verification story is:

- **Unit invariants (new tests):**
  - rows' `data-pair` sequence deep-equals `MATRIX.map(p => p.id)`; 8 rows;
  - every `data-threshold` equals `String(pair.minRatio)` and the role text contains the role
    and the threshold;
  - every `data-ratios` has `themeEntries().length` segments in manifest order, no duplicate
    keys, and each value equals a fresh `round2(contrastRatio(tokens[pair.fg], tokens[pair.bg])).toFixed(2)`;
  - the default theme's rendered ratio/verdict equals what `checkContrast` implies;
  - no `contrastRatio` / `relativeLuminance` / `0.2126` / `Math.pow` in either page script;
  - badge legibility: for every theme and row the PASS pair (`accent` on `background`) and FAIL
    pair (`background` on `accent`) both meet the row's `minRatio`;
  - `.kit-contrast-*` colour tokens are exactly `background`, `border`, `accent`, `textMuted`;
  - `SECTION_ORDER` ends `tokens`, `contrast`, and the rendered HTML has `tokens` before `contrast`;
  - `updateBadges` has no `innerHTML`/history/focus/scroll/dispatch, and `apply` calls it once.
  - `CHK-09`: a dead Pages link is one named error; a valid link is clean; query/hash stripped;
    percent-decoded traversal rejected; external origins ignored; absent `llms.txt` is silent.
- **Data acceptance:** root `llms.txt` exists, is UTF-8/LF with the H1, blockquote and the five
  contract links, and every Pages URL target exists on disk.
- **Gates:** `node --test` (green, at or above 362), `node scripts/catalog.mjs validate --strict`
  (0 errors / 0 warnings), `node scripts/catalog.mjs generate --check` (26 artifacts up to date
  after the deliberate `theme-preview.html` regeneration).

## Risks and Pitfalls

1. **Re-implementing `round2`** in the renderer would let baked values drift from the gate.
   Export the engine's own function; the equality test then holds by construction.
2. **Serialising `data-ratios` with the wrong theme set.** Use `themeEntries()` (the same
   predicate as the `<option>`s and the CSS blocks), never `Object.keys(themes)`.
3. **A second router.** Badge updates must ride `apply()`. Any `change`/`popstate` listener or
   history write in `updateBadges` fails the existing D-09 invariants.
4. **`innerHTML` for badge text.** Use `textContent` + `classList.toggle`; the suite asserts
   `innerHTML` never appears.
5. **Attribute injection.** Theme keys are engine-validated (`THEME_KEY_RE`) and ratios are
   numbers, but every emitted attribute still passes `esc()` like the rest of the renderer.
6. **Path traversal in `CHK-09`.** Decode before normalising; `normalisePath` then rejects `..`
   and absolute paths. Rejecting is a finding, never a throw.
7. **Stale artifact.** `theme-preview.html` must be regenerated from the composer; hand edits
   fail `generate --check`.
8. **Test-count coupling.** Several existing tests assert `SECTION_ORDER.length` indirectly
   (h2 count, section ids). Appending `contrast` updates them automatically because they use
   the constant, but the section-heading map in the test file must gain `contrast`.
9. **320 px overflow** is a held-out visual backstop: the markup declares `flex-wrap`,
   `min-width:0`, `overflow-wrap:anywhere` and no horizontal scroller, but only a browser can
   confirm `scrollWidth <= innerWidth`.

## Open Questions

None blocking. The only discretionary choices (exact `llms.txt` prose beyond the contract,
badge markup details, `data-ratios` attribute shape) are resolved by the UI-SPEC and recorded
in the plans.
