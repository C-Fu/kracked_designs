# Pitfalls Research

**Domain:** Adding per-theme variant pages (CATL-10), a public `catalogue.json` (CATL-11), a markdown+HTML-derived component index (CATL-12), and authoring generators (WORK-10/11) to the existing generated static Pages catalogue
**Researched:** 2026-12-06
**Confidence:** HIGH for repo-grounded facts (direct inspection of manifest, generator, validator and all 21 theme READMEs/pages); MEDIUM for recommended naming/schema choices, which are decisions for the roadmap to freeze

> **Scope of this file:** v1.1 only — mistakes made *when adding* these four features to the shipped v1.0 system. Already-handled v1.0 pitfalls are **not** repeated as new findings: root `index.html` drift (`generate --check`), card/README prompt parity (`DOCS-01-prompt-mismatch`), root-relative links under the `/kracked_designs/` subpath, seed exclusion from the root grid, hash routing under `file://` vs Pages, iframe `src` cleanup, frozen mockup HTML (one parse fix in `wipeout_ui`), zero npm dependencies, no CI build. Where v1.1 re-opens one of these surfaces (new artifacts, deeper pages, CLIs that mutate the manifest), the pitfall below is the *new* failure mode, not the old one.

> **Ground truth established while researching this repo** (drives everything below):
> - `node scripts/catalog.mjs generate --check` gates **exactly one artifact**: byte-equality of the root `index.html` against `renderCatalogue(manifest)` (`scripts/catalog.mjs:119-144`). There is no artifact registry, no expected-file-set, and the generator marker is recognised only for the root page (`scripts/lib/render.mjs:12,132`; loose-root-HTML exception in `scripts/lib/validate.mjs:144-152`).
> - Manifest: 22 entries, 21 live + 1 seed (`abstract_brutalist_ui`, empty `pages`, no README), 25 manifest pages total. Multi-page themes: `first_order_ui` (kit + bridge console), `yumeroom_ui` (stripped component canvas `index.html` is the *default* page, illustrated `full-mockup.html` is the sibling), `wipeout_ui` (index + dark-mode + design-system-reference). `cyberpunk_ui` and `cyberpunk_light_ui` are separate folders/entries, so "theme" is container-shaped, not variant-shaped, there.
> - CMP ids in READMEs: **18 of 21** themes carry them, in two shapes — a `| \`CMP-01\` | **Name** | description |` table in most, and a numbered bold list in `gundam_ui` (`1. **\`CMP-01 // TOP_NAV_BAR\` (label)**` + bullets). `harry_potter_moodboard_ui`, `metro_ui` and `shoes_ui` carry **zero** `CMP-` mentions; their component material is unnumbered prose/bullets under a differently-worded heading (`Key Features & Material Translations`).
> - HTML hooks: `gundam_ui/index.html` — 7× `data-component="CMP-01 // TOP_NAV_BAR"` style (DOM order has CMP-07 before CMP-06). `yumeroom_ui` — 7 `data-ui-component="<slug>"` in **both** pages, but only `index.html` adds `data-component-id="UI-0N"` and only `full-mockup.html` adds `data-component-role="…"`; the README's parenthetical UI-numbers disagree with `index.html`'s ids for environment-controls (README UI-02 vs HTML UI-06), calendar (UI-05 vs UI-07) and journal (UI-06 vs UI-05). **Correction to the brief:** `wipeout_ui/design-system-reference.html` (a manifest page) also has hooks — 7× `data-component="COMP-01: TOP-BAR"` style — a different prefix (`COMP-` not `CMP-`) and format from its own README's `CMP-01…12` table. `first_order_ui`, a component kit by design, has none (v1.0 deferred debt).
> - The DOCS-01 gate checks only that six house headings match regexes, that the reconstructed marker agrees bidirectionally, and that the quoted prompt matches the manifest **if a quoted prompt is found** — `extractQuotedPrompt` returning `null` (missing, multi-line, or unquotable prompt) passes silently (`scripts/lib/validate.mjs:318-391`). Seed entries skip the README check entirely (`validate.mjs:331`).
> - `render.mjs` already contains a *second*, implicit public schema: `baked()` (`render.mjs:90-105`) whitelists a subset of manifest fields (drops `references`, `order`, `status`, `note`, and page `variant`) for embedding in the root page. CATL-11 must not accidentally become a third shape.
> - Several READMEs document decorative/no-op controls as features (`tape_deck_ui`: reels/head-block clicks do nothing; `cyberpunk_ui`: telemetry frozen; `blueprint_cad_ui`: coordinates decorative; `financial_audit_ui`: savings counter decorative). Truncating descriptions loses these caveats.
> - Tooling reality (`.planning/STATE.md`): Windows + PowerShell 5.1 mangles quoting in inline commands; stock Node ≥18 with `.mjs` only; `.gitattributes` forces LF for `*.json`/`*.html`/`*.md`.

---

## Critical Pitfalls

### Pitfall 1: Generated-artifact sprawl — three new artifact families bolted onto a one-file drift gate

**What goes wrong:**
v1.0's safety comes from one invariant: one generated file, one string-equality `--check`. v1.1 adds ~21 per-theme pages + `catalogue.json` + a component index (page and/or JSON), and the naive extension is to grow `generate` into "also write these" while `--check` still only compares the root `index.html`. Result: theme pages and JSON drift silently (stale variant lists after a manifest edit, a deleted theme's page still served, a hand-edited `catalogue.json`), and the artefact set is nobody's mental model. Three compounding specifics:

1. **Filename collision is structural, not hypothetical.** A per-theme page inside `<folder>/` cannot be named `index.html` — that *is* the mockup. Whatever name is chosen (`variants.html`, `catalogue.html`, …) becomes a new HTML file living among frozen mockups, invisible to `CHK-04` (which scans manifest pages only), uncounted by coverage checks, and a trap for any future "scan every `.html` in the folder" logic (see Pitfall 6). Put the page at the repo root instead and it trips the loose-root-HTML check unless the marker exception is generalised — which, done carelessly, also exempts hand-written root pages the v1.1 gate was designed to catch (`validate.mjs:147-152`).
2. **Orphans are the failure mode, not staleness.** Renaming/removing a theme leaves its old generated page on disk and on Pages. A `--check` that only compares *expected* files never notices the extra one.
3. **Half-written sets.** `generate` writing 24 files sequentially can die midway (render throw on a malformed new entry, disk error) leaving a mixed-generation tree that `--check` then reports as "just stale — re-run it", masking the real error.

**Why it happens:**
The v1 gate was built for a single render function returning one string. Each new artifact arrives in a different feature phase (CATL-10, then -11, then -12), so each gets its own ad-hoc write/check code instead of joining a registry — the exact sprawl pattern the v1 marker/check design was meant to prevent, now at file-set scale.

**How to avoid:**
- Introduce an **artifact registry** in the generator before CATL-10 lands: a list of `{ path(manifest), render(manifest), marker }` entries covering root `index.html` *and* every new artifact. `generate` renders **all** strings first, then writes; `--check` compares **all**, reports every stale/missing/**orphan** file by name (compare the expected set against a scan for marker-bearing files), and exits 1 listing them all — never just the first.
- Decide the per-theme page location/name **once, in the CATL-10 plan, and freeze it**: recommended inside the theme folder as `variants.html` (co-located with README and previews, relative links stay one level deep), explicitly **never** `index.html`. Generalise the `validate.mjs` generated-marker exception to the registry's marker so generated pages are recognised anywhere, while a hand-written page without the marker still fails.
- Determinism per artifact: sort by manifest `order` with `id` tiebreak (never `readdir` order, never locale-dependent collation), LF endings, no timestamps (see Pitfall 3), stable key order in JSON.
- Keep **one** command habit: `generate` / `generate --check` must cover everything, because that is the gate the v1.0 workflow (and root README) trains authors to run. A separate `generate-json --check` nobody runs is a drift gate that does not exist.
- Validator additions: `GEN-01` codes for stale artifact, missing artifact, and orphan generated file — so `validate --strict` and `generate --check` tell the same story.

**Warning signs:**
- `--check` passes but `git status` shows a modified theme page or `catalogue.json` after a manifest-only edit.
- A renamed theme folder still has a live Pages URL serving the old variant list.
- The number of generated `.html` files on disk ≠ 1 + number of expectable theme pages.
- `generate` output stops mid-list with a stack trace and some files already rewritten.

**Phase to address:**
**CATL-11/foundation phase (first v1.1 phase)** — build the registry and set-equality `--check` while adding `catalogue.json`; CATL-10 then registers theme pages into the existing mechanism instead of inventing a second one. Roadmap should not sequence CATL-10 before this refactor.

---

### Pitfall 2: Deeper pages silently break links — one directory level changes every relative path

**What goes wrong:**
Every link in v1.0 was authored from the repo root: `href="<folder>/"`, `src = folder + "/" + page.path`, `../`-free README links, `#/<folder>/<page>` hash routes. A per-theme page lives one level deeper, so root-authored URLs resolve to `<theme>_ui/<theme>_ui/…` — or, if "fixed" with a leading `/`, to the domain root and 404 under the project subpath `/kracked_designs/`. The subtle variants:
- A theme page linking **back into the root viewer's hash route** (`../#/<folder>/<page>`) works, but linking `#/<folder>/<page>` from the theme page itself just changes the hash of the wrong document.
- The root viewer's `open()` **silently falls back to page 0** when `pagePath` matches nothing (`render.mjs:410-412`) — a typo'd variant slug in a generated theme-page link previews the *wrong variant* instead of failing loudly anywhere.
- `file://` preview masks some breakage (relative links work from disk) while the deployed subpath breaks others; the inverse also occurs. Either way, "works on my double-click" proves nothing.

**Why it happens:**
Copy-pasting the root template (hero, nav, card markup) into per-theme pages feels DRY, but every URL in that template is root-relative by construction. Nothing in the v1 generator computes links from the *emitting file's* location, because there was only ever one location.

**How to avoid:**
- One link helper, used by every renderer: `relHref(fromDir, toRepoPath)` built on POSIX relative computation (the same normalisation discipline as `normalisePath` in `manifest.mjs:30-43`) — never a leading `/`, never a stored absolute Pages URL.
- Generator test that resolves **every** `href`/`src` in **every** generated artifact against that artifact's own directory and asserts the target exists (manifest pages, `README.md`, `../catalogue.json`, `../` root) — and asserts each variant deep link's `<page>` exists in that entry's `pages[]`, closing the silent page-0 fallback hole for generated links.
- Decide the theme-page → preview contract explicitly: direct links to the page files (always work, no JS) *plus* `../#/<folder>/<page>` viewer links (work only from the root document). Do not embed the root `CLIENT_JS` in theme pages — it assumes root-relative `src`, root `byFolder` data, and root hash state.
- Label the way back unambiguously: a theme folder's URL (`<folder>/`) serves the mockup `index.html`, not the theme page, so "back to catalogue" and "open mockup" must be distinct, correctly-targeted links on the theme page itself.

**Warning signs:**
- Theme-page links return 200 under `file://` but 404 on `https://c-fu.github.io/kracked_designs/…`.
- Any generated `href` starting with `/` or containing a doubled `<folder>/<folder>/` prefix.
- Clicking a variant on a theme page opens a different variant than the label says.

**Phase to address:**
**CATL-10 phase** (per-theme pages), with the link-resolver test added then — it also becomes the harness CATL-12's index page reuses.

---

### Pitfall 3: `catalogue.json` becomes an accidental public contract — leaked internals, silent schema drift

**What goes wrong:**
CATL-11 turns an internal manifest into an endpoint "for AI/tooling consumption". External consumers (including AI agents committing derived data) will cache it, code against its exact field set, and break on changes — but the cheapest implementation, `JSON.stringify(loadManifest())`, publishes the *internal* schema verbatim:
- **`note`** (present on only 8 of 22 entries) is an internal annotation — e.g. "the uncompressed originals stay gitignored in…" (`mockups.json:772`), "parked as a candidate future theme" (`:236`), "The catalogue must not render a card for a seed" (`:835`) — meaningless and occasionally misleading to outside consumers, and its sporadic presence invites consumers to code for `undefined`.
- **Seed semantics diverge silently.** The root grid excludes seeds (`render.mjs:108-111`); a verbatim dump includes `abstract_brutalist_ui` with `pages: []`, which crashes naive consumers expecting at least a default page — or worse, they silently skip it and nobody can tell whether exclusion was a decision or a bug.
- **`schemaVersion` is barely a version.** `validateManifestShape` checks only that it is a number (`manifest.mjs:61-63`) — a public endpoint needs its *own* version discipline; bumping the internal manifest version must not silently change the public contract, and renaming/dropping a public field later is a breaking change for consumers who already cached it.
- **Third schema.** The root page's baked data (`render.mjs:90-105`) already differs from both manifest and any verbatim dump (no `variant`, no `status`, no `references`). Three shapes for "the catalogue" guarantees one is stale.
- **Timestamp temptation.** Adding `generatedAt: new Date().toISOString()` feels informative but makes `--check` fail on every run (or forces the check to ignore a field, weakening the gate it exists to provide).

**Why it happens:**
`mockups.json` is already valid JSON with the right data, so dumping it is a one-liner. The internal schema was designed for validation and rendering, not publication: it carries presentation sort keys (`order`), author notes, and repository-relative paths whose meaning ("relative to what?") is undocumented for outsiders.

**How to avoid:**
- An explicit pure mapper `toPublicCatalogue(manifest)` — whitelist, not dump. Recommended envelope: `{ "schemaVersion": 1, "mockups": [ … ] }` (a bare array leaves nowhere to version), each entry whitelisting `id, folder, title, subtitle, density, tags, palette, prompt, prompt_reconstructed, status, references, pages[{path,label,variant,default}]` — **excluding `note`** and deciding `order` deliberately (include only if documented as display order, not identity). All paths repo-relative POSIX; **no** hard-coded `https://c-fu.github.io/kracked_designs/` prefix (breaks forks, local servers, and any future domain).
- **Decide seed inclusion as a documented, tested contract**, not an accident of the mapper: recommended include every entry *with* explicit `status` (a data endpoint should not silently drop a theme the way a UI grid does), and state in the root README that seed entries have `pages: []`. Whichever way the roadmap decides, encode it in a test asserting the entry count and the seed's shape.
- Preserve `prompt_reconstructed` verbatim — it is the only thing stopping AI consumers from treating 16 reverse-written prompts as the author's originals. Document additive-only evolution within a schema version (new optional fields OK; rename/remove/retype = bump), and never reuse the internal manifest's `schemaVersion` as the public one.
- No timestamps, deterministic key order and entry order (`order`, then `id`), LF, no BOM (`CHK-06` already warns on JSON BOMs). Pretty-print with 2-space indent so humans can open the endpoint directly.
- Golden test: a fixture manifest → expected `catalogue.json` string, plus a "manifest edit changes public output" test in the style of `render.test.mjs:33` so the endpoint can't be vacuous or hand-edited.

**Warning signs:**
- `catalogue.json` contains `note` keys, or its entry count differs from `mockups.json` with no documented reason.
- A consumer-facing field disappears between commits without a `schemaVersion` bump.
- `generate --check` needs `--ignore-generatedAt` (or similar) to pass.
- Any absolute `c-fu.github.io` URL inside the JSON.

**Phase to address:**
**CATL-11 phase**, sequenced **with** the Pitfall 1 registry refactor; the theme-page URL scheme (Pitfall 2) must be decided in the same phase if the public schema will reference theme pages, so the v1 public contract is frozen once, correctly.

---

### Pitfall 4: Markdown CMP parsing brittleness — the component index is built on the repo's least structured text

**What goes wrong:**
CATL-12's source of truth is authored markdown that was never written to be parsed. Concrete hazards, all present in the current corpus:
- **Two formats.** Most themes use a 3-column table (``| `CMP-01` | **Name** | description |``); `gundam_ui` uses a numbered bold list with the id *and* a `// MACHINE_NAME` inside the bold run, freeform bullets as the description, and a prose range mention `` `CMP-01`–`CMP-07` `` in the Design Language section that a naive grep turns into phantom components.
- **Three themes have no CMP ids at all** (`harry_potter_moodboard_ui`, `metro_ui`, `shoes_ui`) — their sections are prose/bullets under "Key Features & Material Translations". A parser that assumes CMP rows exist either crashes, or worse, returns zero and the index silently claims these themes have no components.
- **Cell-content hazards.** Real descriptions contain `|`-adjacent markup (HTML tags like `<header>`, `#ids`, backticked code, unicode, Japanese text, and escaped pipes). A naive `line.split('|')` mis-splits columns; a name extractor assuming `` **Name** `` as the whole second cell breaks when bolding varies.
- **Wrong-section capture.** READMEs contain several tables (Visual & Material Translation is also a table). Parsing from the top of the file, or assuming the heading text is exactly `Key Features & Isolated UI Components`, captures the wrong table or — for the three CMP-less themes whose heading differs — nothing, silently. Note the validator's own regex already accepts heading variants (`validate.mjs:322`: `Key Features|Isolated UI Components`), so the parser and the gate can disagree about which section is authoritative.
- **Line-shape drift.** Trailing spaces, `CMP-1` vs `CMP-01` padding, bold-within-backticks variants, and CRLF from a Windows editor all occur naturally in authored markdown.

**Why it happens:**
The tables were written for humans (and, aspirationally, AI readers) — the "individually addressable" promise in each README is honoured by convention, not by a machine-checked grammar. A regex written against one theme (`cyberpunk_ui`'s clean table) passes its tests and fails on `gundam_ui`, `yumeroom_ui` (ids inside descriptions like "The data-ui-component=bedroom-header-bar row") and the CMP-less themes in production.

**How to avoid:**
- A pure parser module (`scripts/lib/components.mjs` or similar) with **section-scoped** extraction: find the component-section heading using the *same* heading regexes `validate.mjs` uses (one shared constant — see Pitfall 8), stop at the next `##`, then parse that slice only.
- Support **both** shapes explicitly (table rows; `gundam`-style numbered bold entries), with a small cell splitter that respects `\|` escapes and backtick spans. Test fixtures per shape, built from the real corpus: a clean table theme, `gundam_ui`, `yumeroom_ui`, `wipeout_ui`, and a CMP-less theme (must yield *zero entries plus an explicit "no CMP ids" status*, not an error and not silence).
- **Fail loudly on the ambiguous middle:** a line inside the component section that looks like a CMP entry but doesn't parse (per surrounding shape) is a validation error naming file and line — never a silent skip. A parser regression then shows up as an error, not as missing components in the index.
- Per-theme count snapshot: assert parsed counts for the current 21 READMEs (e.g. 9–12 per CMP-carrying theme) so a parser change that drops a format fails a test immediately with the theme named.

**Warning signs:**
- Index total drops between commits with no README edits to explain it; `gundam_ui` shows 0 components.
- Descriptions truncated at the first `|` or containing raw `<header>` markup rendered as HTML.
- Phantom entries named from prose ranges, or entries whose "name" is a chunk of a description sentence.

**Phase to address:**
**CATL-12 phase**, as its first plan — parser + fixtures before any index rendering. The heading-regex sharing with `validate.mjs` should land in the CATL-11/foundation refactor if the constants module is created there.

---

### Pitfall 5: Duplicate and stale component identities — `CMP-01` is not an identity, and the three id systems don't agree

**What goes wrong:**
CATL-12 merges three incompatible identity systems and calls the result an index, unless identity is designed:
- **Bare ids collide globally.** Every CMP-carrying theme has a `CMP-01` (18 themes). An index keyed by raw id merges 18 unrelated headers into one entry; keyed by name-similarity it merges things that merely share words ("Header", "Footer", "Toast" recur constantly).
- **The systems disagree within one theme.** `yumeroom_ui`: README `CMP-02` is "Holo Flip Phone **(UI-01)**" but `index.html` gives the flip phone `data-component-id="UI-02"`, environment controls are README UI-02 but HTML UI-06, calendar README UI-05 vs HTML UI-07, journal UI-06 vs UI-05. Any join on the parenthetical number attaches the wrong description to the wrong DOM element for half the theme. `full-mockup.html` has no ids at all, only roles — so the "same" component has different secondary attributes per page.
- **`wipeout_ui`:** README `CMP-01…12` describe the main page; the design-system-reference page's `COMP-01: TOP-BAR … COMP-07: FOOTER-HUD` describe overlapping zones of (presumably) the same UI in a different taxonomy. Joining by number (`CMP-01` ↔ `COMP-01`) asserts an equivalence nobody has verified; not joining leaves two parallel component lists for one theme with no stated relationship.
- **DOM order ≠ numeric order.** `gundam_ui`'s modal (`CMP-06`) sits at the end of the document after `CMP-07`'s spec sheet; order-based matching against the README list misaligns from CMP-06 onward.
- **Renumbering is silent breakage.** CMP ids are how other documents (and future deep links) refer to components. Inserting a component by renumbering CMP-04…11 invalidates every external reference, and nothing in v1.0 forbids it — `validate.mjs` doesn't check CMP ids at all today.

**Why it happens:**
Each theme's author invented a local labelling scheme (CMP-nn, UI-nn, COMP-nn, slugs) for human/AI reading convenience. Treating any of them as a global key, or treating numeric coincidence across schemes as a join key, is the path of least resistance — and wrong in ways that produce a plausible-looking but false index.

**How to avoid:**
- Index entries carry a **composite key** (`<folder>/<rawSourceId>`, page-scoped where the source is page-scoped) plus the raw source id verbatim (`CMP-01`, `UI-06`, `COMP-03: L2-SUBMENU`, `sleep-score-hologram`) and a `sources` provenance list. Raw ids are data, never keys.
- **Conservative reconciliation rules, encoded as flags not guesses:** exact raw-id match within the same folder (and page, when both sides have pages) → `matched`; README-only → `readme-only`; HTML-only → `html-only`; number-similar-but-scheme-different (`CMP` vs `COMP`, `CMP` vs `UI`) → reported as *unmatched pairs to review*, never auto-merged. The `yumeroom_ui` UI-number scramble should be the fixture that proves the joiner refuses to guess.
- Page scope for README rows is theme-level unless the description says otherwise (e.g. `first_order_ui` CMP-01 "present in both pages", CMP-02 "Kit only" — that scope text lives *inside the description* and must survive into the index; see Pitfall 6). Don't fabricate per-page attribution for README rows.
- Validator warnings (not yet errors): duplicate raw id within one theme+page scope; gap in a theme's CMP numbering. Document the rule the index depends on: **CMP ids are append-only; renumbering is a breaking change** — and make WORK-11's skeleton assign the *next* id, never renumber (Pitfall 8).
- Frozen-HTML constraint means mismatches are *reported*, not fixed: the index's job is to surface `yumeroom_ui`'s scramble as known-unmatched, not to edit either side into agreement.

**Warning signs:**
- Index contains a single global `CMP-01` entry, or component counts *decrease* when a second page's hooks are added (false merging).
- `yumeroom_ui` environment-controls shows the sleep-score description (wrong join on UI-02).
- Two themes' "Header" components share an entry; or `wipeout_ui` shows exactly 12 components when 7 hook entries were also scanned.

**Phase to address:**
**CATL-12 phase** — identity scheme and reconciliation policy decided before the parser's output is rendered anywhere; fixtures from `yumeroom_ui`, `wipeout_ui`, `gundam_ui` mandatory.

---

### Pitfall 6: Hook coverage gaps presented as completeness — absence of evidence rendered as evidence of absence

**What goes wrong:**
The component index's credibility problem: HTML hooks exist for only a minority of themes (`gundam_ui` 7, `yumeroom_ui` 7 per page, `wipeout_ui` reference page 7 — and that last one contradicts the working assumption that only two themes have hooks, which is itself the warning). `first_order_ui` is a purpose-built component kit with **zero** hooks. Three themes have neither CMP rows nor hooks. An index that lists "components found" per theme without coverage signalling will be read — by humans and especially by AI consumers — as "components that exist". Concrete sub-pitfalls:
- **False positives from text mentions.** `yumeroom_ui` pages contain CSS selectors `body.ai-blueprint-active [data-ui-component] {…}`, a JS template string mentioning `data-component-id`, and prose `<code>data-component</code>` (`gundam_ui/index.html:69`). The root `index.html` embeds the yumeroom *prompt text* mentioning `data-ui-component` in baked JSON. A loose regex over the wrong file set counts all of these as hooks.
- **False negatives from attribute shapes.** Single-quoted or unquoted attributes, attributes split across lines, and the secondary attributes (`data-component-id`, `data-component-role`) that carry the human-readable labels in `yumeroom_ui` are easy to miss with a double-quote-only pattern — silently dropping exactly the themes that *did* hook up.
- **Double counting across pages.** The same 7 yumeroom slugs exist in both pages; `wipeout_ui`'s reference page re-describes the main page's zones. Scanning "all HTML in the folder" and counting raw matches inflates totals and duplicates entries with conflicting metadata.
- **Descriptions stripped of caveats.** Index entries reduced to `{name, id}` lose the sentences that say a control is decorative/frozen/kit-only (Pitfall 4 ground truth: `tape_deck_ui`, `cyberpunk_ui`, `blueprint_cad_ui`, `financial_audit_ui` READMEs). AI consumers then treat inert controls as interactive components — the precise misreading the READMEs were written to prevent.

**Why it happens:**
"Aggregate every `data-component` entry" (the original CATL-12 wording) sounds like a grep. But hook *presence* in this repo is historical accident, not coverage: two themes were authored with AI-isolation in mind, one reference page was retrofitted, the kit was exempted by the frozen-HTML rule. A grep returns a confidently-shaped subset and hides its own blind spots.

**How to avoid:**
- Scan **manifest pages only** (the single scope definition the whole system already uses) — never the root generated page, never stray sibling HTML. Attribute pattern anchored on the attribute itself (`data-(?:ui-)?component\s*=\s*["'][^"']*["']`, plus capturing adjacent `data-component-id`/`data-component-role` within the same tag), with fixtures proving CSS-selector and prose mentions are *not* counted.
- The index schema/UI carries **per-theme coverage** explicitly: `{ readmeCount, htmlCountByPage, matched, readmeOnly, htmlOnly, status: "reconciled" | "readme-only" | "html-only" | "unindexed" }`, rendered as badges on the index page and fields in any JSON form. Totals copy must never claim "every component" — e.g. "components documented or hooked, per theme" with the unindexed themes named.
- Validator *warning* for a built theme with neither CMP rows nor hooks (today: the three CMP-less themes and `first_order_ui`'s hooks) so the gap is visible debt in `validate --strict` output, not a silent zero. Not an error: fixing it would require editing frozen mockups, which is out of scope.
- Index entries store the **full description text** (escaped at render time — descriptions contain `<header>`-like markup), so decorative/kit-only caveats travel with the entry into every downstream use.

**Warning signs:**
- Index claims hook coverage for `first_order_ui`, or lists `yumeroom_ui` components twice per slug with no page distinction.
- Component counts include the root `index.html`'s baked prompt text.
- A theme with a rich README component section shows "0 components" because it never got CMP ids.

**Phase to address:**
**CATL-12 phase** (coverage schema + scanner scope), with the validator warning added in the same phase so CATL-10 theme pages can link to the index honestly.

---

### Pitfall 7: Prompt-entry CLI mutates the manifest unsafely — the source of truth is one bad write from corrupt

**What goes wrong:**
WORK-10 makes `mockups.json` machine-written. The manifest's invariants are enforced by `validateManifestShape` (`manifest.mjs:57-162`) but only *when something loads it* — a CLI that writes first and validates never (or exits 0 regardless) can persist a tree that every later command rejects, with a whole-file diff burying the actual change. Specific failure modes:
- **Invariant violations by default values:** duplicate `id`/`folder` (append without upsert check), `order` collisions (rendering sorts by `order` — ties make card order depend on sort stability and file position), palette guessed from HTML CSS (Tailwind arbitrary values like `text-[#6BFF6B]` in `yumeroom_ui` are not a palette; the validator demands 1–6 strict `#RRGGBB` hexes), exactly-one-default-page violated by appending a sibling page, Windows backslashes in a typed folder path failing the POSIX check (`manifest.mjs:146-158`) *after* the write.
- **Provenance flipped by default.** `prompt_reconstructed` must be an explicit author choice: defaulting it either way lets WORK-10 mint a "verbatim" prompt that was reverse-written, and DOCS-01's bidirectional marker check then forces a README to lie in whichever direction disagrees. The CLI, not the author's memory, must demand the flag.
- **Prompt text mangling.** Prompts contain quotes, `$`, backticks, unicode and emoji. Through PowerShell 5.1 argument quoting (a documented hazard in `.planning/STATE.md`) a `--prompt "…"` argument can arrive truncated or substituted; through a file it can arrive multi-line with CRLF. Multi-line breaks the README parity check's single-line prompt extraction (`validate.mjs:387-391` — returns `null`, gate passes, parity unguarded) and makes the public JSON prompt ugly. BOM/CRLF from a PowerShell-saved prompt file compounds it (`CHK-06` warns on JSON BOMs).
- **Non-atomic, reformatting writes.** `writeFile` directly over `mockups.json` with a differently-formatted serialisation (key order from a hastily-built object literal, inline vs expanded arrays) turns a one-entry addition into a 28 KB diff — unreviewable, and `git checkout mockups.json` becomes the tempting "fix" that discards the entry. An interrupted write leaves truncated JSON with no recovery short of git.
- **Workflow staging lie.** A prompt-entry that succeeds while the mockup file, folder, or README doesn't exist yet leaves `validate --strict` red for reasons unrelated to the prompt — authors learn to ignore the gate, which is how all gates die. Note `draft` entries with pages *do* appear in the catalogue (`render.mjs:108-111` filters only `seed`), so a half-staged entry can go publicly live.

**Why it happens:**
`mockups.json` looks like plain data a script can append to. Its real contract — shape validation, POSIX paths, one-default-page, prompt provenance, deterministic formatting — lives across `manifest.mjs`, `validate.mjs` and `render.mjs`, and a CLI written against the JSON alone re-derives none of it.

**How to avoid:**
- Mutate a copy, then run the **existing** `validateManifestShape` (and ideally a findings pass scoped to the new entry: folder/page/README existence) *before* writing; refuse to write on failure and print the specific invariant. Write via temp-file + rename in the same directory; serialise with the file's established style (2-space indent, insertion key order matching existing entries, trailing LF, no BOM).
- **Upsert semantics with explicit flags:** refuse to append when `id` or `folder` already exists unless `--update` is given; allocate `order` as max+1; require `--reconstructed|--verbatim` (no default); accept prompt via `--prompt-file` (preferred; trim BOM, normalise CRLF, collapse to single-line whitespace — matching the normalisation `promptMatches` already applies) as well as `--prompt` for short prompts.
- Normalise every path through `normalisePath` before it touches the manifest; reject `--folder` values that aren't a single `<subject>_ui` segment.
- Print a **diff preview / dry-run** (`--dry-run` default-off but documented) showing the exact entry JSON that will be added, and finish with the commands to run next (`generate`, `validate --strict`) — the CLI's success message is the workflow documentation.
- Never create/move mockup files or folders in WORK-10: recording a prompt and placing the artefact are separate author steps; the CLI should *check* for the folder/page and warn (not auto-create), keeping the frozen-HTML and `git mv` disciplines intact.

**Warning signs:**
- A prompt-entry commit diffs most of `mockups.json`; `validate` fails immediately after a "successful" entry; two entries share an `order`.
- A new entry's prompt appears verbatim in the catalogue but its README (once written) carries a mismatched reconstructed marker.
- `catalogue.json`/index regeneration after entry shows the new theme before its README exists.

**Phase to address:**
**WORK-10 phase** (authoring workflow), deliberately **last** in v1.1: it must emit entries that already satisfy the CATL-10/11/12 artifact gates, so those gates need to exist first. Reuse `manifest.mjs` validators rather than re-implementing any invariant in the CLI.

---

### Pitfall 8: Skeleton READMEs that pass every structural gate and lie about the content

**What goes wrong:**
WORK-11 generates a README "skeleton from a new mockup's structure". The existing DOCS-01 gate is purely structural — six heading regexes, a marker agreement check, and a prompt-parity check that *skips itself* when no quoted prompt is found (`validate.mjs:371-391`) — and it skips seeds entirely. A skeleton of empty headings and `TODO` prose therefore passes `validate --strict` while asserting nothing, and the catalogue's core promise ("here is its prompt, design language, palette, components") is quietly broken by a file that looks done. The generator's temptations make it worse:
- **Invented structure:** deriving CMP rows from DOM sections/tags/classes (`<header>`, `<aside>`, first `<section>`) mints component ids and names the frozen HTML never declares — the inverse of Pitfall 5's stale ids: *aspirational* ids that no hook or authored README backs, which CATL-12 then indexes as fact.
- **Invented translation:** auto-filling the Visual & Material Translation table by pairing reference filenames with guessed UI effects fabricates provenance — the one table whose entire job is honest attribution.
- **Guessed identity:** `<title>` text as the theme title, arbitrary-value hexes as the palette, inferred density from element counts — each plausible, each capable of being wrong in the permanent record.
- **Heading drift:** emitting a heading variant the validator accepts but the CATL-12 parser doesn't scope (or vice versa) makes new themes unindexable from birth. The validator accepts `Visual & Material…` *or* `Visual and Material…` etc. (`validate.mjs:318-325`); a skeleton must emit the exact canonical strings the parser constants define.
- **Overwrite risk:** "generate skeleton" run in an existing theme folder clobbers an authored README — data loss dressed as scaffolding, with git as the only recovery.

**Why it happens:**
A skeleton *should* be mostly empty — that's its purpose. The pitfall is that this repo's gates can't currently distinguish "honestly empty, awaiting author" from "authored and true", so the path of least resistance (generate → validate green → commit) ships placeholders as documentation, and the prompt-formula teaching artefact starts teaching from templates nobody filled.

**How to avoid:**
- Skeleton = **facts + explicit holes**: emit only machine-verifiable facts (manifest title/folder, actual page filenames, actual reference filenames, the manifest prompt blockquoted verbatim — WORK-10 must run first), and mark every authored-content section with `TODO(author): …` lines plus an HTML comment header `<!-- SCAFFOLD: skeleton generated …; remove markers as you author -->`. Component section gets the canonical heading and either rows parsed from *existing* hooks/CMP (rare for a new mockup) or a single TODO row — **never invented CMP ids**; translation table gets headers + a TODO row, never fabricated pairs.
- Add a validator code (e.g. `DOCS-02-scaffold-marker` / placeholder detection) that **errors while scaffold markers remain**, so a skeleton alone cannot merge green — the author fills the holes, markers come out, gate goes green for true reasons. (Seed skipping must not exempt a scaffolded theme once it has pages: the existing seed-skip is the loophole to close for `status !== 'seed'` entries carrying markers.)
- Refuse to overwrite an existing `README.md` without an explicit `--force`, and print the path it would write. Write UTF-8/LF via Node `writeFile` only (never a shell redirection that could add BOM/CRLF on Windows).
- Single source for house headings: extract the section-heading constants/regexes into the shared lib both `validate.mjs` and the skeleton generator (and CATL-12 parser) import, so the three can never drift apart again.

**Warning signs:**
- A new theme README validates green while containing `TODO`, `lorem`, empty tables, or a prompt blockquote that doesn't match the manifest.
- Generated CMP ids appear in a README whose mockup has no matching hooks.
- Running the skeleton command twice changes an authored README.

**Phase to address:**
**WORK-11 phase**, after WORK-10 (prompt must exist to quote) and after CATL-12's parser constants exist to share. Includes the small `validate.mjs` addition for scaffold markers.

---

## Moderate Pitfalls

### Pitfall 9: Seed / draft / multi-page semantics diverge across the new artifacts

**What goes wrong:**
v1.0 encodes status policy ad hoc: the grid excludes seeds, the docs check skips seeds, `draft` behaves like `live` for cards, and "variants" are `pages[]` inside an entry — except where v1.0 split them into separate entries (`cyberpunk_light_ui`). Each new artifact re-deciding these questions produces contradictions: a per-theme page for the seed theme listing zero variants (or the roadmap quietly shipping 21 theme pages while claiming one per theme of 22), a component index that indexes the seed's non-existent pages, a `catalogue.json` whose count matches neither the grid nor the manifest (Pitfall 3), a draft theme publicly previewable via its theme page before its README exists.

**How to avoid:**
One shared visibility/policy helper (e.g. `catalogueEntries(manifest)` in the manifest lib) consumed by root renderer, theme pages, public JSON mapper and component index, with the seed/draft decision per artifact documented in one place. Tests per status: seed → theme page absent-or-references-only (decided, not emergent), JSON shape per Pitfall 3, index coverage `unindexed`. Theme pages must enumerate `entry.pages` with their manifest `label`s (e.g. yumeroom's "Isolated Components" default vs "Full Mockup") — never present `index.html` as "the mockup" by default assumption, and never scan the folder for variants.

**Warning signs:** inconsistent counts across artifacts (22 manifest / 21 cards / 20 theme pages with no explanation); a seed URL serving a variant list of nothing; a draft theme reachable from its theme page but absent from search.

**Phase to address:** **foundation/CATL-11 phase** (policy helper + JSON decision), applied by CATL-10 and CATL-12 thereafter.

### Pitfall 10: New artifacts inherit the root page's baked-data habits

**What goes wrong:**
`render.mjs` embeds catalogue data as JSON inside a `<script>` with `<` escaped to `\u003c` (`render.mjs:89-105`) — correct for inline embedding, wrong to copy into a `.json` file (consumers get `\\u003c` literals in prompt text) and wrong to skip for component descriptions rendered into HTML (authored `<header>` text becomes live markup). Theme/index pages reusing root helpers by copy-paste inherit the wrong variant per context; reusing them by import without checking assumptions (`orderedPages` default-first sort, seed filtering) silently encodes root-grid policy into data endpoints.

**How to avoid:** reuse *pure* helpers deliberately (`esc()` for HTML text/attributes, `normalisePath`, policy helper from Pitfall 9); keep JSON serialisation separate from HTML embedding (plain `JSON.stringify` for files, `\u003c` escaping only for inline `<script>`); test that a prompt/description containing `<`, quotes and unicode round-trips correctly in both the HTML and JSON artifacts.

**Warning signs:** literal `\u003c` in `catalogue.json`; a component description rendering as an actual `<header>` element on the index page.

**Phase to address:** **CATL-10/CATL-12 phases** (where HTML rendering of new text occurs).

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Dump `mockups.json` verbatim as `catalogue.json` | One-liner; always "in sync" | Publishes `note`s/ephemera, seed-crash shape, ties public API to internal schema (Pitfall 3) | Never |
| Per-artifact `--check` commands (`generate-json --check`, …) | Each feature ships independently | Authors run the one habit they know; other artifacts drift ungated (Pitfall 1) | Never — one `generate --check` |
| `line.split('|')` CMP parser | Works on the first README tried | Mis-parses real descriptions, drops `gundam_ui`, ghosts entries from prose (Pitfall 4) | Never |
| Join components by number/name similarity across CMP/UI/COMP schemes | Index looks complete | False merges (`yumeroom_ui` scramble, `wipeout` COMP≠CMP) presented as fact (Pitfall 5) | Never |
| Scan every `.html` in theme folders for hooks | Catches pages the manifest forgot | Counts CSS/prose mentions, double-counts sibling pages, indexes the generated pages themselves (Pitfall 6) | Never — manifest pages only |
| Skeleton with invented CMP rows / translation pairs | README looks finished instantly | Fabricated provenance in the teaching artefact; unbacked ids indexed as fact (Pitfall 8) | Never |
| CLI writes manifest, validates "later" | Entry appears in one command | Corrupt source-of-truth persists; whole-file reformatting diffs (Pitfall 7) | Never |
| Timestamps (`generatedAt`) in artifacts | Feels transparent | `--check` permanently red or permanently weakened (Pitfalls 1, 3) | Never |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| GitHub Pages project subpath (`/kracked_designs/`) | Root-absolute or root-authored links from deeper pages | `relHref(fromDir, …)` from the emitting file's directory; no leading `/` (Pitfall 2) |
| `file://` local preview | Assuming `fetch('catalogue.json')` works from disk (it doesn't — opaque origin) | Public JSON is an HTTP-context endpoint; document that, and keep HTML artifacts fetch-free as v1.0 does |
| AI/tooling consumers of `catalogue.json` | Treating reconstructed prompts as verbatim; caching a pre-v2 shape | Preserve `prompt_reconstructed`; envelope + additive-only versioning; document in root README (Pitfall 3) |
| Theme folder URL | Expecting `<folder>/` to serve the theme page | It serves the mockup `index.html`; theme page is a distinctly named/linked file (Pitfalls 1–2) |
| Root viewer hash routing | Deep-linking variants from theme pages by bare `#/…` on the wrong document, or an unmatched page silently falling back to page 0 | `../#/<folder>/<page>` viewer links + generator-side existence validation (Pitfall 2) |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Per-theme pages embed a live iframe per variant | Theme page loads N Tailwind CDN bundles + RAF loops | List variants as links (direct + viewer deep links); at most the existing one-lazy-iframe semantics if embedded at all (Pitfall 2) | Immediately on mobile for multi-page themes (`wipeout_ui` ×3) |
| Component index re-scans/re-renders per keystroke or embeds everything inline | Jank on a few-hundred-entry index | Static generated HTML/JSON; filter client-side over the baked/loaded data; index built at generation time, not request time | ~200+ entries with naive DOM rebuilds |
| `catalogue.json` + index + 21 theme pages re-emitted with timestamps | Perpetual diffs, cache churn | Deterministic, timestamp-free output (Pitfall 1) | First `generate --check` after generation |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Publishing manifest `note` fields / local paths in `catalogue.json` | Internal annotations (gitignore layout, parked assets) become public API surface | Whitelist mapper excluding `note` (Pitfall 3) |
| Component descriptions/prompts rendered into HTML unescaped | Authored markup (`<header>`, `#ids`) breaks layout or injects elements | `esc()` every README-derived string at render (Pitfall 10) |
| Authoring CLIs accepting raw folder/path args | Path traversal (`../` segments, absolute Windows paths) writing outside the theme folder or corrupting POSIX manifest paths | `normalisePath` + single-segment `<subject>_ui` enforcement before any write (Pitfall 7) |
| Skeleton generator overwriting authored READMEs | Irreversible loss of authored documentation (git recovery only) | Refuse without `--force`; print target path (Pitfall 8) |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Component index implies completeness | Users/AI trust that unlisted = nonexistent; `first_order_ui` looks component-free | Per-theme coverage badges/status; honest totals copy (Pitfall 6) |
| Decorative controls listed as working components | AI consumers wire up inert controls; users file "broken" reports against frozen mockups | Full descriptions travel into the index; caveats preserved (Pitfalls 5–6) |
| Theme page lacks a clear route back | `<folder>/` serves the mockup, "catalogue" links mis-target | Explicit labelled links: viewer deep link, direct file, README, root catalogue (Pitfall 2) |
| Raw one-line `catalogue.json` | Humans opening the endpoint see a wall of text | 2-space pretty-print (Pitfall 3) |
| Seed theme page with zero variants | Dead-end page that looks broken | Decided policy: omit or references-only, labelled as seed (Pitfall 9) |

## "Looks Done But Isn't" Checklist

- [ ] `generate --check` fails when *any* artifact is stale — mutate the manifest in a test and confirm root page, theme pages, `catalogue.json` and index are all reported, by name.
- [ ] Deleting/renaming a theme leaves no orphan generated page detectable by the expected-set scan.
- [ ] Every `href`/`src` in every generated artifact resolves from that artifact's directory; no leading-`/` URLs; every variant deep link targets an existing manifest page.
- [ ] `catalogue.json`: envelope versioned, `note` absent, seed shape tested and documented, `prompt_reconstructed` intact, no absolute Pages URLs, no timestamps, golden-fixture test passes.
- [ ] Component parser: `gundam_ui` (list format) yields 7 entries; a table-format theme yields its full count; CMP-less themes yield an explicit unindexed status; prose range mentions create no entries; CSS-selector/prose hook mentions are not counted.
- [ ] Reconciliation refuses the `yumeroom_ui` UI-number join and the `wipeout_ui` CMP↔COMP join (flagged unmatched, not merged); no global bare-`CMP-01` key exists anywhere.
- [ ] Prompt-entry dry-run shows a one-entry, format-stable diff; duplicate id/folder and missing provenance flag are refused; validate-after-write is part of the command's success path.
- [ ] A fresh skeleton fails validation on its scaffold markers, contains no invented CMP rows or translation pairs, and a second run cannot overwrite an authored README.
- [ ] Counts agree across artifacts or differ only by documented policy: manifest entries = JSON entries (per decision); theme pages = live themes (per decision).

## Phase-Specific Warnings

> v1.1 phases are not yet numbered in `.planning/ROADMAP.md` (only v1.0 is listed; STATE shows 0 phases defined). Names below are the recommended grouping; the roadmap creator assigns numbers. Recommended order: **(A) foundation + CATL-11 → (B) CATL-10 → (C) CATL-12 → (D) WORK-10/11**, because the artifact registry and public-schema freeze must precede everything built on them, and the authoring CLIs must emit formats the other three features have already defined.

| Phase Topic | Likely Pitfall | Mitigation |
|-------------|---------------|------------|
| A — Artifact registry + `catalogue.json` (CATL-11) | One-file gate stretched instead of rebuilt; verbatim manifest dump; seed shape by accident | Registry + set-equality `--check` first; whitelist mapper + golden test; seed decision encoded (Pitfalls 1, 3, 9) |
| B — Per-theme variant pages (CATL-10) | `index.html` name collision; root-authored links one level too shallow; silent page-0 fallback | Frozen non-`index` filename; `relHref` helper + link-resolution test (Pitfalls 1, 2, 9) |
| C — Component index (CATL-12) | Single-format parser; number-based joins; grep-counted hooks; completeness theatre | Dual-format parser + fixtures; composite keys + flagged-unmatched reconciliation; manifest-page scan + coverage schema (Pitfalls 4, 5, 6) |
| D — Authoring CLIs (WORK-10/11) | Unsafe manifest writes; provenance defaults; skeletons that pass gates while empty/invented | Validate-before-write + atomic write + explicit provenance; facts-plus-TODO skeleton + scaffold-marker gate (Pitfalls 7, 8) |

## Sources

- Repo inspection (2026-12-06, this research): `.planning/PROJECT.md` (v1.1 targets CATL-10/11/12, WORK-10/11, lines 11-19; constraints lines 64-70), `.planning/milestones/v1.0-ROADMAP.md` (deferred `data-component` hooks on `first_order_ui`, decorative controls documented-not-fixed), `.planning/milestones/v1.0-REQUIREMENTS.md:52-67` (v2 requirements now promoted), `.planning/STATE.md` (PowerShell 5.1 quoting hazards, seed semantics).
- `scripts/catalog.mjs:119-144` (single-artifact `--check`), `scripts/lib/render.mjs:12,90-105,132,384-412` (generator marker, baked-data subset schema, hash routing, silent page-0 fallback), `scripts/lib/validate.mjs:17,144-152,318-391` (folder regex, marker exception, DOCS-01 gate limits), `scripts/lib/manifest.mjs:14,30-43,57-162` (schema version check, `normalisePath`, manifest invariants).
- Corpus counts (node scripts over tree, 2026-12-06): 22 manifest entries (21 live + 1 seed), 25 manifest pages; CMP mentions per theme 9–12 across 18 themes, 0 in `harry_potter_moodboard_ui`/`metro_ui`/`shoes_ui`; hooks — `gundam_ui/index.html` 7× `data-component="CMP-nn // NAME"`, `yumeroom_ui` 7+7× `data-ui-component` with divergent secondary attributes (UI-number scramble vs README), `wipeout_ui/design-system-reference.html` 7× `data-component="COMP-nn: NAME"`, `first_order_ui` none; decorative-control notes in `tape_deck_ui`, `cyberpunk_ui`, `blueprint_cad_ui`, `financial_audit_ui` READMEs; manifest `note` fields at `mockups.json:42,83,236,273,537,772,807,835`.
- v1.0 research baseline `.planning/research/PITFALLS.md` (2026-12-05) — excluded from repetition per scope note above; its gate/marker design is the system these pitfalls extend.

---
*Pitfalls research for: kracked_designs v1.1 Catalogue Depth (CATL-10/11/12, WORK-10/11)*
*Researched: 2026-12-06*
