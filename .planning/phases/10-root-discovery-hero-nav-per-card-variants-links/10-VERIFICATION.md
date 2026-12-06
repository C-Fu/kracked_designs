---
phase: 10-root-discovery-hero-nav-per-card-variants-links
status: passed
score: "8/8 (7 exact, 1 substance-pass with a recorded S6 hash deviation pending human-verify adjudication)"
verified: 2026-12-07
---

# Phase 10 Plan 01 Verification

**Verified:** 2026-12-07 · **Mode:** goal-backward against 10-01-PLAN.md must_haves and ROADMAP Phase 10 success criteria · **HEAD:** master @ `352d26d` (+ this verification uncommitted at write time)

## Verdict

**PASS — 8/8 must-have truths, 3/3 success criteria, CATL-19 and CATL-20 delivered.** The committed `index.html` hero nav ends with `Component index` → `components.html` then `Browse themes` → `#grid`; all 21 live cards carry a sibling variants anchor with singular/plural count label and theme-named aria-label in the uniform `--accent-2` treatment, mirrored in the `<noscript>` list; the frozen `CLIENT_JS`/baked data are byte-untouched and the `#grid` fragment was proven router-safe live over a real 127.0.0.1 HTTP server. One recorded deviation: S6's final hash after Back is `""` (frozen `close()` pushState, `render.mjs:452`) where the plan's expectation line read `"#grid" retained` — all S6 safety substance passes; the checkpoint adjudication is left to the main session per `--no-transition`.

## Must-have truths

| # | Truth (short) | Verdict | Evidence |
|---|---------------|---------|----------|
| 1 | Hero nav ends with exactly two appended anchors after 'Seeds & reference index': `Component index` → `components.html` (label = destination H1 verbatim), then `Browse themes` → `#grid`; plain server-rendered, repo-relative, no new CSS/artifact | PASS | Fresh probe at HEAD: hero order `Seeds < components.html < #grid` = true; served page navigates to `/components.html` with H1 exactly "Component index"; diff shows the 3 existing hero anchors byte-identical; zero new CSS beyond the two `.variants` rules |
| 2 | D-05: `Browse themes` is plain `href="#grid"`; CLIENT_JS/baked/router byte-untouched; `#grid` safety proven at runtime over real HTTP by the six recorded scenarios | PASS (substance) | Automated scan of the full `index.html` diff: 0 added/removed lines matching `CLIENT_JS\|catalogue-data\|__CATALOGUE__\|script`; runtime proof over `http://127.0.0.1:41087` (Playwright Chromium): S1–S5 exact expected triples, S6 safety substance exact (viewer closed, src removed, overflow restored) with final hash `""` vs plan's `"#grid"` — deterministic frozen-`close()` behaviour, recorded in `10-01-SUMMARY.md` Runtime HTTP Proof, **not patched** (freeze held) |
| 3 | D-04/CATL-20: exactly 21 live cards each carry one sibling variants anchor after the `.card-main` close (never nested), href set = the 21 `expectedArtifacts` variants paths, seed absent from card and noscript slices, activation navigates (not preview) | PASS | Fresh probe: 21 `class="variants"` + 21 `aria-label="Open … variants — …"` in the card slice; suite set-equality vs `expectedArtifacts(realManifest, fixtureIndex)` (21, derived); seed `abstract_brutalist_ui` absent from both slices (its single page occurrence is the seed-note copy); live click on the gundam card anchor → real navigation to `/gundam_ui/variants.html`, viewer never opened |
| 4 | D-03: `.variants` = catalogue link treatment (`--accent-2`, underline only on `:hover`/`:focus-visible`), identical on all 21 cards regardless of count | PASS | Committed page contains `.variants{color:var(--accent-2);text-decoration:none}` + `.variants:hover,.variants:focus-visible{text-decoration:underline}`; no other CSS declaration changed (diff); no dim tier, no per-count styling branch in `renderCard` |
| 5 | D-06: every live noscript row gains a `Variants` link alongside retained per-page/README links and density span | PASS | Fresh probe: 21 `>Variants</a>` + 21 `aria-label="Open … variants"` in the noscript slice; diff confines noscript changes to the inserted link (page/README/density bytes unchanged); suite pins the twin with exact emitted markup |
| 6 | UI-SPEC 8 consolidated UI-Consideration rows resolved explicit (empty/loading/error/populated/partial/zero-one-many/overflow/long-text) | PASS | Empty: synthetic zero-live manifest renders both hero anchors and zero `class="variants"` (test green); loading/error: all anchors server-rendered initial HTML, no in-page error surface, hrefs resolve by the shared live predicate; populated/partial/zero-one-many: 18×`1 page` + 3×`N pages` uniform treatment (probe); overflow: no CSS changed — hero nav/`.card-meta` keep their existing `flex-wrap`; long-text: new visible labels are fixed short strings, titles only in aria-labels (escape test green) |
| 7 | ROADMAP SC3/P13: regeneration changes exactly one artifact in four permitted hunk groups; baked data + CLIENT_JS byte-identical; catalogue.json (1.1), components.json (1.0), components.html, all 21 variants.html byte-identical; `--check` clean | PASS | `git diff c102b2a..HEAD -- index.html` = exactly 25 hunks (1 CSS + 1 hero + 21 card-meta + 1 noscript); forbidden-region scan 0; SHA-256 at HEAD: `components.json 21C10581…`, `catalogue.json B385E885…`, `components.html 683EAB7D…` — identical to the Phase 9 verification's recorded hashes (byte-identity across this phase's regeneration); `git status` shows no modified variants.html; determinism proven in Task 3 (two consecutive `generate` runs → identical index.html SHA-256) and re-proven by `--check` buffer-compare at HEAD |
| 8 | P13: every retired 3-badge pin replaced by its sliced successor invariant same-change; per-region counting (card vs noscript); suite ≥153 overall, pair ≥24 | PASS | `variants.test.mjs`: outside-`.card-main` structural assertions kept verbatim with the aria-label substring updated; single-page inverted to exactly-one-per-slice with no `1 pages`; real-manifest test set-equals both slices against the derived 21 with seed-absence — no whole-document count; `render.test.mjs` adds hero/no-count, noscript twin, seed-absent, empty-manifest, quote-escaping tests; suite **155 tests** (154 pass, 1 skipped, 0 fail) vs 153 baseline; render+variants pair 30 tests vs 24 baseline; zero `exactly three`/no-badge/gundam-absent assertions remain |

## Gates re-run at HEAD

- `node --check scripts/lib/render.mjs` → clean
- `node scripts/catalog.mjs generate --check` → exit 0 (all 25 artifacts up to date)
- `node scripts/catalog.mjs validate --strict` → exit 0 (0 errors, 0 warnings; 22 entries, 25 pages, 22 folders)
- `node --test "scripts/lib/*.test.mjs"` → 155 tests, 154 pass, 1 skipped, 0 fail
- Committed-page probes at HEAD: 21 card anchors / 21 card aria-labels (18× `1 page`, 3× `N pages`), 21 noscript twins / 21 aria-labels, hero order true, `1 pages` occurrences 0, `.variants` rules present, seed absent from both slices
- Served-bytes gate at proof time: `http://127.0.0.1:41087/index.html` returned the committed regenerated page (hero anchors present, 21 `class="variants"`); throwaway `node:http` harness under `%TEMP%\opencode\phase10-http\` only — no harness file in the repo, server stopped, `git status` clean of it
- Code-review gate (`10-REVIEW.md`): 0 Critical, 0 open Warnings, 3 Info, no fix commit required

## Runtime HTTP Proof summary (full table in 10-01-SUMMARY.md)

S1 cold-load `#grid` → closed/no-src/in-view · S2 deep-link → open + `gundam_ui/index.html` · S3 Close → closed + hash `""` + src removed + overflow restored · S4 Browse-themes click → `#grid` + stays closed · S5 card-open → Back → closed + `""` · S6 `#grid`-cold-load → card-open → Back → closed + src removed + overflow restored, final hash `""` (plan expected `#grid` retained — recorded deviation, frozen-`close()` trace, reproduced twice). Extra checks: card variants anchor navigates for real; hero `Component index` navigates to `components.html` (H1 verbatim).

## Blockers

One item awaiting the human-verify checkpoint (not a gate failure): adjudicate the S6 recorded hash deviation — either accept the frozen router's behaviour as correct (amend the plan's S6 expectation line; zero code impact) or treat `#grid`-retained as a hard requirement (that would need a `CLIENT_JS` change = new plan, prohibited under this phase's D-05 freeze). Phase transition (STATE/ROADMAP/REQUIREMENTS) intentionally not run — `--no-transition`; the main session transitions after this verification.
