# Phase 10: Root Discovery — Hero Nav & Per-Card Variants Links - Research

**Researched:** 2026-12-07
**Domain:** Generated root catalogue surface (`scripts/lib/render.mjs` template strings only) — two hero anchors, unconditional per-card variants anchors, noscript twins; frozen `CLIENT_JS`/baked data/hash router; exactly one regenerated artifact (`index.html`)
**Confidence:** HIGH (every seam, pin, and count below verified against current code and a live baseline run on 2026-12-07)

> Researcher role executed inline by the plan-phase orchestrator: this runtime exposes no GSD subagent-spawn tool (same fallback recorded in `07-RESEARCH.md` line 7 and `09-RESEARCH.md` line 7). Research, planning, and checking below are sequential, separated passes; the checker pass runs its deterministic probes and records its verdict in the planner output, not hidden.

<user_constraints>
## User Constraints (from CONTEXT.md D-01..D-06)

### Locked Decisions
- **D-01:** Hero labels are exactly **"Component index"** (matching the `components.html` H1 verbatim) and **"Browse themes"** (targeting `#grid`). No counts in labels.
- **D-02:** Both links append at the **end** of the existing hero nav (after "Seeds & reference index") — existing order untouched, minimal diff.
- **D-03:** Variants anchors use the catalogue's link treatment: `--accent-2` colour with hover/focus underline, like other catalogue links.
- **D-04:** Treatment is **uniform across all 21 live cards**; only the count label differs ("1 page" singular vs "N pages"). No muted tier for single-page themes.
- **D-05:** "Browse themes" is a plain `href="#grid"` anchor (the existing `<main id="grid">`); `CLIENT_JS` and the hash router are not modified. Safety is proven at runtime over a real local HTTP server (not the hash-stripping in-app preview shim): cold-load with `#grid`, viewer open via `#/<folder>/<page>` then Close, and Back behaviour all verified live in addition to static checks. `parseHash` treats `grid` as an unknown folder (null → viewer closed), which is the safe degradation.
- **D-06:** The `<noscript>` per-theme list gains a "Variants" link to `<folder>/variants.html` **alongside** the existing per-page links (page links stay).

### Cross-cutting constraints (ROADMAP Phase 10 / REQUIREMENTS CATL-19, CATL-20)
- Zero npm dependencies, stock Node only; **no new files, modules, or artifacts** — plain server-rendered anchors in existing slots; mockup HTML frozen.
- Regeneration changes exactly one artifact (`index.html`, confined to hero-nav, card-meta, and noscript hunks — plus the one `.variants` CSS rule the UI-SPEC locks): baked data, inline client script, and hash-routing behaviour untouched; `components.json` and all 21 `variants.html` byte-identical; `generate --check` clean.
- Retired 3-badge pins replaced by successor invariants (exactly-21 / seed-absent / outside-main-link / singular-copy) in the same change (PITFALLS P13); suite count must not fall.
- Phase 9 baseline already landed: `catalogue.json` at schemaVersion `"1.1"` with `counts.componentCount` (split constants in `scripts/lib/catalogue.mjs`); `components.json` byte-identical at `"1.0"`. This phase regenerates **only** `index.html` — no catalogue/components source edits.

### Deferred / Out of Scope
Phase 11 components filter, a dedicated themes landing page (research-vetoed for v1.2), URL-synced filter state (CATL-22 v2), hero count cues (P2 differentiator, needs index plumbing `renderCatalogue` does not have).
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CATL-19 | Visitor on generated root `index.html` can open the Component index (`components.html`, hero label matching destination H1) and jump to the theme card grid ("Browse themes" → `#grid`) from the hero nav, no scrolling/searching, both links present in no-JS markup; no new landing-page artifact | Hero seam (§1), append design (§2), `#grid` router trace + HTTP proof scenarios (§3) |
| CATL-20 | Every live theme card (21; seed excluded) carries a variants anchor to `<folder>/variants.html` with count label ("1 page"/"N pages") and theme-named `aria-label`, sibling of — never inside — the card's main link | Card seam + live-predicate target safety (§1–§2), test succession map (§4), byte gate (§5) |
</phase_requirements>

## 1. Current seams verified against code (2026-12-07)

Baseline [VERIFIED this run]: `node --test "scripts/lib/*.test.mjs"` → **153 tests, 152 pass, 1 skipped, 0 fail**; `node scripts/catalog.mjs generate --check` clean (25 artifacts up to date); `catalogue.json` `schemaVersion "1.1"`, counts `{entries:22, live:21, seeds:1, pages:25, componentCount:203}`.

- **Live set:** 21 live entries (18 × 1 page, 2 × 2 pages `first_order_ui`/`yumeroom_ui`, 1 × 3 pages `wipeout_ui`), 1 seed (`abstract_brutalist_ui`). Today's committed `index.html` contains exactly **3** `*/variants.html` hrefs (the multi-page badges) and **0** `components.html` hrefs — the invisibility bug this phase closes.
- **Hero nav:** `renderCatalogue()` template, `render.mjs:216-220` — three anchors (`README.md`, `README.md#the-prompt-formula`, `references/INDEX.md`), styled by `.hero nav a` at `:151` (`--accent-2`, dotted bottom border). Appending two anchors inherits the treatment verbatim; no new CSS for the hero.
- **Card anchor slot:** `renderCard()` `:46-49` renders the variants anchor only when `pages.length > 1`, inside `.card-meta` (`:58-62`) between the density badge and `<code class="folder">`, i.e. **after** the `.card-main` anchor (`:52-57`) closes. It has no `aria-label` today. The `.variants` rule at `:177` is `.variants{color:var(--dim)}` (dim, permanently ununderlined via the `a{color:inherit}` reset's surface — the Phase 6 UI-review warning).
- **Live predicate, shared by construction:** `renderCatalogue` filters `e.status !== 'seed' && e.pages.length > 0` (`render.mjs:109`) before `renderCard`/`renderNoscript` ever see an entry; `expectedArtifacts` generates `<folder>/variants.html` for exactly `e.status !== 'seed' && e.pages.length > 0` (`artifacts.mjs:50-52`, emitted `:58-61`). Every anchor this phase adds therefore resolves to a generated file by construction; the seed (pages `[]`, no card, no `variants.html`, `themePage: null` in `catalogue.json`) can never receive one. No new predicate code is written.
- **Noscript:** `renderNoscript(entries)` (`render.mjs:72-87`) receives the same filtered live entries (`:241`); each theme `<li>` (`:78`) is README-title link + density span + inner `<ul>` of per-page links. The Variants link slots into this row (§2).
- **Destination H1 verified:** committed `components.html` contains `<h1>Component index</h1>` — D-01's label matches verbatim. No count is added to either hero label (D-01; a generated count cue would need `componentsIndex` plumbed into the manifest-only `renderCatalogue` — P2, out of scope).
- **Frozen surfaces:** `baked()` (`:90-105`) and the whole `CLIENT_JS` (`:274-520`) must not change by one byte; `renderCatalogue`'s only other template regions (toolbar, viewer, seed note) are likewise untouched.

## 2. Implementation design (template strings only — `scripts/lib/render.mjs`)

1. **Hero nav (D-01, D-02):** append after the "Seeds & reference index" anchor (`:219`), before `</nav>`:
   - `<a href="components.html">Component index</a>`
   - `<a href="#grid">Browse themes</a>`
   Repo-relative hrefs (Pages `/kracked_designs/` subpath- and `file://`-safe); same-tab, matching the existing three hero links. No new CSS.
2. **Card variants anchor (D-03, D-04):** replace the `pages.length > 1` ternary (`:46-49`) with an unconditional anchor for every card `renderCard` receives (live only, §1):
   - href: `${esc(entry.folder)}/variants.html` (existing form, escaped)
   - visible text: `1 page` when `pages.length === 1`, else `${pages.length} pages` (singular/plural split at the boundary; `0` is unreachable — the `:109` filter requires `pages.length > 0`)
   - `aria-label`: `Open {esc(entry.title)} variants — {label}` (em dash U+2014, per UI-SPEC Copywriting Contract; label-in-name — the visible count appears inside the accessible name)
   - placement unchanged: `.card-meta` slot between density badge and folder code, sibling after `.card-main` close — never nested (PITFALLS P8; `CLIENT_JS` intercepts `.card-main` clicks at `:484-492`, so nesting would open the preview instead of navigating, and nested `<a>` is invalid HTML).
3. **`.variants` CSS (D-03, UI-SPEC treatment lock):** `:177` `.variants{color:var(--dim)}` becomes `color:var(--accent-2)` with **no permanent underline**, plus `.variants:hover,.variants:focus-visible{text-decoration:underline}` (the `.card-actions a:hover` precedent at `:184`). Identical on all 21 cards regardless of page count — no muted tier (D-04). No spacing/font/token changes anywhere (UI-SPEC Spacing/Typography: inherited verbatim); no root CSS-lock test pins this rule today (verified: no `.test.mjs` asserts the root `.variants` rule; the accent-confinement locks in `components.test.mjs:573-578` govern `components.html`'s own stylesheet, untouched here).
4. **Noscript twin (D-06):** in `renderNoscript`'s per-theme row (`:78`), insert the Variants link after the density span and before the per-page `<ul>`: visible text exactly `Variants`, href `<folder>/variants.html`, `aria-label="Open {title} variants"` (UI-SPEC Copywriting Contract). Page links, README link, and density span stay byte-identical. Every live row gains it (rows are live-filtered upstream); seed rows do not exist.

`scripts/lib/artifacts.mjs`, `scripts/lib/catalogue.mjs`, `scripts/lib/components.mjs`, `scripts/lib/variants.mjs`, and `scripts/catalog.mjs` need **zero edits** — the artifact map, live predicate, and CLI flow are already correct. Production diff is confined to `scripts/lib/render.mjs` (hero nav template lines, `.variants` rules, `renderCard` ternary, `renderNoscript` row template).

## 3. `#grid` target safety (D-05) — static trace + runtime proof obligation

Static trace of the frozen `CLIENT_JS` (`render.mjs:388-396, 503-519`):
- `parseHash()` strips a leading `#` or `#/`; for `#grid` the folder candidate is `grid`, which is not in `byFolder` → returns `null`.
- `route()` (`:506-513`) on `null`: closes the viewer **only if open**, else returns. The hero is unreachable while the viewer is open (fixed overlay covers it), so the click path never fires with the viewer open; the browser's native fragment scroll to `<main id="grid">` (`:235`) still happens (no handler intercepts hero anchors).
- Cold load with `#grid`: the seeded `history.replaceState(..., location.href)` (`:517`) preserves the hash; `route()` no-ops; viewer closed, no iframe `src`.
- Back semantics are pre-existing router behaviour (e.g. `close()` pushStates the hash-less URL at `:451`, so Back after Close returns to the deep-link entry) — this phase must not change them, only prove they still behave as the frozen code dictates.

Because safety here is a *runtime* property of hash handling — and the in-app `oc-preview:` shim strips `location.hash` (STATE.md tooling notes; serve over a plain `http.createServer`) — markup assertions alone are insufficient (D-05). The plan therefore carries a dedicated runtime-proof task over a real local HTTP server in a real browser, with six enumerated scenarios (cold-load `#grid`; cold-load `#/<folder>/<page>` → viewer open; Close → closed + hash cleared + iframe `src` removed; "Browse themes" click → `#grid` + viewer closed + grid scrolled into view; card-open then Back → closed; `#grid` cold-load → card-open → Back → closed with `#grid` retained). Any deviation is a stop-and-report, never a `CLIENT_JS` fix in this phase.

## 4. Test succession map (PITFALLS P13 — every retired pin replaced in the same change)

Baseline: **153 tests** (152 pass, 1 skipped). Suite count must not fall below 153; successor additions raise it.

Retired/updated pins:
- `variants.test.mjs:342` — locked substring `<a class="variants" href="demo_ui/variants.html">3 pages</a>` gains the `aria-label` (`Open Demo variants — 3 pages` shape for entry `e` at `:325-331`, title from that fixture). The test's substance — anchor outside `.card-main`, after its close (`:336-343`) — is **kept verbatim** (ARCHITECTURE Pattern 2 invariant 2).
- `variants.test.mjs:346-352` — "single-page themes render no badge anchor" **inverts**: single-page entry now renders exactly one card variants anchor with visible `1 page` and singular `aria-label`, still never the text `1 pages`, and the `.card-main` hash link stays. **Scoping warning:** after §2.4 the full document contains the folder's `variants.html` href **twice** (card + noscript) — count assertions must slice the card region (e.g. between the card's `data-folder` start and its `</article>`, or the `<main id="grid">` block) and the `<noscript>` block separately, or assert per-slice counts explicitly. A naive whole-document `countOf(href) === 1` successor would fail against correct output.
- `variants.test.mjs:354-368` — "exactly the three multi-page folders" **inverts** to the CATL-20 invariant: card-region `*/variants.html` hrefs == the 21 live folders' hrefs, each once — strongest form is set-equality against the `expectedArtifacts` variants paths this file already builds from the real manifest (`:61-76`, live predicate at `:65`), plus seed folder (`abstract_brutalist_ui`, derived from the manifest, not hard-coded) absent from both card and noscript slices. The negative assertion `!html.includes('href="gundam_ui/variants.html"')` (`:359`) is retired with its positive successor (gundam present exactly once per slice).
- `render.test.mjs` additions (no existing pin retires): hero nav contains `href="components.html">Component index<` and `href="#grid">Browse themes<` **after** the "Seeds & reference index" anchor and in that order, with no count in either label; extend the noscript test (`:68-79`) to assert the `Variants` link + `aria-label` alongside the retained per-page links; extend the seed test (`:44-50`) to assert no `seed_ui/variants.html` anywhere; synthetic empty-manifest render asserts both hero hrefs present and zero `class="variants"` anchors (UI-SPEC empty row).
- Escaping successor (cheap, in-repo precedent `render.test.mjs:88-92`): a title containing `"` rendered into `aria-label` must appear `&quot;`-escaped with no attribute breakout — `esc()` at `render.mjs:15-22` already escapes `&<>"'`; the card anchor interpolates title/folder only through `esc()` (§2).

Nothing in `artifacts.test.mjs` changes: the expected-set/registry pins (`:94-128`) are unaffected because no artifact, path, or render signature moves — the strongest set-equality successor lives in `variants.test.mjs` where the badge pins already are.

## 5. Byte-gate expectations

Record SHA-256 (`Get-FileHash`, per STATE.md Windows tooling note — never bare `git hash-object` on this machine) for `components.json`, `catalogue.json`, `components.html` before regenerating. After the §2 edits, `generate --check` must name **exactly `index.html` stale** and nothing else (tracer proof). Run `node scripts/catalog.mjs generate` once; then review `git diff index.html` hunk-by-hunk — permitted hunks only:
- the `.variants` CSS rule lines,
- the two appended hero anchors,
- 21 card-meta lines (18 gain an anchor line, 3 change: `aria-label` added; visible text unchanged),
- 21 noscript row lines (Variants link inserted; page/README links unchanged).

Forbidden in the diff: the baked `catalogue-data` JSON line, every `CLIENT_JS` line (viewer/router/search behaviour frozen — PITFALLS P6/P13), toolbar/viewer markup, and any other artifact (`components.json`, `catalogue.json`, `components.html`, all 21 `variants.html` byte-identical — hashes + `git status` prove it). A second `generate` is byte-identical (determinism); `--check` clean; `validate --strict` green; full suite ≥153 green. HTTP runtime proof (§3) runs last, over the regenerated committed bytes.

## Validation Architecture

Nyquist validation is disabled in config (`nyquist_validation_enabled: false` in init), so no VALIDATION.md is authored. The phase's test strategy is the `node:test` succession map in §4 plus the byte gate in §5 plus the D-05 runtime HTTP proof in §3 — all stock Node / real-browser, no new harness committed (the throwaway HTTP server lives under `%TEMP%\opencode\`, never in the repo).

## Edge probe (spec-less fallback §7.95 — no SPEC.md; UI-SPEC carries `## UI Considerations`)

Deterministic edge probe run 2026-12-07 over CATL-19/CATL-20 texts: 8 applicable edges, all `unresolved` by the engine. Planner resolutions (substance from CONTEXT/UI-SPEC, recorded as plan assumptions, never silently dropped):
- CATL-19 empty → zero live entries: no card/noscript anchors (live filter `:109`); both hero anchors still render as unconditional template literals (UI-SPEC empty row); synthetic empty-manifest assertion pins it.
- CATL-19 encoding → hero labels/hrefs are ASCII literals; all interpolated strings (folder, title) pass `esc()` (`:15-22`); byte equality is `generate --check`'s buffer compare.
- CATL-20 boundary → `pages.length === 1` → `1 page`; `> 1` → `{N} pages`; `0` unreachable for cards (filter requires `> 0`); pinned by synthetic 1-page and 3-page fixtures + real-manifest distribution (18/2/1).
- CATL-20 adjacency → anchor is a sibling immediately after `.card-main` closes, inside `.card-meta`; never merges into or nests inside the main link; per-card slice assertions pin separation.
- CATL-20 empty → zero live → zero anchors in both slices (same synthetic as CATL-19 empty).
- CATL-20 encoding → folder/title interpolated only via `esc()` into `href`/`aria-label` attributes; quote-bearing title successor test (§4).
- CATL-20 ordering → card order remains the existing manifest-order sort (`:110`); anchors follow their cards; set-equality test compares sorted href sets while per-card slice assertions pin each anchor to its own card.
- CATL-20 precision → label count is the integer `pages.length` of the entry's pages array; no rounding, no derived arithmetic.

UI-SPEC `## UI Considerations` (19 considerations consolidated into 8 rows, all resolved explicit) lifts into plan `must_haves.truths`: empty, loading, error, populated, partial, overflow, zero-one-many, long-text — each row's resolution is already the §2 design (e.g. partial: anchor unconditional per live card, no tier; overflow: both slots already `flex-wrap: wrap`; error: no in-page surface, targets resolve by construction, `#grid` degrades viewer-closed).

## Risks

- **P6 (router copy-paste/collision):** any `CLIENT_JS` touch-up "to support" `#grid` risks the viewer/hash grammar. Mitigated by the freeze: production diff cannot include `CLIENT_JS` lines (§5 forbids them), and §3 proves behaviour at runtime instead.
- **P7 (dead/arbitrary hero landing):** mitigated by D-01/D-05 — honest "Browse themes" → `#grid`, no new artifact, no arbitrary theme, no root-absolute href; "Component index" label verified against the destination H1.
- **P8 (card anchor rules):** nesting, seed 404, "1 pages", indistinguishable links, forgotten noscript twin — each has a named successor assertion in §4; target safety is by shared-predicate construction (§1).
- **P13 (byte confinement/test churn):** mitigated by §5 hunk discipline + §4 succession (suite ≥153, no pin deleted without its successor; the double-count scoping trap in §4 is the easiest way to write a red successor against correct output — slice first).

## RESEARCH COMPLETE
