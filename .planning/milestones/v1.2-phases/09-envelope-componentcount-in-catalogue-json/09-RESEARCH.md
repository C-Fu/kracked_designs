# Phase 9: Envelope — `componentCount` in `catalogue.json` - Research

**Researched:** 2026-12-07
**Domain:** Public-envelope contract (`scripts/lib/catalogue.mjs` + `scripts/lib/artifacts.mjs`) — appending one corpus-derived integer to `catalogue.json`'s `counts` from the same single parse that produces `components.json`
**Confidence:** HIGH (publish state verified from two live evidence sources, not prose; code seams read directly)

> Researcher role executed inline by the plan-phase orchestrator: this runtime exposes no GSD subagent-spawn tool (same fallback recorded in `07-RESEARCH.md` line 7). Research, planning, and checking below are sequential, separated passes; the checker pass runs its deterministic probes and records its verdict in the planner output, not hidden.

<user_constraints>
## User Constraints (from CONTEXT.md D-01..D-05)

### Locked Decisions
- **D-01 (publish-state rule):** Verify, then decide — establish publish state from evidence at execution time (git pushed state of `master` and/or fetching the live `catalogue.json` from Pages), not from STATE.md prose alone:
  - Not yet published (or published but purely additive with no known 1.0 consumers harmed): ship additive `counts.componentCount` under frozen `schemaVersion` `"1.0"`, no bump.
  - Proves already published at `"1.0"` with consumers: split the per-file constants and bump only catalogue's to `"1.1"`, leaving `components.json` at `"1.0"` (the recorded escape hatch in ROADMAP success criterion 1).
- **D-02:** The shared `PUBLIC_SCHEMA_VERSION` constant must never be bumped for a catalogue-only change — a bump there silently re-versions `components.json` too (PITFALLS P9). Any catalogue-only version change uses split constants.
- **D-03 (fail fast):** `buildCatalogue(manifest, componentCount)` throws on a non-integer or missing count; `generate` fails loudly and writes nothing rather than defaulting to `0` or omitting the key.
- **D-04 (decision record):** Record the additive decision and escape hatch in **both** places: a PROJECT.md Key Decisions row **and** a code comment at the schema-version constant / catalogue builder.
- **D-05 (empty corpus):** `componentCount` is always present, including on an empty corpus where it is `0` — key order in `counts` stays stable (appended last) and consumers never branch on a missing key. The equality test covers the empty-corpus case.

### Cross-cutting constraints (ROADMAP Phase 9 / REQUIREMENTS CATL-21)
- Zero npm dependencies, stock Node only; **no new files, modules, or artifacts** (research consensus); deterministic LF bytes, no timestamps.
- Regeneration changes exactly one artifact (`catalogue.json`): `components.json` stays byte-identical and at `"1.0"`, all 21 `variants.html` byte-identical, `generate --check` clean, `validate --strict` green.
- Every retired exact-keys pin is replaced by its successor invariant in the same change and the suite count does not fall (PITFALLS P13).

### Deferred / Out of Scope
Phases 10–11 surfaces (root nav/cards, components filter), URL-synced filter state (CATL-22 v2), per-entry `componentCount`, description-body search. Mockup HTML frozen.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CATL-21 | `catalogue.json`'s envelope `counts` carries `componentCount`, additively appended last under the frozen `schemaVersion` `"1.0"` (recorded decision; escape hatch documented if publication happens first), threaded from the same single parse as `components.json` so it always equals `components.json`'s component total (203 today), pinned by a cross-artifact equality test | Publish-state evidence + version decision (§1); primitive threading design (§2); successor-invariant test map (§3) |
</phase_requirements>

## 1. Publish-state evidence (D-01) — catalogue.json IS published at "1.0"; escape hatch applies

Verified 2026-12-07 during planning, two independent sources agree:

1. **Live Pages fetch:** `GET https://c-fu.github.io/kracked_designs/catalogue.json` returns HTTP 200 with `"schemaVersion": "1.0"` and `counts: {entries:22, live:21, seeds:1, pages:25}` — **no `componentCount` key**. The 1.0 envelope is publicly served today.
2. **Git pushed state:** `git ls-remote origin master` → `c1fb98b729ddab4b5cae09f4602652b75a234235` ("fix: prefix catalogue title with :// in accent colour", 2026-12-07). `git show origin/master:catalogue.json` shows the same `"1.0"` envelope without `componentCount`; `git show origin/master:components.json` shows `"1.0"` with `counts.components: 203`. Local `master` is 9 commits ahead of `origin/master` (the unpushed tail is the v1.2 planning docs, 3e099b5 tip) — but the published contract already exists on the remote.

**Consequences:**
- STATE.md's "Nothing has been pushed yet" blocker is **stale/false** (CONTEXT anticipated this: "the author has viewed the live Pages site"). Do not plan from it.
- `catalogue.mjs`'s own header contract now binds: *"a two-way door until the first push publishes catalogue.json, after which changes need a schemaVersion bump"* (catalogue.mjs:10-11). That two-way window has closed.
- D-01 branch taken: **split per-file constants; catalogue-only `"1.1"`; `components.json` stays `"1.0"`.** The field stays additive and appended last in `counts`; only the version string differs from the no-bump path. `PUBLIC_SCHEMA_VERSION` is **not** bumped (D-02) — bumping it would silently re-version `components.json` (components.mjs:19 imports it, :511 emits it).
- Why not the additive-under-1.0 branch despite "no known consumers harmed"? A public URL with a frozen, test-pinned whitelist envelope is a published contract whether or not this repo can enumerate its consumers; PITFALLS P9 option (b) and the module header both prescribe the bump after publication, and the escape hatch costs one constant. The additive placement (`counts`, last key) is identical either way — the bump is purely the honest version signal.
- Executor must **re-verify** at execution time (Task 0 checkpoint in the plan): live fetch still shows published `"1.0"` without `componentCount` (or origin tip still carries it). If evidence has materially changed (e.g. someone already shipped `componentCount`), stop and replan rather than silently switching paths.

## 2. Threading design (research consensus, verified against current code)

- **Source of truth:** `componentsIndex.counts.components` (components.mjs:408 accumulates `totals.components`; :423-424 returns `counts: totals`). Same total serialized into `components.json` at `counts.components` (11 matched + 182 readmeOnly + 10 htmlOnly + 0 ambiguous = **203** today [VERIFIED: local `components.json`]) and printed in `components.html`'s totals line (:561). One parse, three surfaces — disagreement structurally impossible.
- **Builder:** `buildCatalogue(manifest, componentCount)` — primitive second argument (not the index object: `catalogue.mjs` is imported *by* `components.mjs` at :19, so the reverse import would cycle; a primitive also lets synthetic tests pass literals). Fail-fast guard at the top: throw `TypeError` unless `Number.isInteger(componentCount) && componentCount >= 0`. Never default `0`: `JSON.stringify` silently drops `undefined`, producing an envelope missing the key (PITFALLS P10).
- **Counts literal:** append `componentCount` **last**: `{entries, live, seeds, pages, componentCount}` (catalogue.mjs:64-69; key insertion order IS the file format, :6).
- **Renderer:** `renderCatalogueJson(manifest, componentCount)` passes through (:75-77).
- **Threading seam:** `artifacts.mjs` closure mirroring the existing `componentsRender` guard (:34-39): a `catalogueRender(manifest, componentsIndex)` helper that throws `Error('expectedArtifacts requires a components index (buildComponentIndex result)')` when the index is undefined, else `renderCatalogueJson(manifest, componentsIndex.counts.components)`; map entry becomes `{ path: 'catalogue.json', render: (m) => catalogueRender(m, componentsIndex) }` replacing the direct `renderCatalogueJson` reference (:48).
- **CLI:** zero changes — `catalog.mjs` generate already does `loadComponentCorpus → buildComponentIndex → expectedArtifacts(manifest, componentsIndex)` (:193-195). Do not edit `scripts/catalog.mjs`.
- **Version split (per §1):** in `catalogue.mjs` add `CATALOGUE_SCHEMA_VERSION = '1.1'` and `COMPONENTS_SCHEMA_VERSION = '1.0'`; keep `PUBLIC_SCHEMA_VERSION` exported as an alias of the components value so the existing `components.mjs` import (:19) and its emitted bytes are untouched. `buildCatalogue` emits `CATALOGUE_SCHEMA_VERSION`. `components.mjs` needs **no edit** (its output bytes cannot change). Code comment at the constants records the split rationale + escape hatch (D-04 second place).

## 3. Test succession map (PITFALLS P13 — every retired pin replaced in the same change)

Baseline [VERIFIED 2026-12-07]: `node --test "scripts/lib/*.test.mjs"` → **151 tests, 150 pass, 1 skipped, 0 fail**; `generate --check` clean (25 artifacts); `validate --strict` per STATE gate 0/0.

Retired/updated pins:
- `catalogue.test.mjs:63-64` — `PUBLIC_SCHEMA_VERSION === '1.0'` stays true (components); `out.schemaVersion` becomes `'1.1'` via `CATALOGUE_SCHEMA_VERSION`. Successor: assert all three constants + alias identity.
- `catalogue.test.mjs:69` — counts keys `['entries','live','seeds','pages']` → successor `[...,'componentCount']` last.
- `catalogue.test.mjs:74,90` — counts `deepEqual` (real + synthetic draft) gain `componentCount`; all ~12 direct `buildCatalogue`/`renderCatalogueJson` calls (:61-215) must pass an explicit count (real-manifest calls: the committed `components.json` total read from disk, so no `203` literal is introduced in production code or this suite).
- `catalogue.test.mjs:194-196` — empty manifest: `buildCatalogue(empty, 0)` → counts `{0,0,0,0, componentCount:0}`, key present (D-05).
- `catalogue.test.mjs:200-215` — determinism pairs pass the same explicit count.
- New tests: (a) fail-fast — missing/`undefined`/`null`/`-1`/`1.5`/string counts each throw `TypeError` matching `/componentCount/`; (b) cross-artifact equality — committed `catalogue.json` `counts.componentCount` === committed `components.json` `counts.components` === `matched+readmeOnly+htmlOnly+ambiguous`, with `componentCount` last in counts key order. Suite count rises (151 → ≥153), never falls.
- `components.test.mjs:378` — envelope `schemaVersion '1.0'` assertion **unchanged** (successor guard proving the split did not leak into components).
- `components.test.mjs:754-757` + `artifacts.test.mjs:124-127` — registry-seam throw set extends from `['components.json','components.html']` to include `'catalogue.json'` (render without index now throws `/components index/` there too).

## 4. Byte-gate expectations

After implementation + one `generate`: `git diff` shows **exactly one artifact changed**, `catalogue.json`, with two hunks — the `schemaVersion` line (`1.0`→`1.1`, escape hatch per §1) and the counts block (`componentCount: 203` appended). `components.json`, `index.html`, `components.html`, and all 21 `variants.html` byte-identical (prove `components.json` with `Get-FileHash` before/after — Windows CRLF clean-filter makes `git hash-object` without `--no-filters` unreliable, STATE.md tooling note). Second `generate` is byte-stable; `generate --check` clean; `validate --strict` green.

Side effect to note in the module comment: a README CMP edit that changes the record count now makes `--check` name both `components.*` and `catalogue.json` stale. Inherent to CATL-21's purpose; document, don't discover later.

## Validation Architecture

Nyquist validation is disabled in config (`nyquist_validation_enabled: false` in init), so no VALIDATION.md is authored. The phase's test strategy is the `node:test` succession map in §3 plus the byte gate in §4 — all runnable with stock Node, no new harness.

## Risks

- **P9 (contract):** landing the field under `"1.0"` unrecorded, or bumping the shared constant. Mitigated by §1 evidence + split constants + D-04 records in PROJECT.md and code comment.
- **P10 (provenance):** hard-coded `203`, second parse, or defaulted parameter silently dropped by `JSON.stringify`. Mitigated by single-source threading + fail-fast throw + cross-artifact equality test.
- **P13 (test churn):** deleting exact-keys pins "to get green". Mitigated by §3 successor mapping; suite count must not fall below 151.

## RESEARCH COMPLETE
