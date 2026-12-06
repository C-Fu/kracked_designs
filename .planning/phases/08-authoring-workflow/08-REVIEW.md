---
phase: 08
status: issues_found
depth: standard
files_reviewed: 4
findings:
  critical: 0
  warning: 0
  info: 4
total: 4
---

# Phase 8 Code Review

**Scope:** source files changed in Phase 8 (`scripts/lib/authoring.mjs`, `scripts/catalog.mjs`, `scripts/lib/validate.mjs`, plus the new suite `scripts/lib/authoring.test.mjs`) against the pre-phase baseline `34d08b8`. Inline reviewer pass (this runtime exposes no subagent-spawn tool — the same fallback recorded in Phases 5–7), standard depth, per-file analysis. Advisory gate — never blocks; per the execution instructions, critical/warning findings are fixed in-phase and infos are noted.

## Warnings found and fixed in-phase

1. **Scaffold `--title` accepted empty/whitespace/multi-line values** — `scaffold` checked only that `--title` was present, while the RESEARCH freeze (A1) requires non-empty single-line (the H1 source). An empty title would have written a malformed skeleton. **Fixed:** `catalog.mjs` refuses empty (`--title is required for scaffold`) and multi-line (`--title must be a non-empty single-line string`) titles with exit 2; pinned by the `plan02 code-review fixes` test. (Commit `4b3a0dc`.)
2. **Empty `--label`/`--variant` overrides accepted by the builders** — single-line checks passed empty strings, so a variant add could store an empty page label that shape validation then accepts. The RESEARCH flags freeze says label/variant are non-empty if passed. **Fixed:** `assertNonEmptySingleLine` in `authoring.mjs` for both builders; pinned by the same test. (Commit `4b3a0dc`.)
3. **Lib-level `scanThemeFolder` trusted the caller's folder string** — path-traversal safety (T-08-01) held at the CLI (`FOLDER_RE` guard before dispatch) and in the builders, but the exported scan itself would happily `readdir` a `../` path for any future caller. **Fixed:** the scan refuses a non-`FOLDER_RE` folder up front (UsageError); pinned by the same test. (Commit `4b3a0dc`.)

## Info findings (open, noted)

1. **Known-but-irrelevant flags are silently ignored by `add`/`scaffold`** — e.g. `add --force` or `scaffold --check` parse (both flags exist in the shared options block) and are ignored, matching the pre-existing precedent where `validate` accepts `--check`. Unknown flags still exit 2 via `parseArgs` strict mode. **Disposition: open (accepted precedent, frozen in Plan 01).**
2. **`writeManifestAtomic` surfaces a raw `TypeError` for a circular manifest** — `JSON.stringify` throws before the temp file exists, so nothing is written and no temp leaks, but the error is not wrapped as `ValidationError`. Both production callers pass JSON-parsed (acyclic) manifests through the shape-validating builders. **Disposition: open (no production path reaches it).**
3. **`renderScaffold` does not itself validate title/prompt** — the pure renderer trusts its inputs; the CLI enforces the title rules (after fix 1) and prompt rules (`resolvePromptInput`) on the only production path. **Disposition: open (documented internal contract, same trust shape as the Phase 7 loader note).**
4. **USAGE Options section does not enumerate every add/scaffold flag** — the two Usage lines show the required forms and `--dry-run`/`--force` are documented; `--folder`/`--title`/`--palette` etc. are visible only in the usage lines. **Disposition: open (docs nit).**

## Checked and clean

- Path traversal (T-08-01): `FOLDER_RE` enforced at the CLI dispatch, in `scanThemeFolder`, and in both builders; `--page` must be a bare `.html` filename present in the scan; `normalisePath` guards emitted reference paths; writes target only `mockups.json` (atomic) and `<folder>/README.md`.
- Manifest integrity (T-08-02): builders are pure (no loaded-manifest mutation; variant mode clones via `structuredClone`), the merged manifest passes `validateManifestShape` before any write, serialization is `JSON.stringify(..., null, 2) + "\n"` (byte-identical round-trip of the frozen corpus), temp is unique (`pid` + `node:crypto` random) in the repo root, and the failure path removes it — all pinned by byte-equality fixtures.
- Injection (T-08-03): single-line validation on title/subtitle/tags/label/variant; prompt refused when empty, multi-line, or carrying `TODO(author):`; manifest bytes exclusively via `JSON.stringify`.
- Data loss (T-08-04): scaffold refuses an existing README (exit 1 naming the path) in dry-run too; `--force` is the explicit whole-file replace; `--dry-run` never writes even with `--force` (fixture-pinned).
- Symlink elevation (T-08-05): both scans require `Dirent.isFile()` (a junction probe on this host confirmed `isFile() === false` for linked entries); the file-symlink fixture itself skips visibly here because this host refuses symlink creation with `EPERM` (developer-mode privilege), exactly the plan's permitted skip — never a fake pass.
- Generated-carrier exclusion: `variants.html` excluded by name and any first-2048-char `GENERATED_MARK` carrier under another name; variant references are append-only (existing author order preserved, pinned by fixture).
- DOCS-02 semantics: warn-level once per affected README with occurrence count, seeds and missing READMEs silent, plain-vs-`--strict` CLI split pinned at library and CLI level; the frozen corpus has zero `TODO(author):` occurrences so `--strict` stays green.
- Phase 7 tolerance: `parseReadmeComponents(renderScaffold(...))` deep-equals the zero-candidate result for both provenances; `collectFindings` emits zero COMPONENT findings for a skeleton; the index lists the theme with `readmeEntries 0`. `components.mjs` unmodified.
- Determinism / hygiene: no `localeCompare`, no `Date`, no subprocess or git invocation in either subcommand (grep-clean apart from prose), zero npm dependencies, stock Node builtins only; all test writes confined to `mkdtemp` roots cleaned in `after()`.
