# Pitfalls Research

**Domain:** Extending a zero-dependency, deterministically generated static design catalogue (GitHub Pages, no build step) with (a) an "Upcoming themes" shelf backed by a new planned-themes data source, (b) 17 new single-file HTML mockups promoted into the live catalogue, and (c) a promotion workflow that drains the shelf.
**Project:** kracked_designs — v2.3 Theme Expansion
**Researched:** 2026-12-10
**Confidence:** HIGH for repo-integration claims (every count, gate, pin and file reference below was inspected in this tree). MEDIUM for page-weight/bandwidth magnitudes (derived from the current measured weights, not re-measured in a browser).

> **How to read the phase column.** v2.3 phases are not planned yet. Each pitfall maps to one of four proposed phase themes the roadmap can group however it likes:
> **P-SHELF** planned-themes data source, drift guards, root shelf, generated `upcoming.html`, artifact registration · **P-AUTHOR** the 17 mockups + house READMEs authored in waves · **P-CATALOG** promotion (manifest entry, `themes.json` tokens/effects, seed promotion, regeneration, envelope counts) · **P-GATE** validation discipline, count-pin sweep, byte-baseline re-record, browser UAT, acceptance.

---

## The milestone's arithmetic (write it down before starting)

Almost every pitfall below is a count that silently disagrees with another count. The expected shape at v2.3 close, derived from the current tree (38 listed themes; seed promoted; one page per new theme):

| Thing | Now | At v2.3 close | Where it is pinned or consumed |
|-------|-----|---------------|-------------------------------|
| `mockups.json` entries | 22 (21 live + 1 seed) | 38 (all live, 0 seeds) | `manifest.test.mjs:58`, `catalogue.test.mjs:84` |
| Pages | 25 | 42 | `catalogue.test.mjs:84` |
| `themes.json` themes | 21 | 38 | `themes.data.test.mjs:33`, `themes.test.mjs:579` |
| `variants.html` artifacts | 21 | 38 | `variants.test.mjs:70-84` |
| Generated artifacts | 26 | 44 (+17 variants, +`upcoming.html`) | `byte-baseline.test.mjs:113`, `page-effects.test.mjs:371` |
| HTML artifacts | 24 | 42 | `byte-baseline.test.mjs:114`, `artifacts.test.mjs:353` |
| Recorded baseline paths | 24 | 24–41 depending on new-artifact policy | `byte-baseline.test.mjs:76` |
| READMEs baked into root `index.html` | 23 | 40 | `render.test.mjs:181` |
| READMEs baked into `components.html` | 21 | 38 | `artifacts.test.mjs:365` |
| Committed markdown files | 23 | 40 | `markdown-corpus.test.mjs:48` |
| Component records | 244 | 244 + new | `components.test.mjs:453`, `catalogue.test.mjs` cross-artifact pin |
| `themes.json` CSS blocks (`:root` + per theme) | 22 | 39 | `themes.test.mjs:737` |
| Theme-preview `<option>`/blocks | 21 | 38 | `theme-preview.test.mjs:755` |

Multi-page themes add pages and catalogue entries without adding variants artifacts. Decide the exact target numbers at roadmap time and put the table in the milestone plan; a half-updated table is how drift starts.

---

## Critical Pitfalls

### C1: "Planned" becomes a second source of truth that drifts from the manifest, the disk and `themes.json`

**What goes wrong:**
The planned list lives in a new file (`planned-themes.json` or similar). Nothing in the existing validator knows about it, so four independent statements of "which themes exist" can disagree: the planned file, `mockups.json`, the actual `*_ui/` folders on disk, and `themes.json`. Concrete failures:
- A theme is promoted (manifest entry + folder) but its planned entry is not deleted → it renders twice: as a live card and as an upcoming card. The shelf count says 17 while only 16 remain.
- A planned id is mistyped (`submarine_sonar` instead of `submarine_sonar_ui`, or `system-7_ui`) → `FOLDER_RE` (`scripts/lib/validate.mjs:20`) will reject the folder later, but the planned card is silently accepted today.
- A planned id is edited after its folder exists → the folder is now unlisted (`CHK-03-unlisted-folder`) or, worse, a duplicate concept exists under two names.
- Someone pre-stages a planned theme's tokens in `themes.json` → `THEME-02-theme-set-mismatch` ("extra theme") fails `validate --strict` (see C3).
- The seed is listed both as a manifest seed and in the planned file → duplicate shelf card alongside the existing seed note (`render.mjs:131-135`).

**Why it happens:**
Planned themes are "just data" and feel like a UI concern, so they bypass the manifest discipline that everything else obeys. The shelf is also the only place where "not yet real" entries exist, so no existing code path validates them.

**How to avoid:**
- One root-level source (`planned-themes.json`, next to `mockups.json`), loaded by a small pure module with shape validation: unique ids, `FOLDER_RE`-valid ids, string title/concept, valid hex palette, explicit array order.
- Shelf = planned entries **plus** manifest seeds, merged by id with the seed winning (or excluded from the planned file entirely). Deduplicate in one function used by both the root shelf and `upcoming.html`.
- Add `validate --strict` checks with named codes, e.g. `PLAN-01-duplicate-id`, `PLAN-02-live-collision` (planned id is a live folder), `PLAN-03-folder-exists` (a `_ui` folder exists on disk for a planned id), `PLAN-04-invalid-id`, `PLAN-05-theme-entry` (planned id appears in `themes.json`). The milestone's headline guard `planned ∩ live = ∅` should be an enforced check, not a convention.
- Promotion is one atomic edit: delete the planned entry, flip/insert the manifest entry, add the theme tokens. A promotion script (stock Node) that does all three and then runs `validate --strict` + `generate --check` is the cheapest guarantee.

**Warning signs:**
The shelf's remaining count plus the live grid count does not equal 38; the same title appears in both places; `abstract_brutalist_ui` appears twice; a planned entry names a folder that already exists; `themes.json` has an entry for a theme with no live folder.

**Phase to address:**
P-SHELF (source + guards), enforced again in P-CATALOG (each promotion).

---

### C2: Pre-staging the 16 planned themes as manifest seeds (or inventing a `planned` status) breaks the seed contract and the frozen public envelope

**What goes wrong:**
The tempting shortcut is to add all planned concepts to `mockups.json` as `status: "seed"` so one data source feeds everything. That violates existing rules:
- `CHK-03-seed-empty` (`validate.mjs:121-130`) fails any seed with zero references. All 16 would need real reference material on disk, or the gate is red.
- Any listed reference must exist (`CHK-02-pending-reference`), so committing placeholder paths fails.
- `catalogue.json` would publish 16 placeholder entries: `counts.entries` 38, `counts.seeds` 17 (`scripts/lib/catalogue.mjs:77-89`). The public envelope's *values* are not frozen, but you would be advertising concepts as catalogue entries with `url: null`, and every consumer sees them.
- Adding a new `status: "planned"` is worse: `STATUSES` is `['live','draft','seed']` (`manifest.mjs:21`), the status is projected verbatim into the frozen `catalogue.json` 1.1 entries, and `liveThemeMockups`/`renderCatalogue` filter only on `seed` (`themes.mjs:1087-1096`, `render.mjs:111-114`), so a `planned` entry would leak into the live grid or the theme-set check.
- A seed with pages is a shape oddity: the defaults check only tolerates zero pages for seeds (`manifest.mjs:141-143`), and a seed with pages still gets no variants and no theme block.

**Why it happens:**
"Seed" already means "theme without a mockup", which sounds exactly like "planned". The difference is that a seed is reference material awaiting a design, and it is already visible in the public catalogue.

**How to avoid:**
- Keep the 16 planned concepts out of `mockups.json`; only the existing `abstract_brutalist_ui` seed stays there. Add a theme to the manifest at promotion only (status `live`, pages, README, theme entry together).
- If a planned concept needs committed reference material early, put it in `references/` (or a plain folder not ending `_ui`) until the mockup exists, or deliberately create a seed with real references and accept the public-envelope change in writing.
- Never extend `STATUSES` for a shelf concept.

**Warning signs:**
`catalogue.json` shows `seeds: 17`; `CHK-03-seed-empty` names a theme with no references; a seed appears in the theme-preview; `themes.json` "missing" errors for seeds.

**Phase to address:**
P-SHELF (data-source design); P-CATALOG (promotion).

---

### C3: `themes.json` is used to pre-stage or describe planned themes

**What goes wrong:**
`validateThemeFile` enforces **exact** coverage of catalogue-visible folders (`themes.mjs:1132-1168`, `THEME-02`): an entry for a planned theme is an "extra theme" error, a missing entry for a promoted theme is a "missing theme" error. `validateThemeShape` also allows exactly `defaultTheme` and `themes` at the top level (`THEME_FILE_KEYS`, `themes.mjs:1098`), so a `"planned": {...}` key in `themes.json` fails `theme-schema`. And `pageTheme(themeFile, key)` returns the **default** theme for an unknown key instead of throwing (`themes.mjs:1286-1290`) — so a planned card that asks the engine for its tokens silently renders `imperial_ui` colours, not an error.

**Why it happens:**
`themes.json` is the obvious place for palettes, and the preview is the obvious place to show a "coming soon" swatch. But it is a live-only data file by contract.

**How to avoid:**
- Planned themes carry their own small palette/preview metadata in the planned source; never read `themes.json` for a non-live key.
- If a planned card needs a themed surface, render it with the page's default theme block (no `data-theme`), never with a planned key.
- Add a unit test: for every planned id, `pageTheme(themeFile, id)` must not be relied on (or explicitly assert the id is absent from `themes.json`).

**Warning signs:**
A planned card shows imperial red/yellow; `THEME-02` "extra theme" on `submarine_sonar_ui`; a `planned` key rejected by `theme-schema`.

**Phase to address:**
P-SHELF; re-checked in P-CATALOG.

---

### C4: The new generated page is invisible to the artifact registry and the loose-root check

**What goes wrong:**
`upcoming.html` is a generated root page, but two hard-coded mechanisms must learn about it:
- `ROOT_GENERATED_NAMES` (`artifacts.mjs:29-35`) drives the orphan scan. Miss it and `generate --check` reports `upcoming.html` as **orphaned** even though it is correct on disk. Add it to the expected map but forget to render it and it is **missing**. Both are gate failures.
- `checkCoverage` (`validate.mjs:136-164`) treats any root `.html` without the generator's `GENERATED_MARK` in its first 2048 characters as a loose mockup: `CHK-03-pending-move`. A hand-rolled `upcoming.html` that omits the marker comment fails validation even when it is generated correctly.
- It also needs a page theme (`renderPageThemeCss`), the shared reader chrome only if it links markdown, and a place in the small-link distribution pin ("exactly one occurrence reaches each of the 24 artifacts" becomes 25+).

**Why it happens:**
The registry is an explicit list, not a discovery mechanism (deliberately: "never recurses and never globs", `artifacts.mjs:12-14`). New pages are the one thing it cannot infer.

**How to avoid:**
- Register `upcoming.html` in `ROOT_GENERATED_NAMES` and in `expectedArtifacts` in the same commit that first writes it.
- Reuse the generated-page shell so `GENERATED_MARK` is emitted near the top (as `render.mjs:156` does).
- Decide its page theme explicitly (keyless → default theme, like root/components).
- Update every artifact-count pin in the same commit (C5), including the successor-pins test and the small-link distribution test.

**Warning signs:**
`generate --check` names `upcoming.html` as orphaned; `validate` names it `CHK-03-pending-move`; the page renders but has no theme block; the artifact count is 27 with 26 passing.

**Phase to address:**
P-SHELF.

---

### C5: A blind count sweep across ~20 test files weakens the suite exactly when it matters

**What goes wrong:**
The current counts are pinned literally in many places, e.g. `byte-baseline.test.mjs:76,113-122`, `variants.test.mjs:70,75,493,507-508,650`, `artifacts.test.mjs:353,362,365`, `reader.test.mjs:855`, `markdown-corpus.test.mjs:48`, `manifest.test.mjs:58,121`, `catalogue.test.mjs:84`, `components.test.mjs:452-455,626,635,758,1060`, `themes.data.test.mjs:33`, `themes.test.mjs:579,673,737`, `theme-preview.test.mjs:755,633`, `render.test.mjs:181,239`, `page-effects.test.mjs:269,296,371`, `effects.safety.test.mjs:113`. Adding 17 themes makes most of them fail at once. The tempting fix is a global `21 → 38`, `26 → 44`, `24 → 42` replace, or deleting the assertion.

**Why it happens:**
The pins served as regression alarms for a fixed corpus; they were never written to be parameterised. A mass failure looks like noise, not signal.

**How to avoid:**
- Treat the sweep as a planned task: enumerate every failing pin in one table (file:line, old value, new value, why), then update each deliberately.
- Where a pin can be derived (e.g. `liveThemes.length`, `expectedArtifacts(...).length`), prefer deriving it so the next milestone does not repeat the sweep; where it must stay literal, keep it literal.
- Never delete an assertion to go green; if a pin is obsolete because the premise changed (e.g. `abstract_brutalist_ui` is now live), rewrite it to assert the new truth (`themes.data.test.mjs:43` must flip, `variants.test.mjs:84` must flip).
- Run the full suite after each authoring wave, not once at the end, so a broken pin is attributable to one theme.

**Warning signs:**
A commit that changes 60 numeric literals; a test whose assertion became `assert.ok(x.length)`; a deleted test named after a count; the suite green while the artifact count is wrong.

**Phase to address:**
P-GATE (start early, before the first new theme lands) and every wave.

---

### C6: Byte-baseline churn is misread as regression, and the index exception mechanism breaks

**What goes wrong:**
The byte baseline (`scripts/lib/byte-baseline.test.mjs` + `scripts/lib/fixtures/artifact-baseline.json`) is a regression alarm over the *pre-existing* artifacts, but v2.3 necessarily changes several of them: `catalogue.json`, `components.json` and `components.html` grow with 17 entries/components, `index.html` gains the shelf and cards, `theme-preview.html` gains 38 blocks, and 38 variants pages exist. Specific traps:
- The recorder asserts `baselinePaths.length === 24` (`byte-baseline.test.mjs:76`); with new variants it is 41 unless new artifacts are classified as new.
- The successor-pins test asserts exactly 26 artifacts and `newArtifacts` deep-equals `['theme-preview.html']` (`:113-122`).
- The `index.html` exception is a **single** hunk (`INDEX_HUNK`, the theme-preview hero link, `:48`). If the shelf adds a hero link or a grid section, index differs by two hunks; `index.replace(INDEX_HUNK,'')` no longer reconstructs the recorded baseline, so the exception test (`:176-184`) can never pass, even after a re-record, until the exception mechanism itself changes.
- The habit from every previous milestone — "both JSON envelopes byte-identical" as the regression proof (`byte-baseline.test.mjs:3-16`, PROJECT.md v2.2) — is no longer true. A reviewer who treats a changed `catalogue.json` hash as a failure will block a correct milestone; a reviewer who shrugs at it loses the alarm.
- Re-recording mid-wave means several records in one milestone; the discipline is exactly one attributed re-record at the end.

**Why it happens:**
The baseline was designed for milestones that add behaviour without adding catalogue entries. v2.3 is the first milestone whose whole point is new entries, so the baseline's premises move.

**How to avoid:**
- Before authoring, write the attribution table: which artifacts *must* change and why (`catalogue.json` data, `components.json` records, `components.html`, `index.html` shelf, theme-preview blocks, 17 new variants), and which *must not* (the 21 existing `variants.html` should stay byte-identical if the shared renderer is untouched).
- Classify new variants and `upcoming.html` as **new artifacts** (like theme-preview) rather than re-recording them into the baseline; keep the original 24 paths as the regression proof, and re-record only the 3 root artifacts that genuinely changed plus the index exception. If the team prefers to baseline everything, say so explicitly and record 41 paths.
- Decide the `index.html` exception policy up front: extend it to an ordered hunk list, or record index normally and retire the exception. Do not discover this at re-record time.
- Keep `generate --check` green after every wave; run the baseline test only at acceptance (documented exclusion), then one `KD_RECORD_BASELINE=1` run, then review the diff against the pre-written table.
- Replace the "JSONs byte-identical" proof with "JSON schemaVersion unchanged + shape tests green + every changed hash attributed".

**Warning signs:**
Two baseline records in one milestone; a hash changed with no entry in the attribution table; someone edits `INDEX_HUNK` to make the test pass; `catalogue.json` hash change treated as a bug; the 21 old variants pages changed because a shared module was edited.

**Phase to address:**
P-GATE (policy + table), P-CATALOG (expected deltas), final re-record at acceptance.

---

### C7: Contrast failures at scale — the 8-pair matrix, the composited overlay gate and light themes

**What goes wrong:**
Every new theme must pass two independent contrast gates with zero exemptions:
1. **Token matrix** (`MATRIX`, `themes.mjs:306-315`): 8 pairs at their role thresholds. The classic failures are `muted-on-surface` (4.5), `label-on-accent` (background as text on accent, 4.5), `border-on-background` (3) and `focus-on-background` (3). Light, warm themes are the risky ones (`art_deco` gold on cream, `steampunk` sepia, `botanical` green on paper, `watchmaker` brass, `system7` grey, `coffee_bar` brown, `bookshop` paper): a pleasant mid-tone muted text on a tinted surface lands at 3.5–4.2:1 all the time, and a bright accent with a light background makes `label-on-accent` fail hard.
2. **Composited worst case** (`effects.safety.test.mjs:113-145`): each theme's authored effects (scanlines, bloom, grain, vignette, curvature) are composited in every subset over each pair's background, and the test asserts the failure set is **exactly** the recorded residual (currently one entry: `first_order_ui/label-on-accent 4.43`). A new theme that passes the plain matrix at 4.6:1 can still fail at 4.2:1 once its scanlines and vignette are composited. The assertion is bidirectional: a new failure fails, and a changed recorded residual fails.

**Why it happens:**
Tokens are authored by eye for the mockup's look, and effects are authored separately for its material language. Both individually reasonable, together below AA. Also `CONTRAST_EXEMPTIONS` is deliberately empty and described as a shrinking budget (`themes.mjs:317-323`) — the temptation when one theme fails is to add an exemption.

**How to avoid:**
- Author tokens with margin: aim ≥5:1 for the four body pairs and ≥3.5:1 for the UI/focus pairs *before* effects, not 4.51.
- Validate each theme as it lands (`node scripts/catalog.mjs validate --strict` and `node --test scripts/lib/effects.safety.test.mjs`), never 17 at the end.
- Author effects after the token set passes; if the composited gate fails, reduce that theme's effect strengths (they are capped anyway) rather than changing the threshold or adding an exemption.
- Keep `label-on-accent` in mind when choosing the accent: it is the pair that already carries the one recorded residual.
- Keep the zero-exemption rule; if a new residual is genuinely unavoidable, it must be recorded with explicit sign-off exactly like the existing one, never silently exempted.

**Warning signs:**
A theme passing at 4.52:1; `THEME-03-contrast-fail` appearing only after effects are authored; a proposed edit to `CONTRAST_EXEMPTIONS`; a light theme whose muted text is the same hex as the background mixed 30%.

**Phase to address:**
P-AUTHOR (per theme) and P-GATE (final sweep).

---

### C8: README / prompt / manifest drift across 17 new folders

**What goes wrong:**
`validate --strict` enforces a tight relationship between each README and `mockups.json` (`validate.mjs:331-400`):
- **Prompt equality:** the README's prompt is extracted with `/^>\s*"(.+?)"\s*$/m` (`:403-407`) and compared to the manifest prompt after normalisation. A **multi-line blockquote** prompt captures only its first line → `DOCS-01-prompt-mismatch`. A prompt containing a newline in `mockups.json` is unrepresentable. `catalog.mjs add` already refuses multi-line prompts, but hand-edits can bypass it.
- **Silent escape:** if the line uses curly quotes (“…”) or no quotes, `extractQuotedPrompt` returns `null` and the mismatch check is **skipped** (`:376`) — a validation hole that looks green while the README advertises different text. Ensure ASCII quotes and one line.
- **Reconstructed marker:** `⚠️ **Reconstructed prompt**` must be present iff `prompt_reconstructed` is true (`:355-374`). The 17 new prompts are authored now (verbatim, `false`); copying an old README or scaffold can carry the marker → `DOCS-01-prompt-mislabeled`.
- **House sections:** Original Prompt, Design Language, Visual & Material Translation, Key Features & Isolated UI Components, Reference Material, Files (`:322-329`). Reference Material is required even when there are no references.
- **CMP discipline:** duplicate CMP token within a theme is an error (`COMPONENT-01`), an unparseable row is an error (`COMPONENT-02`), and candidate rows that parse to zero records are an error (`COMPONENT-03`). Copy-paste between themes commonly repeats `CMP-01`.
- **Dead links:** every backticked filename and markdown link must resolve relative to the theme folder (`CHK-05`). A backticked `mockup.html`, a future screenshot name, or a reference file not yet committed fails.
- **Encoding:** `CHK-06-encoding` fails non-UTF-8 files; PowerShell redirection/`Set-Content` is a common way to produce UTF-16 or a BOM. `.planning` is excluded from this scan, theme folders are not.
- **Scaffold residue:** any `TODO(author):` left in a README is a warning, and `--strict` treats warnings as errors (`DOCS-02`).

**Why it happens:**
17 folders authored in sequence invite template copy-paste: the prompt is edited in one place but not the other, the marker is inherited, CMP numbering restarts, and a filename is mentioned before it exists.

**How to avoid:**
- Use `node scripts/catalog.mjs add` + `scaffold` per theme (validate-before-write, atomic) instead of hand-writing manifest entries and skeletons; fill the `TODO(author):` holes and nothing else.
- Author the prompt once, single-line, ASCII quotes, and paste the identical string into both `mockups.json` and the README blockquote.
- Validate per theme, immediately: `node scripts/catalog.mjs validate --strict` plus a targeted test if one exists.
- Consider strengthening `extractQuotedPrompt` so a missing quoted prompt is an error for non-seed themes (the current silent skip is exactly the wrong default for a milestone adding 17 prompts).
- Keep reference filenames space-free (markdown link parsing stops at whitespace, `validate.mjs:232`).
- Write files with the editor/Node, not PowerShell redirection.

**Warning signs:**
`DOCS-01-prompt-mismatch` on one theme; a README with no quoted prompt at all; the reconstructed marker on a verbatim theme; duplicate `CMP-01`; `CHK-05-backticked-path` naming a file that will exist "later"; `TODO(author):` surviving to the gate.

**Phase to address:**
P-AUTHOR (per theme), P-GATE (strict sweep).

---

### C9: Promotion is not atomic, and the seed's promotion is not like the others

**What goes wrong:**
A promotion touches five things: the planned source (remove), the folder (`index.html`, `README.md`), `mockups.json` (status/pages/entry), `themes.json` (10 tokens + effects), and the generated artifacts. Any subset fails a different gate: folder without manifest → `CHK-03-unlisted-folder`; live manifest without README → `DOCS-01-missing-readme`; live without theme → `THEME-02` missing; theme without live → `THEME-02` extra; planned entry left → duplicate shelf card; generated files not re-run → `generate --check` stale (and `validate` does **not** check artifacts, so a phase can close green while the site is stale).
`abstract_brutalist_ui` is special: it is currently `status: "seed"` with `order: 22`, references, no README (seeds are skipped by docs checks), no theme entry and no variants. Promotion must add a full house README, flip status, keep its references valid, add its theme tokens, and it drains from the shelf automatically through the seed merge. Listing it separately in the planned file as well creates the duplicate.

**Why it happens:**
Each step is individually validated, so a partial promotion looks "almost done"; and `validate` without `generate --check` hides the artifact half.

**How to avoid:**
- A promotion checklist (or script) per theme: planned removal → folder files → manifest → `themes.json` → `generate` → `generate --check` → `validate --strict` → `node --test`.
- One commit per theme (or per wave), so a bad promotion is revertible.
- Treat the seed as the pilot promotion: it exercises the README-from-scratch, theme-entry and shelf-drain paths before the 16.
- Run `generate --check` at every phase close, not only at acceptance.

**Warning signs:**
`themes.json` "missing" and "extra" errors in the same run (a rename/half move); a variants page for a theme the grid does not show; the shelf count not decreasing after a mockup lands; `generate --check` stale at phase close.

**Phase to address:**
P-CATALOG.

---

### C10: Quality collapse across 17 themes authored in one milestone

**What goes wrong:**
Seventeen themes by one author in one milestone converge: the same JetBrains Mono / Space Grotesk pairing, the same neon-on-dark or warm-paper palette, the same dashboard skeleton, the same three interaction patterns, prompts that are near-copies, and CMP lists that repeat across themes. The existing spread gate is only **minima** (`themes.data.test.mjs:57-90`: ≥1 light, ≥2 dark, ≥3 radius values, ≥3 sans leads, ≥2 mono leads) and the only sameness pin is exact token identity (`:102-107`). Adding 17 themes can only raise minima, so the gate provides **zero** protection against the new themes all looking alike. Review fatigue compounds it: if UI/code review is deferred to the end, a systemic flaw repeats 17 times.

**Why it happens:**
Batch authoring rewards reuse, and each individual theme looks acceptable in isolation. Sameness is only visible side by side.

**How to avoid:**
- Author in waves of 3–4, each wave closing with `validate --strict`, `generate --check`, the full test suite and a browser look at desktop + mobile.
- Force variety as data in the wave plan: a consumer/enterprise split, a declared light/dark intent per theme, a distinct lead font pair, a distinct effect signature (flat is allowed, but not all flat), a distinct layout skeleton.
- Write the one-line design thesis and material language in the README **before** the HTML; if the thesis is the same as an existing theme, change the theme.
- Review one complete theme as the wave template before mass-authoring, and run a UI review per wave, not per milestone.
- Keep prompts honestly distinct and check title/subtitle/prompt against the existing corpus.
- One theme per commit keeps a weak theme revertible without losing the wave.

**Warning signs:**
Two new themes share a lead font and palette family; the prompts differ by one word; a wave produces no new tag; all 17 are enterprise; every theme has the same `CMP-01..05` structure; the author cannot state a theme's thesis in one sentence.

**Phase to address:**
P-AUTHOR (wave structure), P-GATE (per-wave review).

---

### C11: Page weight and bandwidth regress quietly

**What goes wrong:**
- Root `index.html` currently bakes 23 READMEs at 437,866 B (PROJECT.md). With 38 themes it bakes 40 → roughly +200–300 KB (MEDIUM estimate), plus 17 more card prompts in the baked JSON. `components.html` grows similarly, and `theme-preview.html` grows from 21 to 38 complete theme blocks.
- Each viewer iframe load of a new mockup pulls the Tailwind Play CDN (~400 KB) and 3–6 Google Font families; the CDN is cached per origin, but the first load of each theme on mobile is heavy, and the Pages soft bandwidth limit is 100 GB/month.
- New reference media for 17 themes adds to a repo already at ~119 MB (105 MB references), against the 1 GB Pages limit.
- The upcoming shelf must stay iframe-free; if someone gives each planned card a live preview, the N-iframe mistake returns (one Tailwind load per planned card).

**Why it happens:**
Each addition is small; the aggregate is invisible until measured. No test budgets page weight (by design: `generate --check` pins bytes, but only after the fact).

**How to avoid:**
- Measure root/components/theme-preview/upcoming sizes at each wave and record them in the wave summary; treat a large jump as a design question (README length, per-card data, duplicated CSS).
- Keep the shelf static (no iframes, no live preview).
- Keep new mockups self-contained but lean: reuse a small font palette, avoid embedding large base64 images (the CHK-04 self-containment rule encourages base64, which is exactly how mockups bloat), and prefer CSS-drawn visuals like the existing corpus.
- Commit only compressed reference clips; keep originals gitignored (`references/INDEX.md` discipline).
- Keep the viewer's lazy single-iframe behaviour intact.

**Warning signs:**
Root page > ~700 KB; a mockup > ~150 KB; a wave adds tens of MB of references; planned shelf cards contain iframes; mobile scroll jank.

**Phase to address:**
P-AUTHOR (per wave measurement), P-SHELF (shelf weight), P-GATE (final record).

---

### C12: Planned data lives under `.planning/` (or is fetched at runtime)

**What goes wrong:**
`.planning/` is publicly served under `.nojekyll` (accepted by design, disallowed only by `robots.txt`). Putting the planned-themes source there has real consequences:
- The machine surface is invisible to crawlers that honour `robots.txt`, which contradicts the project's AI-consumability goal.
- `CHK-06-encoding` explicitly skips `.planning` (`validate.mjs:299`), so a UTF-16/BOM planned file passes validation and then produces mojibake in `upcoming.html`.
- If the source is ever excluded from Pages (a future cleanup), a runtime fetch breaks; and a runtime `fetch()` of a local JSON already fails under `file://`, the reason the catalogue bakes its data.
- Planning docs describe the 17 designs before they ship; that is accepted, but the planned *data* is a product surface and deserves the same public, validated treatment as `mockups.json`.

**Why it happens:**
The list was born in planning conversations, and `.planning/` feels like its natural home.

**How to avoid:**
- Put `planned-themes.json` at the repo root and bake it into both the shelf and `upcoming.html` at generate time (no runtime fetch).
- Validate it with the same strictness as `mockups.json` (shape module + `validate --strict` codes + unit tests).
- Keep `.planning/` for process documents only; no secret-bearing file anywhere (`git.env` stays gitignored).
- If planned themes are a machine surface, list them in `llms.txt` (and add the link only after the target exists, or `CHK-09-llms-link` fails).

**Warning signs:**
`fetch('.planning/planned-themes.json')`; the shelf empty under `file://`; a planned file in UTF-16 that validate never saw; robots-blocked data.

**Phase to address:**
P-SHELF.

---

## Moderate Pitfalls

### M1: `order` collisions and sort divergence

**What goes wrong:** `order` is validated as a number but **not** as unique (`manifest.mjs:118-120`). `renderCatalogue` sorts by order only (stable, manifest array order on ties) while `liveThemeMockups` sorts by order then folder (`themes.mjs:1087-1091`). With duplicate orders, `index.html`, `catalogue.json` and `theme-preview.html` can disagree on theme order. Manual promotion of 17 entries is exactly when duplicate orders appear (e.g. the seed keeps 22 while two new themes both get 22 or 23).
**How to avoid:** assign orders explicitly at promotion (`add` defaults to max+1, `authoring.mjs:212-216`), and add a uniqueness check to the manifest validator or a strict-mode finding.
**Warning signs:** two cards swap position between the grid and the preview; `order: 22` twice.

### M2: The seed renders twice (seed note + planned card), or a planned card silently shows the default theme

**What goes wrong:** `renderCatalogue` already prints a seed note for `abstract_brutalist_ui` (`render.mjs:131-135`). A shelf that also renders manifest seeds duplicates it. And because `pageTheme` falls back to the default for unknown keys, a planned card keyed by its future theme silently renders `imperial_ui`.
**How to avoid:** one merge function, seed excluded from the planned file, and planned cards never keyed into the theme engine.
**Warning signs:** the same folder named twice on the root page; all planned cards look imperial.

### M3: Missing `data-component` hooks quietly degrade the component index

**What goes wrong:** The component index joins README `CMP-0N` tokens with HTML `data-component` hooks; gaps are recorded as `readme-only`/`html-only` statuses, not errors (`components.mjs`, pinned counts at `components.test.mjs:452-455`). Seventeen mockups without hooks keep `htmlHooks` at 21 and the "AI can isolate components" promise regresses invisibly.
**How to avoid:** make every new mockup ship hooks and aim for at least one `matched` record per theme; add a per-theme assertion or include the hook count in the wave checklist.
**Warning signs:** `htmlHooks` unchanged after a wave; a new theme is 100% `readme-only`.

### M4: Reference assets and README paths disagree

**What goes wrong:** Manifest `references` must exist (`CHK-02-pending-reference`), README backticked `theme/references/x` paths are checked from the repo root (`CHK-05b`), and `references/INDEX.md` is the house record. A file renamed on intake or a README mention of an uncommitted asset fails or drifts. Filenames with spaces break markdown link parsing.
**How to avoid:** commit the asset first, then the manifest entry and README reference, in the same commit; keep names space-free; update `references/INDEX.md`; remember the README Reference Material section is required even with no references.

### M5: Encoding, line endings and Windows tooling corrupt authored sources

**What goes wrong:** `.gitattributes` forces `eol=lf` for html/json/md (`*.ps1` is CRLF). A hand-saved CRLF `index.html` or `mockups.json` makes `generate --check` see LF-rendered vs CRLF-on-disk bytes, and baseline hashes flip. PowerShell 5.1 mangles quotes/`&&`/backticks in inline `node -e`, and `Set-Content` can emit BOM/UTF-16. `loadManifest` does not strip a BOM (unlike `loadThemes`, `themes.mjs:1182-1185`), so a BOM in `mockups.json` is a parse error.
**How to avoid:** write with the editor/Node, keep JSON/HTML LF and UTF-8 without BOM, and run non-trivial checks from a `.cjs` file in `%TEMP%\opencode\` per the state notes.

### M6: Editing a new mockup after promotion still churns generated artifacts

**What goes wrong:** Mockup HTML is not itself a generated artifact, so it feels safe to keep polishing after promotion. But `components.mjs` parses the HTML hooks, so adding/removing/renaming `data-component` after the baseline record changes `components.json` and `components.html` (and possibly `catalogue.json`'s `componentCount`). The baseline then fails for a reason nobody connected to the mockup edit.
**How to avoid:** declare a per-theme freeze point (after promotion + baseline record), and if hooks must change, re-run generate and attribute the delta.

### M7: The planned source is a second-class manifest with no schema or tests

**What goes wrong:** A hand-rolled JSON list validated only by the renderer: duplicate ids, invalid hex, missing fields, object-key ordering that changes output between edits, and no unit tests. It becomes the least trustworthy file in a repo whose identity is validated data.
**How to avoid:** a pure `planned.mjs` loader mirroring `manifest.mjs` (shape validation, POSIX/relative rules, unique ids), unit tests, and strict-mode findings.

### M8: `catalog.mjs add` does not do promotion, so 17 manifest entries are hand-edited

**What goes wrong:** `add` is for new themes/variant pages and refuses an existing folder/id (`authoring.mjs:269-271`); promotion of the seed is an edit to an existing entry. Hand-editing 17 entries is where `order` collisions, wrong `status`, missing `default: true`, and palette typos enter.
**How to avoid:** write a small `promote.mjs` (stock Node) or a documented manual checklist with validate-before-write, and run it per theme.

### M9: Tailwind Play CDN config order and version mixing in new mockups

**What goes wrong:** The Play CDN script is v3 (`cdn.tailwindcss.com`) and `tailwind.config = {...}` must run **after** it; a config block placed before the script is silently ignored and the theme renders unstyled. Mixing in v4's `@tailwindcss/browser` breaks `tailwind.config` syntax entirely. Existing mockups are frozen and must not be retro-edited.
**How to avoid:** copy the pattern from an existing mockup (script first, config after), keep v3 for consistency, and never "upgrade" the CDN in an existing mockup.

### M10: Hero-nav change breaks the baseline index exception

**What goes wrong:** Adding an "Upcoming" link to the hero nav adds a second delta to `index.html` beyond `INDEX_HUNK`, so the exception reconstruction can never pass (see C6).
**How to avoid:** decide deliberately: no hero link (the shelf is visible on the page anyway), or change the exception mechanism in the same phase.

---

## Minor Pitfalls

### N1: Stale prose counts in PROJECT.md / README / llms.txt
"21 themes", "26 artifacts", "244 components", "610 tests" appear in prose. Not gated, but they are the first thing a visitor reads. Update them at milestone close in one table-driven pass.

### N2: `upcoming.html` and `planned-themes.json` omitted from `llms.txt` / root README
If they are machine surfaces, document them; add the `llms.txt` link only after the file exists (`CHK-09-llms-link`).

### N3: Planned card links that 404
The shelf must not link `#/<planned>/index.html`, `variants.html` or a README before the folder exists. Use anchors within `upcoming.html` or plain text.

### N4: Filter scope confusion for the shelf
The root filter script toggles `.card` elements and counts them. If shelf cards reuse `.card`/`data-tags`, a tag filter hides planned cards and the count line lies (or tag facets double). Either give the shelf its own scope or deliberately integrate it and extend the baked data and count text.

### N5: `variants.html` label claims
A new theme with one page renders "1 page"; fine, but the `aria-label` and badge lines are pinned per live theme (`variants.test.mjs:507-508`). Verify per-theme output instead of assuming the template.

### N6: `defaultTheme` casually changed
`imperial_ui` is the explicit default, and `themes.data.test.mjs:92-94` pins it as dark and legible. Adding 17 themes is not a reason to change it; a change moves every keyless page's bytes and the preview's initial state.

### N7: Mockups diverge from the corpus's iframe-safe conventions
New mockups should keep zero `window.parent`/`top` access (currently 0 across the corpus; `CHK-04` warns), no `X-Frame-Options`, no localStorage/history assumptions (currently 0), and no relative assets (`CHK-04` error). The corpus-wide zeros are evidence worth preserving; a new mockup that breaks them also breaks embedded previews.

### N15: Test/generate runtime creep
The suite is 610 tests and the real-data tests re-render all artifacts; 17 more themes plus the baseline context make the suite noticeably slower. Keep the real-data tests cached (the baseline test already caches its context) and do not add per-theme browser tests to `node --test`.

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Planned list hand-validated only by the renderer | Ships the shelf fast | Becomes a second untrusted manifest; drift goes unnoticed | Never once the shelf is public |
| Converting every count pin to a derived value in one sweep | One less future sweep | Loses the literal alarm; a derivation bug hides | Only with a reviewed table per pin, never blanket |
| Adding a new `status: "planned"` to the manifest | One data source | Leaks into frozen `catalogue.json`; changes the live-set predicates | Never |
| Re-recording the whole baseline mid-wave | Green tests quickly | Multiple records, broken attribution, weakened alarm | Never; one attributed record at acceptance |
| Adding contrast exemptions for new themes | Gate goes green | The exemption budget grows; the gate stops meaning AA | Never without explicit human sign-off (the existing residual is the model) |
| Deferring all UI review/UAT to the last phase | Faster waves | A systemic flaw repeats 17 times; the last phase cannot fix it | Never with 17 authored themes |
| Putting the planned source under `.planning/` | No new root file | Robots-invisible, encoding-unchecked, fetch-fragile | Never for product data |
| Fetching planned data at runtime | No regeneration step | Breaks `file://`, offline and any future exclusion | Never; bake it like `gallery.js` was meant to be |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| New root generated page ↔ artifact registry | Write `upcoming.html` without adding it to `ROOT_GENERATED_NAMES` → `generate --check` calls it orphaned | Register it in the same commit as the first render |
| New root HTML ↔ loose-root check | Omit `GENERATED_MARK` from the first 2048 chars → `CHK-03-pending-move` | Reuse the generated-page shell with the marker comment |
| Planned source ↔ `themes.json` | Pre-stage planned tokens → `THEME-02` extra theme; add a `planned` key → `theme-schema` | Planned palettes live in the planned source; `themes.json` is live-only |
| Planned source ↔ manifest seed | List `abstract_brutalist_ui` in both → duplicate shelf card beside `render.mjs`'s seed note | Merge seeds from the manifest, or exclude the seed from the planned file |
| Planned id ↔ disk folder | Create the folder before the manifest entry → `CHK-03-unlisted-folder`; planned id collides with a live folder | Promotion is atomic; guard `planned ∩ live = ∅` and `planned ∩ diskFolders = ∅` |
| New mockup ↔ manifest | Folder on disk without entry, or entry without `index.html` | Add entry and folder in one step via `catalog.mjs add` |
| New README ↔ manifest prompt | Prompt edited in one place, multi-line, or curly-quoted (silently unchecked) | One line, ASCII quotes, identical string in both files |
| New README CMP rows ↔ HTML hooks | CMP ids duplicated or hooks omitted | Per-theme uniqueness check; ship `data-component` hooks that match |
| New references ↔ manifest/README | Asset not committed, or filename with spaces | Commit asset first, space-free names, update `references/INDEX.md` |
| New theme ↔ `themes.json` | Theme added to manifest without tokens (or tokens before promotion) | Add both in the promotion step; `THEME-02` catches either |
| Generated artifacts ↔ baseline | Treating any changed hash as a bug, or re-recording everything | Pre-written attribution table; classify new artifacts vs changed artifacts |
| `index.html` ↔ hero nav | New hero link breaks the single-hunk exception | Decide exception policy before adding links |
| `llms.txt` ↔ new pages | Link added before the page exists → `CHK-09-llms-link` | Generate first, then link |
| Counts ↔ tests | Global numeric replace | Per-pin table with reasons; rewrite obsolete premises instead of deleting |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Root page bakes every live README | `index.html` 437 KB → ~650 KB+ with 38 themes; slower first paint on mobile | Measure per wave; keep READMEs concise; consider trimming baked content if it crosses a budget | Around 30–40 themes (MEDIUM estimate) |
| `components.html` bakes 38 READMEs + 244+ records | Page becomes the heaviest artifact | Same measurement discipline; filter stays client-side over existing rows | As records grow |
| `theme-preview.html` carries all theme blocks | 21 → 38 complete `--kd-*`/`--kdfx-*` blocks plus the editor | Keep blocks complete (required) but avoid duplicating static CSS per theme | ~40 themes |
| Tailwind CDN + fonts per viewer iframe | First load of each theme ~400 KB + font families; mobile RAM | One iframe at a time (already), no iframes on the shelf, lean font choices | 100 GB/month Pages bandwidth soft limit |
| Reference media in the repo | Repo already 119 MB, Pages limit 1 GB | Compressed clips only, originals gitignored, link don't embed | As new references land |
| Suite re-renders all artifacts repeatedly | `node --test` minutes-long | Cache real-data contexts, no browser work in unit tests | 44 artifacts × many tests |
| 38-card grid + shelf without better discovery | Users scroll; tag facets explode | Reuse filters/search; shelf as a separate section, not more grid noise | Immediately noticeable at 38 |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Planned/product data in `.planning/` | Public but robots-hidden, encoding-unchecked, fragile if excluded later | Root source, validated like the manifest |
| Secrets in new files (PAT, `git.env`) | Irrecoverable once committed | `.gitignore` + `.gitattributes -diff`; no secret-bearing file tracked |
| Unpinned third-party CDNs in new mockups | Supply-chain drift (Tailwind Play CDN floats latest v3) | Keep the existing convention, add no new third-party scripts, document the pin |
| New mockups touching `window.parent`/`top` | Framebusting/embed breakage | Keep the corpus's zero; `CHK-04` warns, review it |
| `javascript:` or unknown-scheme links in READMEs | `CHK-05` treats `javascript:` as external, but the markdown renderer refuses unknown schemes | Use http/https/mailto/relative links only |
| Assuming `sandbox` secures same-origin iframes | False assurance | First-party mockups stay unsandboxed; isolate third-party ones in another origin |
| Exposing planned prompts before ship | Product intent leaks early | Decide deliberately what the planned source contains (concept vs full prompt) |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Planned card looks like a live card but leads nowhere | Dead click, distrust | Clearly labelled "planned", non-link or anchor-only, no viewer/iframe |
| Shelf duplicates the seed note | Same theme named twice | One merge function |
| No-JS visitors lose the shelf | Contradicts the degradation constraint | Server-rendered static shelf, no JS dependency |
| 38-card grid with unchanged discovery | Overwhelming | Keep filters/search; add the shelf as a distinct section |
| Planned card keyed to a future theme | Shows imperial colours (silent fallback) | Never key non-live themes into `pageTheme` |
| Theme-preview select with 38 options | Hard to find a theme | Keep native select but ensure deterministic order and readable labels |
| Light themes assumed dark | Unreadable chrome, badges, focus rings | Author every surface with `--kd-*` and check light themes in a browser |
| Viewer watchdog not covering a heavy new mockup | Blank iframe on slow connections | Keep the timeout + "Open mockup ↗" overlay |
| Mobile shelf + grid stacked | Long pages | Compact planned rows, collapse on small screens |

## "Looks Done But Isn't" Checklist

- [ ] **Mockup:** has `data-component` hooks and interactive states, is self-contained (no relative assets), sets no `X-Frame-Options`, touches no `window.parent`/`top`, and loads its Tailwind config *after* the CDN script.
- [ ] **README:** all six house sections present; prompt is one ASCII-quoted line equal to `mockups.json`; the reconstructed marker matches `prompt_reconstructed`; no `TODO(author):`; CMP ids unique; every backticked filename resolves.
- [ ] **Manifest entry:** unique id/order, `status: "live"`, exactly one `default: true` page, valid density/tags/palette, references exist.
- [ ] **Theme:** `themes.json` entry exists exactly when live; 10 tokens in contract; effects ≤ caps and 2-decimal; all 8 token pairs pass; composited overlay gate passes with the recorded residual unchanged; no new exemption.
- [ ] **Shelf:** planned entry removed at promotion; `planned ∩ live = ∅`; seed not duplicated; counts on root and `upcoming.html` agree; no dead links; no iframe; static without JS.
- [ ] **Artifacts:** `upcoming.html` registered + marked; `generate --check` green after every wave; new variants pages generated and linked; no orphans.
- [ ] **Envelopes:** `catalogue.json` schemaVersion still 1.1 and `components.json` still 1.0; no new fields/status values; counts consistent (`entries = live + seeds`); `componentCount` equals `components.json`'s total; `PUBLIC_SCHEMA_VERSION` untouched.
- [ ] **Baseline:** attribution table pre-written and matched; exactly one `KD_RECORD_BASELINE=1` run; index exception policy decided; 21 old variants still byte-identical (if intended).
- [ ] **Counts/prose:** every count pin updated deliberately; PROJECT.md/README/llms.txt prose updated.
- [ ] **UAT:** desktop + mobile, light + dark themes, iframe preview, open-in-new-tab, JS-off shelf, no console errors.

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Planned/live drift | LOW | Delete the stale planned entry or manifest duplicate, regenerate, re-run the guard |
| Half-promoted theme | LOW–MEDIUM | Complete the missing half in one commit; `THEME-02` names exactly what is missing/extra |
| Wrong count sweep | MEDIUM | Revert the sweep commit, rebuild the pin table from the failing tests, redo per file |
| Baseline recorded too early | MEDIUM | Keep the early record in history, re-record once at acceptance with a full attribution table; never edit hashes by hand |
| Contrast failure after effects | LOW | Lower that theme's effect strengths (within caps) or adjust the token with margin; never add an exemption |
| Index exception broken by a new hunk | MEDIUM | Change the exception to a hunk list or retire it and record index normally; re-record once |
| Quality collapse discovered at acceptance | HIGH | A wave cannot be un-authored cheaply; re-design the weakest themes before promotion, or accept a narrower milestone scope |
| Planned source misplaced in `.planning` | LOW | Move to root, validate, regenerate |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| C1 planned/live drift | P-SHELF | `PLAN-*` findings + `planned ∩ live = ∅` test |
| C2 seeds/status abuse | P-SHELF | catalogue `seeds` count unchanged until promotion |
| C3 `themes.json` pre-staging | P-SHELF/P-CATALOG | `THEME-02` green at every point; planned ids absent from themes |
| C4 unregistered artifact | P-SHELF | `generate --check` includes `upcoming.html`; no orphan |
| C5 count-pin sweep | P-GATE | pin table complete; full suite green after each wave |
| C6 baseline churn | P-GATE | one record; diff matches attribution table; old variants unchanged |
| C7 contrast at scale | P-AUTHOR/P-GATE | `validate --strict` + `effects.safety` per wave |
| C8 README/prompt drift | P-AUTHOR | `DOCS-01/02`, `COMPONENT-*`, `CHK-05/06` green per theme |
| C9 non-atomic promotion | P-CATALOG | checklist/script + `generate --check` at phase close |
| C10 quality collapse | P-AUTHOR | per-wave UI review and variety checklist |
| C11 page weight/bandwidth | P-AUTHOR/P-SHELF | measured size table per wave |
| C12 `.planning` exposure | P-SHELF | source at root, validated, baked |
| M1 order collisions | P-CATALOG | uniqueness check + deterministic order tests |
| M2 seed duplication/fallback | P-SHELF | one merge function; no planned key in theme engine |
| M3 missing hooks | P-AUTHOR | hook count rises; ≥1 matched per theme |
| M4 reference paths | P-AUTHOR | `CHK-02`/`CHK-05b` green; INDEX updated |
| M5 encoding/EOL | P-AUTHOR/P-GATE | UTF-8 check + `generate --check` |
| M6 post-promotion mockup edits | P-CATALOG | freeze point recorded; regenerate if hooks change |
| M7 unvalidated planned source | P-SHELF | loader tests + strict findings |
| M8 hand-edited promotion | P-CATALOG | promotion script/checklist |
| M9 Tailwind config order | P-AUTHOR | mockup opens styled standalone |
| M10 hero nav vs exception | P-SHELF/P-GATE | index exception test passes after policy decision |

## Sources

Repository evidence inspected 2026-12-10 (all paths relative to the repo root):

- `.planning/PROJECT.md` — v2.3 milestone scope, constraints, history (21 themes, 22 entries, 25 pages, 244 components, 26 artifacts, 610 tests).
- `.planning/STATE.md` — gate records, Windows tooling notes, deferred items.
- `mockups.json` — 22 entries, seed at `order: 22`, `status: "seed"`.
- `themes.json` + `scripts/lib/themes.mjs` — exact-coverage gate (`THEME-02`), 8-pair `MATRIX`, empty `CONTRAST_EXEMPTIONS`, effect contract/caps, `pageTheme` default fallback, composited contrast model.
- `scripts/lib/validate.mjs` — `FOLDER_RE`, seed rules, coverage/loose-root, `CHK-04`, `CHK-05`, house sections, prompt extraction/equality, CMP errors, theme classification.
- `scripts/lib/manifest.mjs` — statuses, shape rules, order non-uniqueness.
- `scripts/lib/artifacts.mjs` — `ROOT_GENERATED_NAMES`, artifact map, orphan scan.
- `scripts/lib/catalogue.mjs` — frozen 1.1 envelope, counts, seed projection.
- `scripts/lib/byte-baseline.test.mjs` + `scripts/lib/fixtures/artifact-baseline.json` — 24-path baseline assert, single-hunk index exception, `newArtifacts`, one-record rule.
- `scripts/lib/effects.safety.test.mjs` — exact recorded-residual assertion over the real theme data.
- `scripts/lib/themes.data.test.mjs` — 21-theme count, spread minima, exact-duplicate check, seed exclusion.
- Count pins in `variants.test.mjs`, `artifacts.test.mjs`, `reader.test.mjs`, `markdown-corpus.test.mjs`, `manifest.test.mjs`, `catalogue.test.mjs`, `components.test.mjs`, `themes.test.mjs`, `theme-preview.test.mjs`, `render.test.mjs`, `page-effects.test.mjs`.
- `scripts/catalog.mjs`, `scripts/lib/authoring.mjs` — `add`/`scaffold`, single-line prompt refusal, default order max+1.
- `robots.txt`, `llms.txt`, `.gitattributes` — planning exposure, machine surfaces, LF/BOM discipline.

Confidence: HIGH on every item above (inspected in this tree). MEDIUM on page-weight and bandwidth magnitudes (estimated from the current measured 437,866 B root page and the 100 GB/month Pages limit).

---
*Pitfalls research for: kracked_designs v2.3 Theme Expansion*
*Researched: 2026-12-10*
