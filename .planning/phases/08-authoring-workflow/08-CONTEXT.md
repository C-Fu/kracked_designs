# Phase 8: Authoring Workflow - Context

**Gathered:** 2026-12-06
**Status:** Ready for planning

<domain>
## Phase Boundary

Adding the next mockup is a one-command, scriptable job that writes honest sources — and generation and commits stay deliberate, reviewable steps the author runs afterwards. Concretely, in `node scripts/catalog.mjs`:

- **`add`** records a new theme or a new variant page of an existing theme in `mockups.json` from flags/`--prompt-file` with explicit provenance, validated before it writes (atomic manifest update), refusing duplicate id/folder/page, supporting `--dry-run` and `--json`, working non-interactively under PowerShell 5.1, and never auto-generating or committing. The written entry is disk-derived (`pages[]`/`references[]` from the folder on disk, exactly-one-default preserved for variant pages), so the manifest cannot claim files that do not exist.
- **`scaffold`** generates a house-format README skeleton for a new theme from disk-derived data — exact `> "prompt"` blockquote plus reconstructed-marker contract, zero example CMP rows, greppable `TODO(author):` holes where author content belongs — and refuses to overwrite an existing README without `--force`.
- **`validate --strict`** fails on unresolved scaffold markers, so a skeleton cannot pass as documentation; once the `TODO(author):` holes are filled, validation passes and the usual `generate` + `generate --check` flow picks the new theme up in the catalogue, its variant page, and the component index.

Neither subcommand edits any existing mockup HTML, adds npm dependencies, or requires a CI build — everything runs on stock Node against committed files.

Requirements in scope: WORK-10, WORK-11 (.planning/REQUIREMENTS.md). Depends on Phases 5–7 formats (manifest entry shape, README house format + CMP parser tolerance, catalogue/variant/component artifacts — all now executed or in flight: Phase 5 verified passed, Phase 6 planned/executing, Phase 7 planned after its UI-SPEC).

</domain>

<decisions>
## Implementation Decisions

### add — flags & defaults (new theme)
- **D-01:** Required core flags for a new theme: `--folder` and `--title` (plus prompt/provenance per D-04/D-05). `id` is derived from the folder (same derivation the manifest conventions already imply: folder is the `<subject>_ui` name, id matches it in the existing corpus — planner to confirm derivation rule against `scripts/lib/manifest.mjs` ID_RE and existing entries). Optional flags (e.g. `--subtitle`, `--tags`, `--density`, `--palette`) have sensible defaults; the full entry is shape-validated before writing (D-12), so gaps fail loudly pre-write rather than at generate time.
- **D-02:** `--palette` accepts comma-separated hexes in one flag and/or repeatable flags (both forms, combinable); every value validated as `#RRGGBB`, total 1–6 entries (manifest shape rule in `scripts/lib/manifest.mjs`).
- **D-03:** `order` auto-assigns `max(existing orders) + 1` (explicit `--order` may override). `status` is derived: `live` when manifest pages exist on disk for the folder; `seed` only via explicit `--status seed`. Never silently upgraded/downgraded.

### add — provenance & variants
- **D-04:** Exactly one of `--reconstructed` / `--verbatim` is required for a new theme (both or neither = usage error, exit 2). Maps directly to `prompt_reconstructed: true/false` — no silent provenance default.
- **D-05:** Prompt input: `--prompt-file` preferred (read as UTF-8, trailing newline trimmed), `--prompt` inline as fallback; supplying both is an error; supplying neither for a new theme is an error (prompt is required manifest content — no empty-string default).
- **D-06:** Variant-page add (`--folder` naming an existing theme + new page): the new page is non-default unless it is the theme's first page; `--default` when another default already exists is **refused** (usage error) — exactly-one-default is preserved by refusal, never by silently reassigning the existing default.
- **D-07:** In variant mode, prompt/provenance flags (`--prompt`, `--prompt-file`, `--reconstructed`, `--verbatim`) are refused as usage errors: prompt is theme-level, and variant add never rewrites an existing theme's prompt or provenance.

### scaffold — skeleton
- **D-08:** The skeleton mirrors the dominant house README structure scouted from existing theme READMEs at planning time (title, exact `> "prompt"` blockquote, reconstructed marker when applicable, design-language/palette sections, components section, references) — headings and order match the house format that `validate` enforces; no invented template.
- **D-09:** Scaffold prompt/provenance input follows the same rules as `add` (D-04/D-05): `--prompt-file` preferred or `--prompt`, exactly one of `--reconstructed`/`--verbatim`. The blockquote is emitted exactly (`> "<prompt>"`); the reconstructed marker is emitted only for `--reconstructed` (matching the house contract `validate` checks).
- **D-10:** Every author-content section carries one or more exact `TODO(author): ...` hole lines where author content belongs; zero example CMP rows are emitted (the components section is TODO holes only — Phase 7's parser must tolerate this, see Phase 7 CONTEXT integration point). Disk-derived content (pages/references listings) is filled from the folder on disk, never placeholder text.
- **D-11:** If `<folder>/README.md` already exists, `scaffold` refuses (non-zero exit naming the file). `--force` overwrites the whole file with the skeleton (no merging).

### Safety, output & gates
- **D-12:** `add` validates the complete new entry (manifest shape via `scripts/lib/manifest.mjs` rules + disk parity: derived `pages[]`/`references[]` exist, duplicates refused — duplicate id, duplicate folder for a new theme, duplicate page path for a variant) **before** any write, then writes via temp-file-in-repo-root + rename over `mockups.json` (atomic on the same filesystem). The whole file is rewritten in the existing deterministic format (2-space indent, LF), so the diff stays minimal and reviewable. Nothing is generated and nothing is committed by `add`.
- **D-13:** Both subcommands support `--dry-run` (full validation, print the would-be entry/skeleton, write nothing) and `--json` (machine-readable result object; the dry-run and real-run shapes match apart from an explicit written/dry-run indicator). Human output otherwise follows existing CLI conventions; usage errors exit 2, validation/write failures exit 1 (existing `scripts/catalog.mjs` exit-code contract).
- **D-14:** Unresolved scaffold markers are gated through existing validate strictness semantics: any `TODO(author):` occurrence in a theme README is a **warning** in plain `validate` and an **error** under `validate --strict` (dedicated code), so a skeleton can never pass `--strict` as documentation (success criterion 4) while work-in-progress scaffolds remain visible in normal runs.
- **D-15:** No TTY prompts in v1: missing required flags are usage errors (exit 2) naming what to pass. The CLI behaves identically in PowerShell 5.1, pipes, and future CI; an interactive wizard/gap-fill is explicitly deferred (REQUIREMENTS.md Out of Scope rejects interactive-only authoring).

### OpenCode's Discretion
- Exact disk-scan rules for deriving `pages[]` (HTML files directly in the theme folder) and `references[]` (files under `references/`), including sort order and exclusions — must be deterministic, documented in `--dry-run`/`--json` output, and consistent with `scripts/lib/validate.mjs` disk-parity expectations. Research existing validate behaviour during planning.
- Exact derivations when optional variant-add flags are omitted (e.g. page `label`/`variant` defaults from filename) — must be deterministic, visible in dry-run/JSON output, and refuse rather than guess when derivation is ambiguous.
- Exact `id`-from-folder derivation edge cases (D-01) and `--status`/`--order` flag parsing details, within D-01/D-03.
- Exact JSON result-object key names for D-13 and the new validate warning/error code name for D-14, within the locked behaviours.
- Temp-file naming/cleanup on failure paths for D-12's atomic rename.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap & requirements (this milestone)
- `.planning/ROADMAP.md` — Phase 8 goal and success criteria 1–5 (`add` flags/provenance/atomic/duplicate-refusing/dry-run/json/no-auto-generate, disk-derived entries, `scaffold` house format + `TODO(author):` + no-clobber, `--strict` marker gate, no mockup edits/deps/CI)
- `.planning/REQUIREMENTS.md` — WORK-10 and WORK-11 text; Out of Scope (interactive-only wizard rejected, TTY gap-fill-only, auto-generate/auto-commit from `add` rejected)
- `.planning/phases/05-artifact-registry-public-catalogue-data/05-CONTEXT.md` — artifact registry the new theme must flow through on the next explicit `generate` (D-10/D-13/D-14 there); Phase 5 executed and verified passed (05-VERIFICATION.md)
- `.planning/phases/06-per-theme-variant-pages/06-CONTEXT.md` — `variants.html` artifact a new live theme picks up after generate (D-11 there: full page per live theme)
- `.planning/phases/07-component-index/07-CONTEXT.md` — component parser tolerance requirement: CMP-less/scaffold READMEs are coverage data, never errors (D-11 there, integration point: parser must tolerate zero CMP rows)
- `.planning/STATE.md` — gate definitions, accumulated decisions (one prompt per theme enforced by validate `DOCS-01-prompt-mismatch`, seed semantics), machine tooling notes (PowerShell 5.1 quoting — the reason `--prompt-file` exists)

### Codebase (CLI, manifest, validator, house READMEs)
- `scripts/catalog.mjs` — CLI entry and exit-code contract (0 ok / 1 errors / 2 usage); `add`/`scaffold` subcommands are added here
- `scripts/lib/manifest.mjs` — manifest shape rules `add` must validate against pre-write (id regex, palette 1–6 `#RRGGBB`, exactly-one-default, seed empty-pages rule, POSIX paths); `loadManifest`/`validateManifestShape` reuse
- `scripts/lib/validate.mjs` — disk-parity checks, house-README checks, prompt-equality check (`DOCS-01-prompt-mismatch`), warning/strict semantics; D-14's new code lands here
- `scripts/lib/render.mjs` — deterministic formatting/escaping conventions; generated artifacts a newly added theme flows into
- Existing theme READMEs (`<folder>/README.md` across the corpus) — the house format `scaffold` mirrors (D-08): scout heading/blockquote/marker conventions during planning; read-only reference
- `mockups.json` — the manifest `add` updates atomically; its current byte format (indent, key order, LF) is the rewrite baseline for D-12

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `validateManifestShape()` / `loadManifest()` (`scripts/lib/manifest.mjs`): the exact pre-write validation `add` must run on the candidate entry + merged manifest (D-12) — reuse, don't duplicate schema rules.
- `collectFindings()` (`scripts/lib/validate.mjs`): disk-parity and house-format findings; `add`'s derived `pages[]`/`references[]` must satisfy the same parity the validator later asserts, and D-14's marker code follows its finding levels.
- `parseArgs` strict-mode CLI pattern in `scripts/catalog.mjs` (util `parseArgs`, exit 2 on bad usage): extend with `add`/`scaffold` subcommands, repeated/comma `--palette` handling, boolean provenance flags.
- Existing deterministic JSON formatting: `mockups.json` (2-space, LF) and Phase 5's `catalogue.json` writer — D-12's rewrite format matches this precedent.

### Established Patterns
- Pure modules in `scripts/lib/*.mjs`, thin CLI in `scripts/catalog.mjs`, stock Node builtins only, zero npm deps.
- Honesty gates: prompt equality between README quote and manifest is already enforced (`DOCS-01-prompt-mismatch`); scaffold's exact blockquote + marker contract (D-09) exists so the same check validates filled skeletons, and D-14 extends the gate to unresolved markers.
- Generation and validation are separate explicit steps (`generate` writes artifacts, `--check` is the drift gate, `validate --strict` is the pre-commit gate) — `add`/`scaffold` write sources only (D-12/D-13), preserving that separation.
- PowerShell 5.1 is a first-class environment (STATE.md tooling notes): file-based prompt input, no TTY dependence, no shell-quoting-sensitive required syntax (D-15, D-02/D-05).

### Integration Points
- `mockups.json`: atomic temp+rename update (D-12); duplicates refused pre-write (D-06).
- `validate --strict`: new `TODO(author):` marker code (D-14); filled skeletons must pass all existing house checks (prompt blockquote equality, marker contract).
- `generate` (explicit, author-run): after `add` + filled scaffold, the new theme appears in root catalogue, its `variants.html`, and the component index with no CLI changes — dogfood this flow in tests (success criterion 4).
- Phase 7 component parser: scaffold READMEs with zero CMP rows parse as CMP-less coverage data (never corruption errors).

</code_context>

<specifics>
## Specific Ideas

- The authoring flow is deliberately two explicit steps: scripted source-writing now (`add`/`scaffold`), human review + `generate` + commit afterwards — the CLI never reaches for generation or git (success criterion 1, D-12).
- Provenance is a first-class, non-defaultable input (D-04): every prompt entering the manifest carries an explicit reconstructed-vs-verbatim assertion, matching the corpus's existing `prompt_reconstructed` honesty convention.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope. (Prompt-formula helper assembling prompts from the root README phrase table is v2 WORK-12; interactive/TTY authoring assistance deferred per D-15.)

</deferred>

---

*Phase: 8-Authoring Workflow*
*Context gathered: 2026-12-07*
