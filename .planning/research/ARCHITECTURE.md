# Architecture Research

**Domain:** Curated single-file HTML UI mockup catalogue (static, GitHub Pages)
**Researched:** 2026-12-05
**Confidence:** MEDIUM-HIGH (grounded in a full disk audit of the actual repo; hosting conventions verified against GitHub/Jekyll community sources, not a single vendor doc)

## Executive Framing

This is **not** a web application and should not be architected like one. There is no runtime, no server, no state store, and no request/response cycle. It is a **content repository with a tiny idempotent code generator strapped on**. The correct mental model is closer to a static documentation site (MkDocs/Docsy/git-book) or a "docs-as-code" catalogue:

- **Source of truth = files on disk + one authored metadata file (`mockups.json`).**
- **Everything else (root `index.html`, per-folder `index.html`, READMEs) is either authored once or generated from those two inputs.**
- **The generator is a pure function:** `(manifest, disk) -> rendered HTML files + a validation report`. Run it as many times as you like; identical inputs must produce byte-identical outputs.

The single most important architectural decision is **where each artefact is sourced from and who owns it** — because the plan mixes *hand-written* mockups, *generated* catalogue HTML, and *hand-written* READMEs in the same folders, and confusing these is the number-one way this project drifts.

---

## Standard Architecture

### System Overview

Five layers, top = authored inputs, bottom = what GitHub Pages serves. Arrows show data flow direction only.

```
┌──────────────────────────────────────────────────────────────────────┐
│  LAYER 0 — AUTHORED INPUTS (humans edit these; never generated)      │
│                                                                        │
│   ┌────────────────┐   ┌────────────────┐   ┌───────────────────┐   │
│   │  mockup files  │   │  mockups.json  │   │  README.md (root) │   │
│   │  <subj>_ui/    │   │  manifest      │   │  + references/    │   │
│   │  index.html    │   │  = metadata    │   │    INDEX.md       │   │
│   └───────┬────────┘   └───────┬────────┘   └─────────┬─────────┘   │
└───────────┼────────────────────┼─────────────────────┼──────────────┘
            │                    │                     │
            │  (read-only scan)  │  (the only spec)    │
            ▼                    ▼                     ▼
┌──────────────────────────────────────────────────────────────────────┐
│  LAYER 1 — CODE (zero-dep Node, run locally, committed output)       │
│                                                                        │
│   ┌──────────────────────┐        ┌──────────────────────────────┐   │
│   │  scripts/catalog.mjs │◄──────►│  references a single         │   │
│   │  (library, imported) │        │  templates/*.tpl? NO —       │   │
│   └────────┬─────────────┘        │  inline template literals     │   │
│            │                      └──────────────────────────────┘   │
│   ┌────────┴────────┬─────────────────┬──────────────────┐          │
│   │ validate         │ generate root   │ generate folder  │          │
│   │ (disk ↔ manifest)│ index.html      │ card/index.html  │          │
│   └────────┬─────────┴────────┬────────┴────────┬─────────┘          │
└────────────┼──────────────────┼─────────────────┼────────────────────┘
             ▼                  ▼                 ▼
┌──────────────────────────────────────────────────────────────────────┐
│  LAYER 2 — GENERATED OUTPUT (machine-owned; header-marked; regen)    │
│                                                                        │
│   ┌──────────────────────┐   ┌──────────────────────────────┐        │
│   │  /index.html         │   │  <subj>_ui/index.html         │        │
│   │  catalogue landing   │   │  per-mockup preview card      │        │
│   └──────────┬───────────┘   └──────────────┬───────────────┘        │
└──────────────┼───────────────────────────────┼────────────────────────┘
               │ iframe src=                  │ iframe src=
               ▼                              ▼
┌──────────────────────────────────────────────────────────────────────┐
│  LAYER 3 — SERVED ARTEFACTS (what the browser / visitor sees)        │
│                                                                        │
│   GitHub Pages root ── iframe ──► <subj>_ui/index.html               │
│                                       └─ this is ALSO the mockup file │
│                                          (single file = page + asset) │
└──────────────────────────────────────────────────────────────────────┘
               ▲
               │
┌──────────────┴───────────────────────────────────────────────────────┐
│  LAYER 4 — VALIDATION REPORT (stdout + optionally .planning/)         │
│  disk↔manifest mismatches, orphan folders, dead README links,         │
│  non-`index.html` folders, forbidden root *.html, size/dup warnings   │
└──────────────────────────────────────────────────────────────────────┘
```

### The Critical Boundary (read this twice)

There is **exactly one collision** in this design that the plan must resolve deliberately:

> **`<subj>_ui/index.html` is simultaneously (a) the authored mockup and (b) the generated preview card.**

These two are mutually exclusive. You cannot both serve the mockup and serve a generated card at the same path.

**Recommended resolution (Option A — selected):**

| Path | Role | Owner |
|------|------|-------|
| `<subj>_ui/index.html` | the **mockup itself** (served directly, iframe target) | authored, never generated |
| `<subj>_ui/README.md` | the design doc | authored once (or templated-then-edited) |
| `/index.html` (root only) | the **generated catalogue** with live iframe cards | generated, regenerable |

The per-folder "index cards" in the original brief become **sections of the single root `index.html`**, not separate generated files inside each folder. This is the correct call because:

1. **The mockup owns its folder's `index.html`** — it *is* the previewable page. Generating over it would destroy the artefact.
2. Folders already contain non-`index.html` HTML (`first_order_ui/first_order_bridge_tactical_console_*.html`) — a per-folder card would need special-casing anyway.
3. One root file = one generator target = simplest idempotency story, simplest diff, simplest "regenerate and commit" workflow.

> **Rejected — Option B (generated per-folder gallery `index.html`, mockups renamed to `mockup.html`):** breaks the PROJECT constraint that every folder's mockup is named `index.html` for predictable/iframe-previewable links, and forces churn on committed mockups. Do not do this.

> **Variant — Option C (root index only, folder `index.html` untouched):** this *is* Option A; keep it. If a human ever wants a per-folder landing page, it is authored by hand and marked accordingly, never generated into `index.html`.

### Component Responsibilities

| Component | Responsibility | Owns / Boundary | Typical Implementation |
|-----------|----------------|-----------------|------------------------|
| `mockups.json` (manifest) | The single declarative spec: one entry per mockup — `folder`, `title`, `subtitle`, `prompt`, `prompt_reconstructed` (bool), `tags[]`, `palette[]`, `density` (`consumer`\|`enterprise`), `references[]`, `order`, `status` (`live`\|`draft`\|`archived`). | Authoritative metadata. **Never holds HTML.** | Hand-authored JSON, schema-validated by the script. Stable key order for clean diffs. |
| `scripts/catalog.mjs` (lib + CLI) | Pure functions: `loadManifest()`, `scanDisk()`, `validate()`, `renderRootIndex()`. Exposes a CLI: `node scripts/catalog.mjs validate` / `generate` / `--check`. | The only code that reads manifest + disk. No network, no deps. | ES module, `node:fs`, `node:path`. `import.meta.url` for repo-root resolution. |
| Root `/index.html` | Catalogue landing page: hero, filter/search (optional, progressive-enhancement JS), grid of cards each embedding the mockup in a lazy `<iframe loading="lazy">` + an always-present "Open mockup ↗" link. | **Generated.** Marked with a header comment. Safe to overwrite. | Single self-contained HTML (inline CSS/JS), inline ESM `<script type="module">` that may fetch `mockups.json` for client-side filtering. |
| `<subj>_ui/index.html` | The mockup (interactive demo). | **Authored.** Never touched by the generator. | Existing single-file mockups, moved via `git mv`. |
| `<subj>_ui/README.md` | Per-theme doc: design language, tokens, prompt (flagged if reconstructed), translation table, components, references. | **Authored** (optionally *seeded* by generator once, then human-edited; never regenerated). | Markdown following the `gundam_ui`/`first_order_ui` house format. |
| Root `/README.md` | Curation premise + prompt formula + index table (links into folders). | **Authored**, but its *table of mockups* is a candidate for generation (Option: `<!-- GENERATED:START -->` fence). | Markdown. |
| `references/` + `references/INDEX.md` | Raw moodboard assets (immutable provenance) + a log of unmatched assets. | **Authored inventory.** Not served by the catalogue logic. | Files + a hand-maintained index. |
| Validation report | Human-readable diff of disk vs manifest. Exit code nonzero on error. | **Ephemeral** (stdout). Never committed (or committed only to `.planning/` if desired). | `console.table`/plain text. |

---

## Recommended Project Structure

```
kracked_designs/
├── .nojekyll                      # disable Jekyll; makes served tree == repo tree
├── index.html                     # GENERATED catalogue (header-marked)
├── README.md                       # authored: premise + prompt formula + index
├── mockups.json                    # authored: the manifest (source of truth)
│
├── scripts/
│   ├── catalog.mjs                 # library + CLI (validate/generate/--check)
│   └── README.md                   # how to run, what is generated (optional)
│
├── <subject>_ui/                   # one folder per mockup (lowercase, _ui suffix)
│   ├── index.html                  # THE MOCKUP (authored, never generated)
│   ├── README.md                   # authored design doc (house format)
│   └── <assets>                    # co-located reference images/videos/code-kit
│
├── references/                     # raw moodboard source, grouped by theme
│   ├── INDEX.md                    # authored: unmatched/orphan asset log
│   ├── neo-brutalist/
│   └── wip3out/
│
└── .planning/                      # GSD state (not published)
```

### Structure Rationale

- **`mockups.json` at repo root, not inside `scripts/`:** it is content, not code. GitHub Pages will serve it (harmless JSON, and enables client-side filtering on the index without a build step). Keeping it at root makes it the obvious "edit here to add a mockup" file.
- **`scripts/catalog.mjs` as one file:** the brief is small (validate + generate one page). Splitting into `lib/`, `cli/`, `templates/` is premature. A 300–500 line single module is *easier* to audit, has zero import-path bugs, and keeps the "zero deps, stock Node" guarantee obvious.
- **`<subj>_ui/index.html` = mockup:** preserves the established house convention and makes every folder URL directly previewable (`/shoes_ui/`), which is what the iframe cards rely on.
- **`.nojekyll` at the root:** GitHub Pages runs Jekyll by default, and **Jekyll ignores files/folders whose names begin with `_`** (verified: reddit/Jekyll issue #55/StackOverflow). Our folder names end in `_ui` (safe today), but any future `_partials/` or `_data/` would silently 404. A `.nojekyll` makes the served tree identical to the repo tree — which is a hard requirement for "no build step in CI". **Add this before the first Pages deploy.**

---

## Architectural Patterns

### Pattern 1: Single-source manifest, generated presentation

**What:** `mockups.json` is the only place mockup metadata lives. The root `index.html`, the README mockup table (optionally), and any future JSON-driven consumers all *derive* from it.
**When to use:** Always — this is the spine of the project.
**Trade-offs:** + one edit point, + consistent cards, + diff-friendly; − adds indirection (new mockup = edit JSON *and* create folder), − JSON is less pleasant than Markdown for long prose prompts (mitigated: keep `prompt` as plain string, prose lives in README).

```jsonc
// mockups.json — one entry per mockup, array keeps curated order explicit
{
  "version": 1,
  "generated_note": "This file and /index.html are the catalogue's contract. Edit by hand; run `node scripts/catalog.mjs generate`.",
  "mockups": [
    {
      "folder": "gundam_ui",
      "title": "HOME-SPEC // Personal Household Inventory",
      "subtitle": "Exploded-view schematic inventory system",
      "density": "consumer",
      "tags": ["inventory", "schematic", "line-art"],
      "palette": ["#ece9e2", "#121315", "#3fe0d0"],
      "prompt": "Generate a one page html mockup for an inventory web app for homes…",
      "prompt_reconstructed": false,
      "references": ["engine-alt-views.jpg"],
      "status": "live",
      "order": 1
    }
  ]
}
```

### Pattern 2: Generated-file provenance header (idempotency contract)

**What:** Every generated file starts with a fixed, scrollable marker declaring it machine-owned and how to regenerate it. The generator refuses to overwrite a file whose header is *missing or different* (i.e. a human-edited file) unless `--force` is passed.
**When to use:** Root `index.html` (and any `<!-- GENERATED -->` fence inside README).
**Trade-offs:** + safe re-runs, + obvious to a human, + enables `--check` in CI later; − one extra guard branch.

```html
<!doctype html>
<!--
  GENERATED FILE — DO NOT EDIT BY HAND.
  Source: mockups.json  ·  Generator: scripts/catalog.mjs
  Regenerate: node scripts/catalog.mjs generate
  Any manual edits will be overwritten.
-->
<html lang="en">…
```

```js
// generator guard (pseudocode)
const MARKER = 'GENERATED FILE — DO NOT EDIT BY HAND';
function canWrite(dest, force) {
  if (!fs.existsSync(dest)) return true;                 // new file, fine
  const head = fs.readFileSync(dest, 'utf8').slice(0, 512);
  if (head.includes(MARKER)) return true;                // our own output
  if (force) return true;                                // explicit override
  throw new Error(`${dest} exists and is not generated. Refusing (use --force).`);
}
```

### Pattern 3: Idempotent, deterministic rendering (no drift)

**What:** `generate` produces byte-identical output for identical inputs. Achieved by: (a) no timestamps in output (or a *stable* `version`/`commit` only), (b) sorting any unordered collections (tags, references) or relying purely on explicit `order`, (c) deterministic JSON formatting for any embedded data, (d) LF endings (matches `.gitattributes`: `*.html text eol=lf`).
**When to use:** Always — "regenerate and commit" is the whole workflow.
**Trade-offs:** + `git diff` is empty when nothing changed, + reviewer trust, + enables `--check` (exit 1 if disk output ≠ generated output); − must resist the temptation to stamp `new Date()` into the page.

### Pattern 4: Directory-scan-as-truth validator (disk is the oracle for existence)

**What:** `validate` scans `*/index.html` on disk and reconciles against `mockups.json` **both ways**:
- **manifest → disk:** every manifest entry must have a folder whose `index.html` exists.
- **disk → manifest:** every `*_ui/` folder with an `index.html` must have a manifest entry (else: "orphan — add to manifest or remove folder").
Plus secondary checks: no stray `*.html` at repo root (the reorganisation is "done" when this holds), README exists per folder, folder name matches `^[a-z0-9-]+_ui$`, references listed exist, palette entries are `#rrggbb`.
**When to use:** Before every `generate`, and as the Phase-gate for "reorganisation complete".
**Trade-offs:** + catches drift in either direction, + **doubles as the acceptance test for the file-move phase**; − requires a manifest entry even for "I just dropped a folder in" (that's the point — it forces cataloguing).

### Pattern 5: Progressive-enhancement index (works without JS / CDN)

**What:** The root `index.html` is a **fully rendered HTML grid** (from the manifest at generate time) with every card containing a real `<a href="<folder>/">Open ↗</a>`. Client-side JS is *additive only* — a search box / tag filter that hides cards. If Tailwind/fonts/JS fail to load, the catalogue still lists every mockup with working links.
**When to use:** Mandatory — PROJECT constraint: "Pages index must degrade gracefully."
**Trade-offs:** + robust offline/slow-load, + no flash-of-empty-grid, + SEO/a11y; − the generator must render the grid server-side (no "fetch JSON then map" for the primary content).

```html
<!-- Rendered statically by the generator; JS only filters -->
<article class="card" data-tags="inventory schematic">
  <iframe loading="lazy" src="gundam_ui/" title="HOME-SPEC inventory mockup"></iframe>
  <a href="gundam_ui/">Open mockup ↗</a>
</article>
```

### Pattern 6: One script, two commands, one exit-code contract

**What:** CLI surface is intentionally minimal:
```
node scripts/catalog.mjs validate   # disk ↔ manifest; exit 1 on error
node scripts/catalog.mjs generate   # (runs validate first) writes root index.html
node scripts/catalog.mjs generate --check  # exit 1 if output would differ (dry-run diff)
```
**When to use:** This is the entire interface. Resist adding subcommands (no `watch`, no `serve`, no `init` — those are deps/servers the PROJECT forbids or don't earn their keep).
**Trade-offs:** + trivial to remember, + `--check` gives a future CI/Pages guard "for free" without adding CI now; − none meaningful at this scale.

---

## Data Flow

### Primary flow: mockup file on disk → card on the live site

```
AUTHOR                DISK                          GENERATOR (stock Node)            PUBLISHED
──────                ────                          ───────────────────────           ─────────
1. git mv root         <subj>_ui/index.html  ──┐
   .html → folder/                                 │  scanDisk()
2. edit mockup.json    mockups.json ──────────────┼──► validate()
   (add entry)                                     │     ├─ manifest↔disk reconcile
3. run generate ───────────────────────────────────┘     ├─ README exists? no → warn
                                                         └─ palette/refs/tags sanity
                                                              │
                                                              ▼
                                                        renderRootIndex()
                                                              │
                                                              ▼
                                                  write /index.html (header-guarded)
                                                              │
                                                              ▼
                                          git add index.html && commit && push
                                                              │
                                                              ▼
                                          GitHub Pages serves repo root verbatim (.nojekyll)
                                                              │
                                                              ▼
                       visitor ── GET / ──► /index.html ── iframe src="<subj>_ui/" ──► mockup renders
                                          └────── "Open mockup ↗" ──► <subj>_ui/index.html (same doc)
```

**Key invariant:** the **only** arrow from "generator" to "served artefact" is writing `index.html`. The generator never writes into `*/index.html` (mockups) or `*/README.md`. This one-directional flow is what guarantees "run it again, nothing breaks."

### Reverse flow A: maintenance / drift detection

```
disk (new/renamed/missing folders)  ──►  scanDisk()  ──►  validate()  ──►  report (stdout, exit code)
                                                                              └─ human fixes manifest OR moves files
```

### Reverse flow B: asset path integrity after a move

```
moved <subj>_ui/index.html  ──►  grep for (src|href) that are relative  ──►  check target exists under new folder
                                                                              └─ root mockups audited: ZERO local refs → safe
```

**Audit result (verified on disk):** all 17 root mockups are **fully self-contained** — `src`/`href` scan found **no local file references** (only `https://` CDN, `data:`, `#`). Therefore moving them into folders **cannot break asset paths**. (Only `harry_potter_moodboard_ui` has a `mailto:` link, irrelevant to moves.) This materially de-risks Versions of the reorganisation: mockups are the *easiest* thing to move; assets/README references are the risk.

### State management

There is **no runtime state**. The "state" is:
- **Persistent:** the git working tree + `mockups.json`.
- **Derived:** `index.html` (regenerable, disposable).
- **Ephemeral:** the validation report (stdout).

Treat `index.html` like a compiled artefact: it may be committed for Pages, but it is never hand-edited and never the source of truth.

---

## Scaling Considerations

"Scale" here = **number of mockups** and **number of maintainers**, not users (the site is static; user scale is a CDN concern GitHub handles).

| Scale | Architecture Adjustments |
|-------|--------------------------|
| ~20 mockups (now) | Current design. One root index, one JSON, one script. Nothing more. |
| ~50–100 mockups | Root index grows large → add **client-side filter/search** (already scaffolded via `data-tags`), **lazy iframes** (`loading="lazy"`), and **category sections/anchors** from a `tags`/`category` field. Manifest gains `group` ordering. Still one file. |
| 100+ / multi-contributor | Split `index.html` generation into paginated or per-category pages (still generated), enforce `--check` in a pre-commit/CI step, and consider generating `README.md` tables from the manifest (single source). Only then consider a real SSG — and only if authoring pain exceeds the zero-dep constraint. |

### Scaling Priorities
1. **First bottleneck:** root `index.html` load weight (N iframes). *Fix:* lazy-load every iframe; render a static poster/placeholder until in view. This is the only "performance" knob that matters.
2. **Second bottleneck:** manifest ↔ README divergence as contributors grow. *Fix:* generate README index tables from the manifest behind `<!-- GENERATED:START/END -->` fences.
3. **Third bottleneck (rare):** Pages rate/size limits from large reference media (3× `JORDANTRIANGLEPF*.png` ≈10.5 MB). *Fix:* these are unreferenced → log in `references/INDEX.md`, consider Git LFS or removal — an *inventory* decision, not an architecture one.

---

## Anti-Patterns

### Anti-Pattern 1: Generating over the mockup (`<subj>_ui/index.html`)
**What people do:** Run a "per-folder card generator" that writes `index.html` in each folder.
**Why it's wrong:** It **destroys the mockup** — the folder's `index.html` *is* the artefact. Silent data loss on the next run; contradicts the "non-destructive, no redesign" constraint.
**Do this instead:** Option A — generator writes **only** the root `index.html`; folders keep the authored mockup at `index.html`. Per-folder "cards" are sections of the root page.

### Anti-Pattern 2: Hand-editing generated files
**What people do:** Tweak a card title directly in the published `index.html`.
**Why it's wrong:** Next `generate` wipes it; drift between manifest and site; the "single source of truth" claim becomes a lie.
**Do this instead:** Edit `mockups.json`, regenerate. The provenance header + overwrite guard make tampering loud instead of silent.

### Anti-Pattern 3: `git mv` before a baseline commit (or on untracked files)
**What people do:** Run the move plan on the current working tree.
**Why it's wrong:** **Verified on disk:** every mockup, folder, and `references/` is currently **untracked** (`git status` shows them as `??`; only `.planning/` and `.gitattributes` are committed). `git mv` on an untracked file **fails** ("not under version control") — so history preservation is *impossible until a baseline commit exists.* A plain `Move-Item` would "work" but **loses the ability to track rename history** (Git would see delete+add; rename detection could still pair them later, but only within a single commit boundary).
**Do this instead:** **Commit the entire current state first** (`git add -A && git commit -m "baseline: capture current 17 mockups + folders + references"`), *then* `git mv` in batches. See Build Order.

### Anti-Pattern 4: Timestamp/random in generated output
**What people do:** Stamp `Generated: <now>` or shuffle tag order into `index.html`.
**Why it's wrong:** Every run produces a diff; `--check` always fails; reviewers can't tell real changes from noise; "idempotent" is violated.
**Do this instead:** No volatile fields. If provenance is wanted, emit only stable data (`manifest.version`, sorted tags). Deterministic output is the feature.

### Anti-Pattern 5: Relying on Jekyll / missing `.nojekyll`
**What people do:** Deploy and hope; name a folder `_data` or a file `_card.html`.
**Why it's wrong:** Jekyll (Pages default) **ignores `_`-prefixed paths** and can rewrite/mangle content; "no build step" is violated in spirit (Pages builds it). Underscore paths 404 silently.
**Do this instead:** Ship a root **`.nojekyll`** so Pages serves the repo verbatim. Keeps behavior reproducible locally vs. live.

### Anti-Pattern 6: Manifest as the only existence check (no disk scan)
**What people do:** Trust `mockups.json` and generate cards for folders that don't exist (or 404).
**Why it's wrong:** Broken cards, dead iframes, and no signal that a move was half-done.
**Do this instead:** `validate` reconciles **both directions** and runs automatically before `generate`.

### Anti-Pattern 7: Heavy dependency creep ("just add gray-matter / Tailwind CLI / Vite")
**What people do:** No `.nojekyll` + a bundler + YAML front-matter parsing "for the READMEs."
**Why it's wrong:** Violates the explicit zero-dep / stock-Node / no-CI-build constraint; reintroduces the whole toolchain the project is defined against.
**Do this instead:** JSON (native), template literals (native), inline CSS (no build). If YAML ergonomics are missed, use JSON5-style comments? No — **stay on JSON**; the manifest has short values.

---

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| GitHub Pages | Branch `main`, root (`/`) source, no Actions build | Requires `.nojekyll` to serve verbatim. Public URL `https://c-fu.github.io/kracked_designs/`. Case-sensitive paths on the CDN — keep folder/file names lowercase. |
| Google Fonts / Tailwind CDN (inside mockups) | Runtime `<link>`/`<script>` inside each mockup | Offline/preview-failure is expected → index must degrade (Pattern 5). Do not make the *catalogue* depend on these for layout. |
| Git | `git mv` for history, `git rm --cached`, `.gitattributes` (LF for html/json/mjs) | Rename detection needs a clean baseline (Anti-Pattern 3). `.gitattributes` already forces `eol=lf` on `*.html`, `*.json`, `*.mjs` — generator must emit LF too. |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| `mockups.json` ↔ `catalog.mjs` | read-only parse; schema-validate | Manifest never contains HTML; script never writes manifest. |
| `catalog.mjs` ↔ disk | `fs.readdir`/`fs.existsSync`/`fs.writeFile` | **Reads** anywhere; **writes only** root `index.html` (and only through the guard). |
| generator ↔ root `index.html` | one-way write, header-guarded | `--check` diffs generated string vs on-disk. |
| root `index.html` ↔ mockups | `<iframe src="folder/">` + `<a href="folder/">` | Folder URL resolves to its `index.html`; single-file mockups need no extra assets. |
| READMEs ↔ manifest | *recommended hand-kept* (or generated table inside fences later) | Do **not** auto-overwrite READMEs; they're authored prose. Optional: validate that listed references exist. |
| `references/` ↔ folders | `git mv` of assets; log leftovers in `references/INDEX.md` | Provenance is *human judgement* — don't automate matching. |

---

## Build Order Implications (roadmap-critical)

Ordered by dependency; each step must be green before the next. This also sequences the **file moves** safely.

```
PHASE A — BASELINE (blocks everything)
  A1. git add -A ; initial commit of 17 root *.html + 7 folders + references/
      (audit said 16; disk has 17 — wipeout_enterprise_dashboard_dark_mode.html is the extra)
  A2. add .nojekyll ; commit
  A3. verify: `git log` shows all mockups tracked; `git status` clean.
  ► Why first: git mv needs tracked files; without this the move phase is impossible.

PHASE B — MANIFEST SKELETON (independent of moves)
  B1. author mockups.json for the 7 EXISTING folders (they already follow the convention).
  B2. write catalog.mjs validate (disk↔manifest). Run it → must pass on existing folders.
  ► Why now: validates the manifest schema against real folders before mass moves.

PHASE C — REORGANISE ROOT MOCKUPS (isolated moves, low risk)
  C1. decide target folder per root file (see mapping table below); note COLLISIONS:
      - cyberpunk_hud_inventory_interface_dark.html is BYTE-IDENTICAL to cyberpunk_ui/index.html
        → do NOT move over existing; `git rm` the duplicate (or confirm) instead of overwriting.
      - cyberpunk_*_light.html → cyberpunk_ui/ (new filename, e.g. index_light.html) — keep both modes.
      - wipeout_*_dark_mode.html + wipeout_*.html → one wipeout_ui/ (rename to index.html + index_dark_mode.html).
      - imperial_bridge_tactical_console.html → likely first_order_ui/ (same Star Wars family) or soyuz_ui — a human call.
      - yumeroom_*root*.html vs existing yumeroom_ui/index.html — confirm which is canonical (lengths differ: 79886 vs 69099).
  C2. git mv in SMALL BATCHES (one theme cluster per commit), each batch:
        git mv <file>.html <folder>/index.html  (or index_<variant>.html)
  C3. after each batch: validate (folder now exists; add manifest entry), grep for broken relative refs
      (expected: none — root mockups are self-contained).
  C4. move matching reference assets into folders via git mv; log leftovers in references/INDEX.md.
  ► Ordering: moves are independent of B, but doing B first means validation catches each batch immediately.

PHASE D — MANIFEST COMPLETE + VALIDATE (data layer done)
  D1. every folder has a manifest entry (title, tags, palette, density, prompt + reconstructed flag, refs).
  D2. `node scripts/catalog.mjs validate` → 0 errors, 0 orphans, no root *.html remaining.
  ► Gate: this is "reorganisation complete" — root is clean, disk == manifest.

PHASE E — GENERATOR (presentation derived from data)
  E1. renderRootIndex() + generated-header guard + write index.html with lazy iframes + fallback links.
  E2. `generate --check` proves idempotency (run twice; second run = no diff).
  E3. commit generated root index.html.
  ► Depends on D (needs full manifest) and A (.nojekyll).

PHASE F — DOCS (authored prose, per folder)
  F1. README per folder in house format (reconstructed prompts flagged).
  F2. root README (premise + prompt formula + index).
  F3. (optional, later) generate README index table behind GENERATED fences.
  ► Can run in parallel with E; READMEs are authored, not generated.

PHASE G — PUBLISH / VERIFY
  G1. enable Pages (root, main); confirm .nojekyll; smoke-test iframes + "Open" links on the live URL.
  G2. defer CI `--check` until a second maintainer/mockup batch justifies it (not now).
```

### Recommended root-mockup → folder map (for Phase C; human-confirm collisions)

| Root file | Proposed folder | Variant handling | Flag |
|-----------|-----------------|------------------|------|
| `analog_audio_mastering_tape_deck_simulator` | `analog_audio_mastering_ui` | index.html | — |
| `architectural_blueprint_cad_spec_sheet` | `architectural_blueprint_ui` | index.html | — |
| `brutalist_financial_audit_ledger` | `brutalist_audit_ui` | index.html | — |
| `cyberpunk_hud_inventory_interface_dark` | `cyberpunk_ui` | **DUPLICATE of index.html → `git rm`, do not overwrite** | ⚠ |
| `cyberpunk_hud_inventory_interface_light` | `cyberpunk_ui` | `index_light.html` (keep both modes) | ⚠ |
| `imperial_bridge_tactical_console` | `first_order_ui` (or new) | `index_empire.html` | ⚠ human call |
| `industrial_telemetry_crt_phosphor_terminal_rack` | `industrial_telemetry_ui` | index.html | — |
| `irix_6_5_4dwm_unix_workstation_simulator` | `irix_workstation_ui` | index.html | — |
| `japanese_industrial_plc_factory_hmi_simulator` | `plc_factory_hmi_ui` | index.html | — |
| `neo-brutalist-dieter-rams` | `neo_brutalist_rams_ui` | index.html (normalise `-` → `_`) | — |
| `strategic_defense_telemetry_scada_command_console` | `scada_command_ui` | index.html | — |
| `tactile-hardware-rackmount` | `rackmount_appliance_ui` | index.html | — |
| `warm_executive_editorial_hardware_briefing` | `editorial_briefing_ui` | index.html | — |
| `wipeout_enterprise_dashboard` + `_dark_mode` | `wipeout_ui` | `index.html` + `index_dark_mode.html` | ⚠ two files→one folder |
| `wtrp_weather_telemetry_relay_platform` | `wtrp_weather_ui` | index.html | — |
| `yumeroom_2000_lo_fi_y2k_bedroom_sleep_tracker` | `yumeroom_ui` | **existing index.html differs** → `index_v2.html` or replace (human call) | ⚠ |

> Note the **manifest must model variants**: an entry may list multiple local pages (`index.html`, `index_light.html`). Add `variant` + `page` fields, or model the folder once with a `pages[]` array. Keep it simple: `folder` + `pages: [{file, variant, default}]`.

---

## Sources

- **On-disk audit** of `C:\Users\C-Fu\Documents\kracked_designs` (2026-12-05): file listing, `git status`, `git log`, byte-hash comparison, `src`/`href` relative-reference scan, font family + hex palette extraction, `.gitattributes`, `.gitignore`. (HIGH — primary evidence)
- GitHub Pages / Jekyll `_`-prefix ignore behaviour & `.nojekyll` requirement — Jekyll issue #55 (github.com/jekyll/jekyll/issues/55); reddit r/github "GitHub Pages will not serve files with leading underscores"; StackOverflow "Names starting with underscore shows errors"; next.js issue #2029. (MEDIUM — multiple corroborating community sources; official Pages docs consistent with "Jekyll is skipped if `.nojekyll` exists")
- Existing repo conventions: `gundam_ui/README.md`, `first_order_ui/README.md`, `metro_ui/README.md`, `shoes_ui/README.md`, `harry_potter_moodboard_ui/README.md` (house README format). (HIGH — primary)
- Standard static-site / docs-as-code generator architecture (manifest + template + idempotent render). (MEDIUM — pattern-level general knowledge, adapted, not cited to one vendor)

---

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Component boundaries | HIGH | Grounded in actual disk layout; the index.html collision is verifiable fact. |
| Data flow | HIGH | Single-direction write to root index; disk audit proves mockups are move-safe. |
| Idempotency / regen rules | HIGH | Header guard + no-timestamp + deterministic sort is well-established; `--check` makes it testable. |
| Build order | HIGH | Follows hard dependency (baseline commit → git mv) and the disk-verified untracked state. |
| GitHub Pages specifics | MEDIUM | `.nojekyll` / underscore behaviour corroborated by multiple community + issue sources; confirm against Pages docs at deploy. |
| Variant/collision handling | MEDIUM | Folder mapping is a reasonable proposal; two collisions (cyberpunk dark dup, yumeroom canonical) need a human decision — flagged, not asserted. |

---

*Architecture research for: curated single-file HTML UI mockup catalogue*
*Researched: 2026-12-05*
