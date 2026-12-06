# Phase 8: Authoring Workflow - Research

**Researched:** 2026-12-07
**Domain:** Stock-Node authoring CLI (`add` / `scaffold` / `validate --strict`) over the Phase 5–7 formats
**Confidence:** HIGH

## Summary

Phase 8 adds two write-side subcommands to the existing read/generate CLI and one warning code to the validator. Every format the new code emits already exists and was scouted directly in the repo: the manifest entry shape (`mockups.json` + `scripts/lib/manifest.mjs`), the dominant house README template (15 of 21 READMEs share it verbatim in structure), the validator's disk-parity/prompt-equality checks (`DOCS-01-*`), the Phase 7 CMP parser's zero-row tolerance, and the 25-artifact registry that a new theme flows through on the next explicit `generate`. The only genuinely new machinery is: (1) a deterministic disk scan that derives `pages[]`/`references[]` from a theme folder — with one critical exclusion, the generated `variants.html` that sits in every live folder; (2) entry builders that validate before writing and persist via temp-file + rename; (3) a pure scaffold renderer; and (4) a `TODO(author):` marker scan in `checkReadmes`.

Three scouted facts shape the plan. First, `JSON.stringify(JSON.parse(mockups.json), null, 2) + "\n"` reproduces the current file **byte-identically** [VERIFIED: node round-trip in this session], so D-12's whole-file rewrite produces a minimal diff. Second, on-disk HTML in every live folder is exactly the manifest pages **plus `variants.html`** [VERIFIED: PowerShell compare over all 22 folders], and on-disk `references/` files (recursive) are exactly the manifest references as a set [VERIFIED: same compare, zero diffs] — so derivation is proven against the frozen corpus, provided generated files are excluded via the existing `GENERATED_MARK` mechanism. Third, the Phase 7 parser already tolerates a zero-CMP skeleton: `checkComponents` only errors when `candidateCount > 0` [VERIFIED: scripts/lib/validate.mjs lines 462–471; scripts/lib/components.mjs lines 55–108] — Phase 8 proves this with a fixture and changes no Phase 7 code.

**Primary recommendation:** One new pure-plus-scan module `scripts/lib/authoring.mjs` (scan, derivations, entry/page builders, scaffold renderer, atomic writer), thin `add`/`scaffold` dispatch in `scripts/catalog.mjs` reusing `loadManifest`/`validateManifestShape`/`normalisePath`/`GENERATED_MARK`, and one warn-level `DOCS-02-scaffold-marker` finding in `validate.mjs` that the existing `--strict` CLI semantics promote to failure. Two plans: Wave 1 tracer (lib + CLI + marker gate + happy-path dogfood in temp trees), Wave 2 refusal/edge fixture matrix + final gate.

## User Constraints (from 08-CONTEXT.md — locked)

### Implementation Decisions

- **D-01:** Required core flags for a new theme: `--folder` and `--title` (plus prompt/provenance per D-04/D-05). `id` is derived from the folder (same derivation the manifest conventions already imply: folder is the `<subject>_ui` name, id matches it in the existing corpus — planner to confirm derivation rule against `scripts/lib/manifest.mjs` ID_RE and existing entries). Optional flags (e.g. `--subtitle`, `--tags`, `--density`, `--palette`) have sensible defaults; the full entry is shape-validated before writing (D-12), so gaps fail loudly pre-write rather than at generate time.
- **D-02:** `--palette` accepts comma-separated hexes in one flag and/or repeatable flags (both forms, combinable); every value validated as `#RRGGBB`, total 1–6 entries (manifest shape rule in `scripts/lib/manifest.mjs`).
- **D-03:** `order` auto-assigns `max(existing orders) + 1` (explicit `--order` may override). `status` is derived: `live` when manifest pages exist on disk for the folder; `seed` only via explicit `--status seed`. Never silently upgraded/downgraded.
- **D-04:** Exactly one of `--reconstructed` / `--verbatim` is required for a new theme (both or neither = usage error, exit 2). Maps directly to `prompt_reconstructed: true/false` — no silent provenance default.
- **D-05:** Prompt input: `--prompt-file` preferred (read as UTF-8, trailing newline trimmed), `--prompt` inline as fallback; supplying both is an error; supplying neither for a new theme is an error (prompt is required manifest content — no empty-string default).
- **D-06:** Variant-page add (`--folder` naming an existing theme + new page): the new page is non-default unless it is the theme's first page; `--default` when another default already exists is **refused** (usage error) — exactly-one-default is preserved by refusal, never by silently reassigning the existing default.
- **D-07:** In variant mode, prompt/provenance flags (`--prompt`, `--prompt-file`, `--reconstructed`, `--verbatim`) are refused as usage errors: prompt is theme-level, and variant add never rewrites an existing theme's prompt or provenance.
- **D-08:** The skeleton mirrors the dominant house README structure scouted from existing theme READMEs at planning time (title, exact `> "prompt"` blockquote, reconstructed marker when applicable, design-language/palette sections, components section, references) — headings and order match the house format that `validate` enforces; no invented template.
- **D-09:** Scaffold prompt/provenance input follows the same rules as `add` (D-04/D-05): `--prompt-file` preferred or `--prompt`, exactly one of `--reconstructed`/`--verbatim`. The blockquote is emitted exactly (`> "<prompt>"`); the reconstructed marker is emitted only for `--reconstructed` (matching the house contract `validate` checks).
- **D-10:** Every author-content section carries one or more exact `TODO(author): ...` hole lines where author content belongs; zero example CMP rows are emitted (the components section is TODO holes only — Phase 7's parser must tolerate this, see Phase 7 CONTEXT integration point). Disk-derived content (pages/references listings) is filled from the folder on disk, never placeholder text.
- **D-11:** If `<folder>/README.md` already exists, `scaffold` refuses (non-zero exit naming the file). `--force` overwrites the whole file with the skeleton (no merging).
- **D-12:** `add` validates the complete new entry (manifest shape via `scripts/lib/manifest.mjs` rules + disk parity: derived `pages[]`/`references[]` exist, duplicates refused — duplicate id, duplicate folder for a new theme, duplicate page path for a variant) **before** any write, then writes via temp-file-in-repo-root + rename over `mockups.json` (atomic on the same filesystem). The whole file is rewritten in the existing deterministic format (2-space indent, LF), so the diff stays minimal and reviewable. Nothing is generated and nothing is committed by `add`.
- **D-13:** Both subcommands support `--dry-run` (full validation, print the would-be entry/skeleton, write nothing) and `--json` (machine-readable result object; the dry-run and real-run shapes match apart from an explicit written/dry-run indicator). Human output otherwise follows existing CLI conventions; usage errors exit 2, validation/write failures exit 1 (existing `scripts/catalog.mjs` exit-code contract).
- **D-14:** Unresolved scaffold markers are gated through existing validate strictness semantics: any `TODO(author):` occurrence in a theme README is a **warning** in plain `validate` and an **error** under `validate --strict` (dedicated code), so a skeleton cannot pass `--strict` as documentation (success criterion 4) while work-in-progress scaffolds remain visible in normal runs.
- **D-15:** No TTY prompts in v1: missing required flags are usage errors (exit 2) naming what to pass. The CLI behaves identically in PowerShell 5.1, pipes, and future CI; an interactive wizard/gap-fill is explicitly deferred (REQUIREMENTS.md Out of Scope rejects interactive-only authoring).

### OpenCode's Discretion (research freezes these below)

- Exact disk-scan rules for deriving `pages[]` and `references[]` — frozen in §Disk-scan rules.
- Exact derivations when optional variant-add flags are omitted (page `label`/`variant` defaults) — frozen in §`add` design freeze.
- Exact `id`-from-folder derivation edge cases and `--status`/`--order` flag parsing details — frozen in §`add` design freeze.
- Exact JSON result-object key names and the new validate code name — frozen in §JSON shapes / §Validate gate.
- Temp-file naming/cleanup on failure paths — frozen in §Atomic write.

### Deferred Ideas

None — discussion stayed within phase scope. (Prompt-formula helper is v2 WORK-12; interactive/TTY authoring deferred per D-15.)

## Project Constraints (from AGENTS.md)

- Zero npm dependencies; stock Node ≥18 ESM (`.mjs`) builtins only; no build step in CI; Pages serves committed files as-is.
- Mockup HTML is frozen: never edited for aesthetics; this phase must not modify any existing mockup or theme README.
- Moves use `git mv` (no moves in this phase); catalogue/index must degrade gracefully (unchanged by this phase).
- PowerShell 5.1 is first-class: no `&&`/`||`/`??`/backtick tricks in inline `node -e`; non-trivial checks go in files under `%TEMP%\opencode\`.
- `gsd-sdk` cannot receive JSON args through PowerShell quoting; use `node scripts/gsd.mjs query …` for SDK calls.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| `add` entry building + atomic manifest write | Local CLI process (author's machine) | — | Authoring is a deliberate local step; Pages/CI never run it (D-12/D-15) |
| `scaffold` skeleton rendering + write | Local CLI process | — | Same local-only write boundary; output is a committed source file a human then edits |
| `TODO(author):` marker gate | Validator library (`validate.mjs`), strictness owned by CLI | — | Existing split: `collectFindings` returns levels, `catalog.mjs` owns exit codes |
| Generated artifacts for a new theme | Existing `generate` registry (Phases 5–7) | — | `add`/`scaffold` write sources only; author runs `generate` explicitly afterwards |

## Standard Stack

No new dependencies of any kind. Everything below is verified present in the repo / local runtime.

### Core (existing, reused — do not reimplement)

| Library / module | Version | Purpose | Why standard here |
|------------------|---------|---------|-------------------|
| Node.js | local v26.13.1 [VERIFIED: `node --version`]; floor 18.13+ for `util.parseArgs` | Runtime | Project STACK floor; existing CLI already depends on `parseArgs` |
| `node:util` `parseArgs` | builtin | Flag parsing (strict mode, exit 2 on unknown) | Existing `catalog.mjs` pattern lines 94–110 |
| `node:fs/promises` (`readdir` withFileTypes, `readFile`, `writeFile`, `rename`, `rm`) | builtin | Disk scan, prompt-file read, atomic write | All existing libs use it; `rename` is same-volume atomic via libuv |
| `scripts/lib/manifest.mjs` | — | `loadManifest`, `validateManifestShape`, `normalisePath`, `DENSITIES`, `STATUSES`, `ID_RE`/`HEX_RE` rules | Single source of manifest shape (D-12 reuse mandate) |
| `scripts/lib/render.mjs` `GENERATED_MARK` | — | Excluding generated files from derivation | Same marker `validate` uses for loose-root exemption |
| `scripts/lib/validate.mjs` `RECONSTRUCTED_MARKER`, `FOLDER_RE` | — | Marker literal + folder regex single sources | `RECONSTRUCTED_MARKER` already exported; `FOLDER_RE` needs a one-line additive export |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Atomic temp+rename in repo root | Direct `writeFile(mockups.json)` | Rejected by D-12: a crash mid-write corrupts the only hand-edited source |
| `parseArgs` `multiple: true` for repeatable `--palette`/`--tags` | Hand-rolled argv scan | Rejected: existing CLI pattern is `parseArgs` strict; hand-rolled parsing loses exit-2 discipline |
| Warn-level `DOCS-02` + existing strict-promotes-warnings CLI semantics | Thread a `strict` param into `collectFindings` | Rejected: `collectFindings(rootDir)` signature is used by all existing tests; CLI-owns-strictness is the documented split (validate.mjs header) and D-14 itself says "through existing validate strictness semantics" |
| Refusing multi-line / marker-carrying prompts | Accept and escape | Rejected: a blockquote is one line; a prompt carrying `TODO(author):` would make its own scaffold fail `--strict` forever |

## Architecture Patterns

### System Architecture Diagram

```text
author flags / --prompt-file
        │
        ▼
scripts/catalog.mjs ──dispatch──▶ add ──────────────┐
        │                            scaffold ──────┤
        │ (parseArgs strict, exit 2)               ▼
        │                              scripts/lib/authoring.mjs
        │                              scanThemeFolder(root, folder)
        │                                ├─ pages[]     (top-level .html, GENERATED_MARK excluded)
        │                                └─ references[] (recursive files under references/)
        │                              buildThemeEntry / applyVariantAdd (pure)
        │                                └─ validateManifestShape(merged)  ← before any write (D-12)
        │                              renderScaffold (pure) for scaffold
        │                              writeManifestAtomic: temp-in-root + rename
        ▼
mockups.json  /  <folder>/README.md        (sources only — never generated artifacts, never git)

later, explicitly by the author:
node scripts/catalog.mjs generate ──▶ catalogue.json, index.html, <folder>/variants.html, components.*
node scripts/catalog.mjs validate [--strict] ──▶ DOCS-01-* house checks + DOCS-02-scaffold-marker (warn; strict fails)
```

### Recommended Project Structure

```text
scripts/
├── catalog.mjs            # + add/scaffold dispatch, + options, + USAGE lines (thin)
└── lib/
    ├── authoring.mjs      # NEW: scan + builders + renderer + atomic writer + flag-value validators
    ├── authoring.test.mjs # NEW: temp-tree + execFile CLI fixtures (Plan 01 core, Plan 02 matrix)
    ├── validate.mjs       # + DOCS-02-scaffold-marker in checkReadmes; + export FOLDER_RE
    ├── manifest.mjs       # unchanged (reused)
    ├── components.mjs     # unchanged (parser tolerance proven by fixture, no code change)
    └── artifacts.mjs      # unchanged (new theme flows through on author's generate)
```

### Pattern 1: Pure builder + thin CLI (house pattern, Phases 5–7)

**What:** All derivation/validation/rendering logic in `scripts/lib/authoring.mjs` as pure functions over plain data (plus one async scan and one async atomic writer); `catalog.mjs` only parses flags, dispatches, prints, sets exit codes.
**When to use:** Everywhere in this phase — it is the pattern `catalogue.mjs`/`variants.mjs`/`components.mjs` already follow, and tests import the lib directly.

### Pattern 2: Validate-before-write, then temp+rename (D-12)

**What:** Build the complete merged manifest in memory → `validateManifestShape(merged)` → serialize `JSON.stringify(merged, null, 2) + "\n"` → write to a unique temp file **in the repo root** (same directory as the target, so rename is same-volume atomic) → `rename` over `mockups.json` → on any failure `rm` the temp (force) and rethrow. Builders never touch disk.
**Temp naming (discretion frozen):** `.mockups.json.tmp-<pid>-<randomsuffix>` where suffix comes from `node:crypto` `randomBytes(6).toString('hex')` (stock builtin; no `Date`, no counter file). Collision is practically impossible and `writeFile` with default flag would truncate a same-name leftover anyway; cleanup in `finally` guarantees no leftovers on handled paths.

### Pattern 3: One scan feeds pages, references, and both listings (D-10/D-12)

**What:** `scanThemeFolder(rootDir, folder)` returns `{ pages: [{path}], references: [posixPath] }` derived once; `add` consumes it for the manifest entry, `scaffold` consumes the same derivations for its Files/Reference listings. Single source = the two subcommands can never disagree about what is on disk.
**Scan rules (discretion frozen — see §Disk-scan rules for evidence):**
- Pages: entries directly in `<folder>/` (non-recursive) where `Dirent.isFile()` (excludes directories and symlinks), name ends `.html` (case-insensitive extension check, path preserved), name is not `variants.html`, and the first 2048 chars do **not** contain `GENERATED_MARK` (read file, utf8 — same slice validate uses). Dotfiles excluded (name starts with `.`).
- References: recursive walk of `<folder>/references/` (missing dir = empty list), `Dirent.isFile()` only, dotfiles excluded, emitted as POSIX `<folder>/references/<relative-path>`, sorted code-unit ascending (`a<b?-1:a>b?1:0`, never `localeCompare` — Phase 7 precedent).
- Both scans are read-only; the scan never creates, moves, or deletes anything.

### Pattern 4: Finding-level warning for the marker gate (D-14)

**What:** `checkReadmes` already emits warn-level findings (e.g. `CHK-04-parent-access`, `CHK-06-bom` precedents); `catalog.mjs` already fails `--strict` on **any** warning (`failed = errors > 0 || (strict && warnings.length > 0)`, catalog.mjs line 158 [VERIFIED]). So the marker gate is one warn finding per affected README; the CLI's existing strictness does the promotion. No signature changes, no new summary field required.

### Anti-Patterns to Avoid

- **Deriving `variants.html` as a mockup page:** every live folder contains the generated listing; without the `GENERATED_MARK`/name exclusion, variant-add on any existing theme invents a bogus page and breaks exactly-one-default downstream.
- **Rewriting existing entries' key order:** parse+stringify preserves insertion order, but building fresh entry literals must use the corpus key order (below) or the diff churns.
- **Hand-escaping JSON or HTML by string concatenation:** manifest writes go through `JSON.stringify`; scaffold inserts the raw prompt string (it is markdown source the author owns — escaping would break prompt equality).
- **`localeCompare` anywhere:** ordering must be code-unit deterministic across machines (Phase 5/7 precedent).
- **Reading the prompt from stdin or prompting:** D-15 — flags/files only, identical under PowerShell 5.1, pipes, CI.
- **Letting `add` call `generate` or git:** D-12 — sources only. The Plan 02 dogfood asserts no artifact file appears in a temp tree after `add`.

## Codebase Scout (all claims verified by reading/running in this session)

### House README format (D-08 dominant template)

15 of 21 READMEs follow this exact structure [VERIFIED: heading census over `*_ui/README.md`]; the other 6 are older variants the validate regexes already tolerate (`gundam_ui`, `harry_potter_moodboard_ui`, `metro_ui`, `shoes_ui`, `first_order_ui`):

```text
# <Title>

<intro paragraph — TODO(author) hole in a skeleton>

---

## Original Prompt

> "<prompt>"

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.   ← only when reconstructed

---

## Design Language & System

### Colour Tokens
### Type
### Density & Materials

---

## Visual & Material Translation

---

## Key Features & Isolated UI Components

---

## Reference Material

---

## Files

---

## Notes
```

Scout facts the planner must honor:

- All 16 reconstructed READMEs carry the **identical** marker sentence `⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.` [VERIFIED: grep over corpus; `RECONSTRUCTED_MARKER` in validate.mjs is the substring `⚠️ **Reconstructed prompt**`]. Scaffold emits that exact full line (prefixed `> `) iff `--reconstructed` (D-09).
- Only `gundam_ui` quotes its prompt (`> "Generate …"`); the other 20 are unquoted (`> Generate …`) [VERIFIED: first-blockquote census]. D-09 nevertheless locks the quoted form for scaffolds. Consequence: `extractQuotedPrompt` (validate.mjs lines 387–391) returns non-null **only** for the quoted form, so a scaffolded+filled README gets the full `DOCS-01-prompt-mismatch` equality check, while most of the frozen corpus is checked only when a quoted line exists. This is intended honesty, not a bug.
- `HOUSE_SECTIONS` regexes (validate.mjs lines 318–325) require headings matching `Original Prompt`, `Design Language`, `Visual & Material`, (`Key Features`|`Isolated UI Components`), `Reference Material`, `Files`. The dominant template above satisfies all six verbatim.
- Reference Material entries in the corpus are backticked root-relative paths: `` - `wipeout_ui/references/<file>` `` [VERIFIED: wipeout README lines 83–94]. `validate` CHK-05 resolves backticked bare filenames against the theme dir and `THEME_REF_RE` paths against the root (lines 236–258, 284–291) — scaffold listings must use these exact forms so a filled skeleton passes without edits to the listings.
- Files entries are bulleted backticked bare page filenames (`` - `index.html` — description ``) [VERIFIED: wipeout README lines 100–102; gundam lines 92–93].
- Sections are separated by `---` rules; file ends with a single trailing LF; UTF-8, no BOM [VERIFIED: dominant READMEs].

### Manifest facts

- **id == folder for all 22 entries** [VERIFIED: manifest census]. `id` derivation (D-01) = the folder string itself; no `--id` flag in v1. Folder validity needs **both** `ID_RE` (`/^[a-z0-9][a-z0-9_-]*$/`, manifest.mjs line 23) and stricter `FOLDER_RE` (`/^[a-z0-9]+(_[a-z0-9]+)*_ui$/`, validate.mjs line 19, enforced as CHK-01 error). A folder passing `ID_RE` but failing `FOLDER_RE` (e.g. `foo__bar_ui`, `foo_-ui`) would produce an entry that validate then rejects — `add` must refuse it up front (exit 2).
- **Entry key order** is fixed in the corpus: `id, folder, title, subtitle, density, tags, palette, prompt, prompt_reconstructed, pages, references, order, status` (+ optional trailing `note`) [VERIFIED: key-order census]. New entries use exactly this order, without `note`.
- **Page key order:** `path, label, variant, default`. **Page paths are bare filenames** (`index.html`, `bridge-console.html`) [VERIFIED]; **reference paths are folder-prefixed POSIX** (`wipeout_ui/references/…`) [VERIFIED]. `validate` CHK-02 joins `folder + '/' + page.path` but uses references as-is [VERIFIED: validate.mjs lines 94–116].
- **Round-trip:** `JSON.stringify(parsed, null, 2) + "\n"` === current `mockups.json` bytes (28572 bytes, LF-only, no BOM, final byte `\n`) [VERIFIED: node one-liner in this session].
- **Orders** are 1..22 contiguous and array order matches order order [VERIFIED]. Downstream sorts by `order` numeric (catalogue.mjs line 31, artifacts.mjs line 45, components orderCompare, render.mjs line 110) with stable-sort tie behavior — so appending at array end with `order = max+1` keeps every consumer consistent; an explicit lower `--order` is the author's deliberate choice (documented, array position unchanged).
- **Pages order in corpus:** default page first, remaining pages in the author's order (which is code-unit ascending in all 3 multi-page themes: first_order, yumeroom, wipeout) [VERIFIED]. `orderedPages` (render.mjs lines 30–32) stable-sorts by default-flag only, preserving array order otherwise — derivation must emit default-first then code-unit ascending to match rendered order.
- **References order in corpus is author order, NOT sorted** (5 themes differ from code-unit order: cyberpunk_ui, harry_potter_moodboard_ui, metro_ui, shoes_ui, yumeroom_ui) [VERIFIED]. Therefore: new-theme derivation emits code-unit sorted (deterministic, documented); **variant mode must not re-sort existing references** — it preserves manifest order and appends only newly discovered on-disk references (code-unit sorted) that are not already listed. Re-sorting would churn untouched entries and violate D-12's minimal-diff rule.
- **Defaults:** every live theme's default page is `index.html` (21/21) [VERIFIED]. Non-index page labels in the corpus are the title-cased filename stem (`bridge-console` → "Bridge Console", `dark-mode` → "Dark Mode", `full-mockup` → "Full Mockup", `design-system-reference` → "Design System Reference") [VERIFIED] — derivation rule below is corpus-backed, not invented.
- Densities: 16 `enterprise` / 6 `consumer` [VERIFIED: census] → `--density` default `enterprise` (majority-of-corpus sensible default, D-01).
- Seed entry (`abstract_brutalist_ui`) has full shape with `pages: []`, 1 reference, no README on disk [VERIFIED]. `validate` skips seeds in house checks; CHK-03-seed-empty errors if a seed has zero references.

### Disk-scan rules (evidence)

- On-disk top-level `.html` per live folder == manifest pages **+ `variants.html`** — zero exceptions across 21 live themes [VERIFIED: folder census]. Seed folder has no top-level files, only `references/abstract-teal-poster.jpg` [VERIFIED].
- On-disk `references/`recursive file set == manifest `references[]` set for **all 22 entries**, including the seed [VERIFIED: recursive compare, zero diffs]. No `references/` subdirectory exists in the corpus today — recursive walk is still the right rule (a nested file would otherwise be silently unlisted while manifest could claim it via CHK-02).
- Top-level non-HTML files beside pages: only `README.md` and (first_order_ui) one design-system `.md` — neither is `.html`, so the pages scan is unaffected [VERIFIED].

**Frozen scan rule:** pages = top-level `Dirent.isFile()` `*.html` (extension case-insensitive) excluding dotfiles, excluding `variants.html`, excluding any file whose first 2048 chars contain `GENERATED_MARK`; references = recursive `Dirent.isFile()` under `<folder>/references/`, dotfiles excluded. Missing theme folder on disk is a precondition failure, not an empty scan (see exit table).

### Validator facts (D-14 integration)

- Finding shape `{level, code, message, path?}`; CLI groups warnings by code and fails `--strict` on any warning (catalog.mjs lines 46, 158) [VERIFIED]. `PENDING_CODES` is the empty set — every code is a real error-or-warn today.
- **Frozen corpus contains zero `TODO(author):` occurrences** in any README or `mockups.json` [VERIFIED: grep in this session (PowerShell `Select-String` over `*_ui/README.md`, root README, manifest) — none]. So adding the warn finding keeps `validate --strict` green on the real repo (proven again at the phase gate).
- `checkReadmes` iterates **manifest entries, skipping seeds**, and errors `DOCS-01-missing-readme` when absent [VERIFIED: validate.mjs lines 330–340]. The marker scan belongs inside this loop (same seed/missing semantics, no double-reporting).
- `checkReadmeLinks` (CHK-05) scans **every** `_ui` folder's README on disk, manifest or not — a skeleton in an unlisted folder gets link-checked but only CHK-03-unlisted-folder fires for the folder itself. Acceptable; `add` is expected before `validate` in the authoring flow.
- `checkComponents` (lines 424–474): COMPONENT-01 duplicate token, COMPONENT-02 unparseable candidate, COMPONENT-03 `candidateCount > 0 && entries.length === 0`. A skeleton with **zero CMP candidates** produces no COMPONENT findings and no index records from that theme (CMP-less coverage, Phase 7 D-11) [VERIFIED by code read].

### CLI facts

- Single `parseArgs({allowPositionals:true, strict:true})` call (catalog.mjs lines 94–104): unknown flags already exit 2 with usage. `add`/`scaffold` options must be added to this one options block; command dispatch is `positionals[0]`, defaulting to `validate` — new branches slot in before the `command !== 'validate'` guard (lines 148–153), leaving validate/generate branches untouched.
- Exit contract today: 0 ok / 1 errors-or-strict-warnings / 2 usage [VERIFIED: header lines 8–12]. `main().catch` maps unexpected throws to 1 with stack — authoring errors must be **typed** (usage vs validation) so the catch-all never silently converts a usage error into exit 1 with a stack trace.
- Repeatable flags: `parseArgs` `multiple: true` yields an array of strings (builtin since parseArgs introduction; local Node v26 [VERIFIED], floor 18.13+ per existing dependency). `--palette`/`--tags` are `multiple: true`; comma-splitting happens in authoring validators, not the CLI.
- Boolean provenance flags: two booleans `--reconstructed` / `--verbatim`, both default false; exclusivity is authoring-layer validation (exit 2), not parseArgs.

## `add` design freeze (within D-01..D-07, D-12, D-13, D-15)

### Mode selection

- `--folder` names a folder **in the manifest** → variant mode. Folder **not** in manifest → new-theme mode. `id` is always the folder string; duplicate-id and duplicate-folder refusals collapse to the same check when `id == folder` (both still named in messages).
- `--folder` must match `FOLDER_RE` (which also implies `ID_RE` for the derived id) and contain no `/`, `\`, or `..` — regex refusal is exit 2. The folder directory must exist under the repo root — exit 2 naming it (author creates the folder and drops the mockup/references first; `add` never creates folders).

### Flags

| Flag | Type | New theme | Variant | Default / derivation |
|------|------|-----------|---------|----------------------|
| `--folder` | string, required | required | required | — |
| `--title` | string, required | required, non-empty single-line | **refused** if passed with a different value than existing? No — refused outright (exit 2): variant add never rewrites theme fields. *Frozen: any theme-level flag in variant mode is refused.* | — |
| `--prompt` / `--prompt-file` | string | exactly one required (D-05) | refused (D-07) | — |
| `--reconstructed` / `--verbatim` | boolean | exactly one required (D-04) | refused (D-07) | — |
| `--subtitle` | string | optional, default `""` | refused | `""` (shape requires string; corpus-independent) |
| `--tags` | repeatable string, comma-splittable | optional, default `[]` | refused | `[]`; trim each, drop empties, preserve author order |
| `--density` | string | optional, must be in `DENSITIES` | refused | `enterprise` (16/22 corpus majority) |
| `--palette` | repeatable string, comma-splittable | **required** (see A2), each `#RRGGBB` (manifest `HEX_RE`), 1–6 after parsing, duplicates refused | refused | — |
| `--order` | integer string | optional | refused | `max(existing orders) + 1` (D-03) |
| `--status` | string enum | optional explicit `live`/`draft`/`seed`; otherwise derived (D-03) | refused | derived: pages on disk → `live`; no pages → only valid with explicit `seed` |
| `--page` | string | **refused** in new-theme mode (pages are derived) | **required**: bare filename (no `/`), must exist in the folder scan, must not already be a manifest page | — |
| `--label` / `--variant` | string, single-line non-empty if passed | optional; apply to the **default page only** (documented in dry-run) | optional; apply to the new page | derivation below |
| `--default` | boolean | refused (exit 2; derivation owns the default) | optional: request new page as default — **refused exit 2 when a default already exists** (D-06); allowed only when the theme has no pages yet (seed→live first page) or no default (unreachable on a shape-valid manifest) | false |
| `--dry-run` | boolean | full validation, print would-be result, write nothing (D-13) | same | false |
| `--json` | boolean | machine-readable result object (below) | same | false |

"Refused" above = usage error exit 2 naming the flag and the mode (consistent with D-07's treatment of prompt/provenance flags; theme-level mutation through variant-add is refused wholesale).

### Derivations (deterministic, visible in dry-run/JSON)

- **Pages (new theme):** scan derivation (§Disk-scan rules). Default page: `index.html` if present; else the sole derived page if exactly one; else **refuse (exit 2)** naming the found pages ("cannot derive the default page: pass… " — there is no choosing flag in v1; author must provide `index.html` or a single page). Pages emitted default-first, then code-unit ascending by path.
- **Page `variant` default:** filename stem, except `index` → `"default"` (corpus: 18/21 index pages use `variant: "default"`; sole non-index page keeps its stem).
- **Page `label` default:** title-cased stem for non-index pages (split on `-`/`_`, capitalize each word's first letter, join with single spaces — corpus-backed above). For `index.html`: `--label` if passed, else the theme `--title` (documented; author passes `--label` for a short label). In variant mode, index.html label default is likewise `--label` **required** — refused (exit 2) when omitted, because a variant page named `index.html` on an existing theme has no title fallback that makes sense… *Frozen simpler rule:* index.html label = `--label` ?? `--title` (new theme) / `--label` (variant, required). See A6.
- **References (new theme):** scan derivation, code-unit sorted, folder-prefixed POSIX.
- **References (variant):** existing manifest order preserved; scan-derived paths not already listed appended in code-unit order; listed paths are never dropped by `add` (a listed-but-deleted file is `validate`'s CHK-02 error to surface, not `add`'s to silently repair).
- **Status (new theme):** explicit `--status` wins; else derived pages non-empty → `live`; derived pages empty → refuse (exit 2) unless `--status seed`. Explicit `seed` with derived pages non-empty → refuse (exit 2, names the pages) — a seed claiming pages contradicts CHK-03-seed semantics. Explicit `seed` with zero references on disk → shape-valid but validate-invalid (CHK-03-seed-empty); `add` refuses pre-write (exit 1) because D-12 demands disk parity the validator will accept.
- **Order:** explicit must be a positive integer (`/^\d+$/`, ≥1); duplicates with existing orders are allowed by shape (author's deliberate choice, documented) — auto-assign is `max+1` (D-03), so the no-flag path never collides.

### Prompt rules (D-05 + scouted edges)

- `--prompt-file`: read UTF-8; strip a leading BOM (`\uFEFF` — PowerShell 5.1 `Out-File -Encoding utf8` writes one; STATE.md tooling notes make PS 5.1 first-class); strip trailing CR/LF characters; the result is the prompt. Unreadable/missing file = exit 1 (IO) naming the path.
- Both `--prompt` and `--prompt-file`, or neither (new theme) = exit 2 (D-05). Inline `--prompt` gets the same trailing-newline trim.
- Refused for both subcommands (exit 2): empty/whitespace-only prompt; prompt containing `\n` or `\r` anywhere (blockquote + manifest equality are single-line); prompt containing the exact substring `TODO(author):` (would self-trip the D-14 gate in its own scaffold).
- The prompt is stored **verbatim** after trimming (no inner-quote escaping — JSON.stringify handles manifest storage; scaffold wraps it in quotes, and `promptMatches` normalization + the `$`-anchored `extractQuotedPrompt` regex both tolerate inner quotes [VERIFIED by regex read]).

### Pre-write validation & atomic write (D-12)

1. Build candidate entry (new theme) or candidate updated entry (variant) as a clone — **never mutate the loaded manifest object** before validation passes (clone via `structuredClone` — stock Node ≥17 global — or JSON round-trip; manifest is JSON-safe either way).
2. Duplicate checks against the loaded manifest: same `id`, same `folder` (new theme), same page `path` within the entry (variant `--page`) → exit 1 naming the conflicting entry/page.
3. `validateManifestShape({schemaVersion, mockups: [...existing, candidate]})` (or the mutated-entries array for variant) — any throw = exit 1, nothing written. This reuses the exact rules `loadManifest` enforces, so `add` cannot write a manifest `validate`/`generate` would reject.
4. Serialize + atomic temp+rename (§Pattern 2). On success print `  ✓` human line / JSON object. **No artifact generation, no git invocation of any kind** (asserted in tests).

### JSON shapes (D-13 discretion frozen)

Success objects (human mode prints the same object pretty-printed only for `--dry-run`; real-run human mode prints a one-line `✓` summary like `generate` does):

```json
// add, new theme
{ "command": "add", "mode": "theme", "dryRun": false, "written": true,
  "folder": "demo_ui", "id": "demo_ui", "order": 23, "status": "live",
  "entry": { "...complete entry exactly as written..." } }
// add, variant
{ "command": "add", "mode": "variant", "dryRun": false, "written": true,
  "folder": "demo_ui", "id": "demo_ui",
  "page": { "path": "dark-mode.html", "label": "Dark Mode", "variant": "dark-mode", "default": false },
  "pages": ["...every page path of the updated entry, in stored order..."] }
// scaffold
{ "command": "scaffold", "dryRun": false, "written": true, "forced": false,
  "path": "demo_ui/README.md" }
```

Dry-run and real-run shapes are identical apart from `dryRun`/`written` (D-13). Errors are never JSON: they print `error: <message>` to stderr with the exit code carrying the class — matching today's parse-error behavior.

### Exit-code table (frozen for tests)

| Class | Exit | Cases |
|-------|------|-------|
| Usage | 2 | unknown/missing/conflicting flags (incl. D-04 both/neither provenance, D-05 both/neither prompt, D-07 variant-mode prompt/provenance/theme flags, `--default` in theme mode, `--page` in theme mode, missing `--page` in variant mode); `--folder` failing `FOLDER_RE`/traversal; folder missing on disk; bad `--density`/`--status` enum; bad hex, palette count ≠1–6 or duplicate hex; `--palette`/`--title` missing; non-integer/non-positive `--order`; empty/multiline/`TODO(author):`-carrying prompt; no-pages without `--status seed`; `--status seed` with pages on disk; ambiguous default derivation (multi-page, no `index.html`); `--default` when a default exists (D-06, explicitly "usage error"); variant `index.html` without `--label` |
| Validation/IO/state | 1 | duplicate id/folder/page (D-12); merged-manifest shape failure; seed with zero on-disk references; unreadable `--prompt-file`; scaffold target README exists without `--force` (D-11); atomic write/rename failure |
| Success | 0 | including `--dry-run` that passes full validation |

## `scaffold` design freeze (within D-08..D-11, D-13)

- Flags: `--folder` (required, same `FOLDER_RE` + exists-on-disk rules as `add`), `--title` (required, non-empty single-line — frozen A5: the skeleton's H1 needs it; `add`'s title is the natural value to repeat), `--prompt`/`--prompt-file` + exactly one of `--reconstructed`/`--verbatim` (D-09, same prompt rules as `add`), `--dry-run`, `--json`, `--force`. All other `add` flags refused (exit 2) in scaffold mode.
- Scaffold does **not** consult or require the manifest (works before or after `add`); folder/themeship is the author's sequencing choice. It refuses when `<folder>/README.md` exists, unless `--force` (whole-file overwrite, no merge — D-11; exit 1 refusal naming the path).
- Skeleton anatomy (dominant template above), with TODO holes (exact prefix `TODO(author): `):
  - Under `# <title>`: intro line `TODO(author): one-paragraph summary of this theme — what it is, where the language comes from, and what ships in the folder.`
  - `## Original Prompt`: exact `> "<prompt>"` line; iff `--reconstructed`, the exact corpus marker line (§House README scout). No TODO here — prompt/marker are flag-derived facts, never placeholders.
  - `## Design Language & System`: one TODO paragraph, then `### Colour Tokens` (TODO: token table from the manifest palette), `### Type` (TODO), `### Density & Materials` (TODO).
  - `## Visual & Material Translation`: TODO line (reference-element → UI translation table).
  - `## Key Features & Isolated UI Components`: TODO lines only. **Zero `CMP-\d+` tokens anywhere in the skeleton** — TODO text must avoid the token+digit shape entirely (e.g. say "document each isolated component with its token row" without writing a token). This guarantees `candidateCount === 0` in the Phase 7 parser (see §Phase 7 tolerance).
  - `## Reference Material`: one bullet per scan-derived reference, backticked root-relative (`` - `<folder>/references/<file>` ``), each suffixed ` — TODO(author): describe this reference.`; if zero references, a single `TODO(author): …` line instead (no bullets, proves the section exists for `DOCS-01`).
  - `## Files`: one bullet per scan-derived page (default-first order, same scan as `add`), `` - `<page>` — TODO(author): describe this page. ``; plus one bullet per reference as `` - `references/<file>` — TODO(author): describe this file. `` when references exist (gundam-style Files completeness) — wait, frozen simpler: Files lists pages only, plus references only if… *Frozen:* Files = pages bullets, then reference bullets in folder-relative `references/<file>` form (both TODO-suffixed). If zero pages and zero references, a single TODO line. (CHK-05 resolves bare backticked filenames against the theme dir [VERIFIED] — `references/<file>` resolves `<folder>/references/<file>` which exists by derivation.)
  - `## Notes`: TODO bullet(s).
- Disk-derived listings use the §Disk-scan rules (variants/generated excluded) — a scaffolded folder that already went through `generate` never lists `variants.html` as a mockup page (same trap as `add`).
- Output bytes: LF-only, single trailing newline, sections joined by blank lines and `---` rules exactly as the dominant template. `--force` writes via direct `writeFile` (whole-file replace is the documented semantics; atomic rename is only mandated for the manifest by D-12 — *frozen:* scaffold `writeFile` is fine because the refusal/`--force` gate plus git history bound the damage; see A10).

## Validate gate freeze (D-14)

- New code **`DOCS-02-scaffold-marker`**, level **`warn`**, emitted from `checkReadmes` once per non-seed manifest theme whose README contains one or more exact `TODO(author):` occurrences. Message names the folder, the README path, and the occurrence count (first-occurrence line number optional but frozen: include count only — keeps messages stable). `path` = `<folder>/README.md`.
- Strict behavior comes from existing CLI semantics: plain `validate` exits 0 with the warning visible/grouped; `validate --strict` exits 1 because catalog.mjs fails on any warning [VERIFIED: catalog.mjs lines 46/158]. D-14's "error under --strict" is therefore satisfied at the CLI contract level, and `collectFindings` consumers see the honest warn level (the library has no strict concept — documented split).
- No summary field change, no `printHuman` change (warnings already group by code with samples). `PENDING_CODES` untouched.
- Frozen corpus safety: zero occurrences today [VERIFIED], so `validate --strict` on the real repo stays exit 0 — the phase gate re-proves this. Tests prove: temp-tree scaffold → plain collectFindings has the warn + CLI plain exit 0 / `--strict` exit 1; after replacing TODO lines → zero warnings.

## Phase 7 tolerance (verification, no code change)

A scaffold-filled-with-TODOs README parsed by `parseReadmeComponents` yields `{entries: [], candidateCount: 0, failures: []}` **provided** the skeleton contains no `CMP-\d+` token in a candidate shape (table-row start or numbered-bold) — frozen skeleton text above guarantees zero `CMP-\d+` tokens at all. `checkComponents` then emits nothing (COMPONENT-03 requires `candidateCount > 0`) [VERIFIED: validate.mjs lines 462–471]. `buildComponentIndex` treats the theme as CMP-less coverage (Phase 7 D-11). Plan 02 pins this with a fixture through both `parseReadmeComponents` and `collectFindings` on a temp tree (zero COMPONENT findings), and `components.mjs` appears in **no** plan's `files_modified`.

## Pattern Map

| New / modified file | Role | Closest analog (verified) |
|---------------------|------|---------------------------|
| `scripts/lib/authoring.mjs` | Scan + pure builders + scaffold renderer + atomic writer | `scripts/lib/components.mjs` (pure parsers/builders + one async loader; lines 15–20 imports, 55–108 pure parse) and `scripts/lib/artifacts.mjs` (bounded on-disk scan, lines 58–88) |
| `scripts/lib/authoring.test.mjs` | Fixture suite | `scripts/lib/validate.test.mjs` (temp-tree `makeTree`, `houseReadme` helper lines 41–77, `after()` cleanup) + `scripts/lib/artifacts.test.mjs` (`execFile(process.execPath, [catalogPath, …], {cwd})` CLI pattern line 82) |
| `scripts/catalog.mjs` (dispatch) | Thin CLI branches | Existing `generate` branch (lines 120–146): load → build → act → print `✓` lines; parse block lines 94–110 |
| `scripts/lib/validate.mjs` (DOCS-02) | One warn finding in `checkReadmes` | `DOCS-01-missing-section` loop (lines 343–349) + warn precedents `CHK-04-parent-access` (line 193) |

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Manifest shape rules | New schema checks | `validateManifestShape` (manifest.mjs line 57) | D-12 single-source rule; `loadManifest` already enforces it on every read |
| Path safety/normalization | Regex sanitizers per flag | `normalisePath` + `FOLDER_RE` | Existing repo-root escape guard (manifest.mjs lines 30–43) |
| Generated-file detection | Filename denylists alone | `GENERATED_MARK` slice check (validate.mjs lines 150–151 precedent) | Marker-based exclusion survives future generated siblings |
| Prompt equality | Custom compare | Existing `DOCS-01-prompt-mismatch` after the fact | Scaffold's exact blockquote exists to satisfy it; no new check needed |
| CMP parsing for tolerance proof | Re-parse in tests by regex | `parseReadmeComponents` from components.mjs | One parser feeds index + validation (Phase 7 freeze) |
| JSON writing | String templates | `JSON.stringify(…, null, 2) + "\n"` | Byte-identical round-trip proven; templates drift |

## Common Pitfalls

### Pitfall 1: `variants.html` derived as a page
**What goes wrong:** Variant-add (or any re-scan of a generated folder) lists `variants.html` as a new mockup page; the entry gains a bogus page, default logic may pick wrong, `generate` then treats the listing as a mockup.
**Why it happens:** Every live folder contains the generated listing (21/21) [VERIFIED].
**How to avoid:** §Disk-scan rules exclusion (name + `GENERATED_MARK` slice). **Warning sign:** a scan fixture on a folder containing `variants.html` returns it in pages.

### Pitfall 2: Prompt-file BOM / CRLF from PowerShell 5.1
**What goes wrong:** `--prompt-file` written by PS 5.1 `Out-File -Encoding utf8` carries a BOM and CRLF endings; BOM lands in `mockups.json` prompt and every later equality check.
**How to avoid:** Strip leading `\uFEFF`, trim trailing CR/LF (§Prompt rules); fixture writes a BOM-prefixed CRLF prompt file.

### Pitfall 3: Whole-file manifest rewrite churn
**What goes wrong:** Rebuilding entry objects with different key order, or reformatting, turns a one-entry addition into a 28 KB diff.
**How to avoid:** Clone parsed manifest, append/mutate in place preserving key order, `JSON.stringify(…, null, 2) + "\n"` (byte-identical round-trip proven). Gate: in a temp tree mirroring the real manifest shape, add produces a diff touching only the new entry/pages.

### Pitfall 4: Skeleton TODO text creating CMP candidates or dead links
**What goes wrong:** Honest-looking TODO prose containing a token in a numbered-bold line becomes an unparseable CMP candidate (COMPONENT-02 error), or a backticked filename/path in TODO text fails CHK-05 link resolution.
**How to avoid:** No `CMP-\d+` tokens and no backticks around non-existent paths in TODO lines; listings use only scan-derived real paths. Fixture: parse skeleton → zero candidates; `collectFindings` on scaffolded temp tree → only DOCS-02 warn, zero errors.

### Pitfall 5: `--strict` semantics mistaken for a finding level
**What goes wrong:** Implementing the marker as level `error` makes plain `validate` fail on a work-in-progress scaffold (violates D-14's warning-normally rule); threading `strict` into `collectFindings` breaks every existing test signature.
**How to avoid:** Warn level + existing CLI promotion (§Validate gate freeze); tests assert both CLI exits.

### Pitfall 6: Re-sorting existing references in variant mode
**What goes wrong:** Variant-add "normalizes" references to sorted order; 5 corpus themes have author-ordered references, so unrelated entries churn.
**How to avoid:** Preserve manifest order; append only unseen scan paths (§Derivations).

### Pitfall 7: Atomic write temp in the wrong directory or leaked on failure
**What goes wrong:** Temp under `%TEMP%` makes `rename` cross-volume (Node `rename` then copies — not atomic, can partially write); temp left in repo root pollutes the tree and trips CHK-06/loose scans.
**How to avoid:** Temp sibling to `mockups.json`, unique name (§Pattern 2), `rm(force)` in `finally`; test asserts no `.*.tmp-*` entries remain after success and after a forced validation failure.

### Pitfall 8: Prompt containing the gate marker itself
**What goes wrong:** Author's real prompt text includes `TODO(author):` (dictating docs); scaffold copies it into the blockquote and `--strict` can never pass.
**How to avoid:** Refuse such prompts up front (§Prompt rules) in both subcommands.

## Edge Probe Resolution (spec-less fallback; no SPEC for Phase 8)

Deterministic probe over WORK-10/WORK-11 texts [VERIFIED: ran `edge-probe.cjs` this session] returned 3 unresolved items:

- **WORK-10 idempotency → resolved (explicit):** Re-running `add` with identical flags is refused as duplicate id/folder/page (exit 1) with `mockups.json` byte-unchanged; re-running `scaffold` without `--force` is refused (exit 1). Authored as plan truths + fixtures.
- **WORK-10 concurrency → unresolved flagged assumption:** No locking; simultaneous `add` runs each validate against the manifest they loaded, and the last rename wins the whole file — writes are never torn (atomic rename), but concurrent updates are **not** serialized. Single-author local CLI; parallel invocation is unsupported. Recorded in plan assumptions; unique temp names prevent temp collisions.
- **WORK-11 unclassified → unresolved flagged assumption:** The D-08..D-11/D-14 freezes above (exact template, marker rules, warn/strict split) are the executable WORK-11 boundary; no separate probe predicate is authored (Phase 7 precedent).

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `--title` is required for `scaffold` (H1 source) | scaffold freeze | Low — author repeats the `add --title`; a future manifest-lookup convenience is additive |
| A2 | `--palette` is **required** for a new theme (no honest default hexes exist; D-01's example list notwithstanding, a missing palette is exit 2 naming the flag) | add flags | Low — refusing beats inventing colors into the manifest; palette is author content like the prompt |
| A3 | `--density` default `enterprise`; `--subtitle` default `""`; `--tags` default `[]` | add flags | Low — all visible in dry-run/JSON before write |
| A4 | Duo of typed errors (`UsageError`→2 / validation→1) chosen by CLI dispatch, not stack traces | exit table | Low — internal module contract, pinned by tests |
| A5 | New-message walk: variant mode refuses **all** theme-level flags (title/subtitle/tags/density/palette/order/status) exit 2 | add flags | Low — D-07 extends naturally; author edits theme fields in `mockups.json` directly as today |
| A6 | Index-page label derivation: new-theme `--label` ?? `--title`; variant-mode index page requires `--label` | Derivations | Low — deterministic and documented; `--label` always available |
| A7 | Single-page folder (no `index.html`) derives that page as default; multi-page without `index.html` refuses | Derivations | Low — corpus is 21/21 index-default; refusal names found pages |
| A8 | Exit-code assignments beyond CONTEXT-labeled ones (duplicates=1, missing folder=2, unreadable prompt-file=1, existing README=1) | Exit table | Low — codes are pinned in one table; tests assert them; changing later is a one-line mapping |
| A9 | JSON result key names + `DOCS-02-scaffold-marker` code name | JSON shapes / Validate gate | Low — CONTEXT delegates both names to planning |
| A10 | Scaffold writes via plain `writeFile` (atomic rename mandated only for manifest, D-12); `--force` is the overwrite consent | scaffold freeze | Low — refusal-by-default + git history bound the loss; flagged here for checker visibility |
| A11 | `FOLDER_RE` exported additively from `validate.mjs` and imported by `authoring.mjs` (no duplicate literal) | Stack | Low — one-line export; `RECONSTRUCTED_MARKER` export precedent |

## Open Questions (RESOLVED)

1. **Exact disk-scan rules?** — RESOLVED: §Disk-scan rules (non-recursive pages with generated-file exclusion; recursive references; dotfiles/symlinks excluded; code-unit sort).
2. **Variant page label/variant defaults?** — RESOLVED: stem title-casing + stem variant (index → `default`), corpus-backed; `--label`/`--variant` override (§Derivations).
3. **Is `id` always the folder?** — RESOLVED: yes — 22/22 corpus entries [VERIFIED]; no `--id` flag in v1.
4. **DOCS code name + JSON keys?** — RESOLVED: `DOCS-02-scaffold-marker`; JSON shapes frozen above (A9).
5. **Does Phase 7 code need a tolerance change?** — RESOLVED: no — parser + COMPONENT-03 already treat zero candidates as silence [VERIFIED code]; Plan 02 fixture proves it.

## Security Domain

Security enforcement is active (ASVS L1, block on high — plan:pre security contribution). This is a local authoring CLI over the author's own working tree; no network, no auth, no secrets.

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|------------------|
| V2 Authentication | no | — (local CLI, no identity surface) |
| V3 Session Management | no | — |
| V4 Access Control | no | Filesystem permissions only; tool writes only where the author already works |
| V5 Input Validation | **yes** | `FOLDER_RE` + `normalisePath` (traversal), `HEX_RE`/`DENSITIES`/`STATUSES` enums, single-line prompt rules, duplicate refusals before any write |
| V6 Cryptography | no | — (`node:crypto` used only for a random temp suffix, not for confidentiality) |

### Known Threat Patterns for a local file-writing CLI

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Path traversal via `--folder`/`--page` (e.g. `../x_ui`, absolute paths) | Tampering | `FOLDER_RE` admits no separators/dots; page must be a bare filename found in the scan; `normalisePath` guard on every emitted path |
| Torn/corrupt `mockups.json` from an interrupted or invalid write | Tampering (integrity) | Validate-before-write + temp-in-root + rename (D-12); temp cleanup in `finally` |
| Flag-value injection into manifest/READMEs (newlines in title/label) breaking formats or equality | Tampering | Single-line validation on title/subtitle/label/variant/tags; prompt newline + marker refusals; JSON via `JSON.stringify` only |
| Accidental destruction via scaffold overwrite | Tampering (data loss) | Refuse when README exists; `--force` explicit whole-file replace only (D-11); `--dry-run` never writes, even with `--force` |
| Symlink trickery inside a theme folder redirecting scans/writes outside the repo | Elevation of privilege | `Dirent.isFile()` requirements (symlinks are not `isFile()` on `readdir` Dirents) exclude linked entries from derivation; writes target only `mockups.json` and `<folder>/README.md` under the explicit folder |

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Hand-editing `mockups.json` + README per theme | (this phase) scripted `add` + `scaffold`, then human fill + explicit `generate` | Phase 8 (final v1.1 phase) | The manifest remains the only hand-edited source pattern from v1.0; authoring just stops being manual JSON editing |

## Sources

### Primary (HIGH confidence)

- `.planning/phases/08-authoring-workflow/08-CONTEXT.md` — locked D-01..D-15, discretion areas [VERIFIED: read in full]
- `.planning/ROADMAP.md` Phase 8 + `.planning/REQUIREMENTS.md` WORK-10/WORK-11 [VERIFIED: read in full]
- `scripts/catalog.mjs`, `scripts/lib/manifest.mjs`, `scripts/lib/validate.mjs`, `scripts/lib/artifacts.mjs`, `scripts/lib/components.mjs` (parser + loader), `scripts/lib/catalogue.mjs`, `scripts/lib/render.mjs` (`GENERATED_MARK`, `orderedPages`) [VERIFIED: read in full/relevant ranges]
- Corpus censuses run this session: README heading census (21), first-blockquote census, reconstructed-marker grep (16 identical), manifest census (22 entries, key orders, densities, defaults, labels), disk-vs-manifest compares for pages (variants.html delta) and references (recursive set equality), `mockups.json` byte round-trip, `TODO(author):` corpus grep (none), baseline gates (validate --strict 0/0, generate --check 25 up-to-date, suite 123 pass) [VERIFIED: PowerShell + node commands in this session]

### Secondary (MEDIUM confidence)

- Phases 5/6/7 `VERIFICATION.md` frontmatter + truths (registry freeze, 25 artifacts, COMPONENT-01/02/03 corruption-only semantics, SHA pins) [VERIFIED: read frontmatter + goal-achievement tables]
- `07-01-PLAN.md` / `07-02-PLAN.md` plan format precedent (frontmatter, threat_model, prohibitions-as-strings, reversibility assumptions) [VERIFIED: read in full/above]

### Tertiary (LOW confidence)

- None. No web sources were needed: every pattern is codebase-internal, and Node builtin behavior used (`parseArgs`, `rename`, Dirent types) is already exercised by the existing CLI/libs.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - no new dependencies; every reused symbol read at its definition
- Architecture: HIGH - lib/CLI split, scan rules, and gate placement all follow verified in-repo precedents with corpus-proven derivation rules
- Pitfalls: HIGH - each pitfall corresponds to a scouted corpus fact (variants.html delta, author-ordered references, PS 5.1 BOM class, zero-marker corpus)

**Research date:** 2026-12-07
**Valid until:** Corpus freeze assumed; re-run the censuses if themes are added mid-phase (they parametrize by scan, so only pinned counts in tests would move — there are none in this phase's plans except real-repo gate greenness).

**Nyquist note:** `workflow.nyquist_validation=false` in `.planning/config.json` — Validation Architecture section intentionally omitted; plans carry per-task `<automated>` verifies + `<fails_when>` per house style instead.
