# Phase 1: Foundation & Publishing Plumbing - Context

**Gathered:** 2026-12-05
**Status:** Ready for planning
**Mode:** Auto-generated (infrastructure phase, smart-discuss minimal context)
**Revised:** 2026-12-05 — after discovering the two-branch split on the remote

<domain>
## Phase Boundary

The two unrelated histories are joined so the repo is fully version-controlled on one branch, publishable byte-for-byte from the root, and has a manifest + validator that every later phase must pass — so reorganisation and catalogue generation are safe and drift-proof.

Delivers: branch reconciliation (`main` → `master`), `LICENSE` intake, `.nojekyll`, a decision + mechanism for keeping `.planning/` off the published site, `mockups.json` manifest (seeded), `scripts/catalog.mjs` validator, and the `scripts/reorganize.mjs` skeleton.

Does NOT deliver: any file moves (Phase 2), any README authoring (Phase 3), any generated catalogue UI (Phase 4).

</domain>

<discovered>
## Remote State Discovered (2026-12-05)

Verified with `git ls-tree`/`git hash-object`, not assumed:

| | `origin/main` | `origin/master` |
|---|---|---|
| Commits | 7 ("Add files via upload") | 8 (this GSD session) |
| Default branch | **yes** | no |
| Mockups + theme folders | yes | no |
| `LICENSE` | yes (MIT, © Adri 'C-Fu' Mansor) | no |
| `.planning/`, `AGENTS.md`, `scripts/`, dotfiles | no | yes |
| `references/` | no | no (untracked everywhere) |

- **No common ancestor** between the branches (`git merge-base` fails).
- 14 root mockups are byte-identical to `main`; `wtrp_weather_telemetry_relay_platform.html` on `main` is byte-identical to the author's local `teenage_engineering_ui/index.html`.
- All three `first_order_ui/*` files are byte-identical to `main`. The root loose copies of the First Order console and its design-system `.md` do **not** exist locally.
- `references/` is ~105 MB, of which four Wipeout MP4s are ~91 MB (largest single file 31 MB).
- Local working tree is 119.5 MB total; the `main` tree is 13.7 MB.

**Consequence:** the original "baseline commit first" step is obsolete. The mockups were never untracked in the history that matters — they were tracked on a branch we did not have checked out.

</discovered>

<decisions>
## Implementation Decisions

### Locked by the author (2026-12-05)

1. **Merge `origin/main` into `master` with `--allow-unrelated-histories`; publish from `master`.**
   The author flips GitHub's default branch to `master` manually.
2. **Conflict resolution always favours the local working tree.** Stated directive: *"Truth is always from here not git."* The on-disk files are authoritative; git must be made to agree with them, never the reverse.
3. **Reference clips go into git once compressed.** `%*.mp4` in `.gitignore` keeps the four ~91 MB originals out until the author supplies compressed replacements. The 8 reference JPGs are small enough to commit immediately. No Git LFS.
4. **The roadmap's Phase 1 was rewritten** to describe reconciliation instead of a baseline commit, before any code is written.

### OpenCode's Discretion

Everything else — manifest schema details, validator assertion classes, move-table format, CLI surface — is OpenCode's call, guided by `.planning/research/`.

Hard constraints already locked by research:
- GitHub Pages branch deploy from `master` / `(root)` + committed `.nojekyll`.
- Stock Node ESM (`.mjs`), zero npm dependencies.
- Manifest paths POSIX-only.
- Moves use `git mv` via `execFile`, are idempotent and hash-verified.
- Never edit mockup HTML (non-destructive).
- On this machine, invoke the SDK as `node scripts/gsd.mjs query …` (PowerShell corrupts JSON args).

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/gsd.mjs` — verbatim-argv SDK wrapper that loads `git.env` (repo-local identity + remote). Reuse for all commits.
- `scripts/load-git-env.ps1` / `.sh` — identity/remote/PAT loaders, verified working. Emit a harmless banner to stdout; native git stderr surfaces as a PowerShell `NativeCommandError` (exit code 0 despite the red text).
- `.gitignore` / `.gitattributes` — already guard `git.env` (ignore + `-diff -merge -text`).

### Established Patterns
- Commits go through the SDK wrapper so planning artefacts travel with their code.
- Validator + generator are pure functions of (manifest, disk); exit non-zero on drift.

### Integration Points
- `mockups.json` at repo root is read by the Phase 4 generator.
- `scripts/catalog.mjs` is extended (not replaced) in Phases 2–3 and drives generation in Phase 4.
- `.nojekyll` must land before any GitHub Pages deploy from `master`.

### Environment Notes
- PowerShell 5.1: no `&&`, no `??`. Use `;` and `if/else`.
- `Get-ChildItem`/`ConvertFrom-Json` are available; `node` is v26.13.1.
- Git 2.55 on Windows; `core.autocrlf` unset — `.gitattributes` pins `*.html text eol=lf`.

</code_context>

<specifics>
## Specific Ideas

- Preserve the mockups' uploaded history from `main`: the merge must keep both parent chains so `git log --follow` still reaches the original uploads.
- The root duplicate `cyberpunk_hud_inventory_interface_dark.html` is byte-identical to `cyberpunk_ui/index.html` but is **not** on `main`; it enters history with the merge's local-tree side and is deleted in Phase 2 with the reason recorded.
- `teenage_engineering_ui/` (author-created, not on `main`) must survive the merge untouched and stays tracked as a new folder.
- Verify post-merge integrity with git blob hashes, not `git status`, because line-ending normalisation can make an unchanged file look dirty.

</specifics>

<deferred>
## Deferred Ideas

- Reference-clip compression (author does it offline) — Phase 2 intake.
- Per-theme `references/INDEX.md` entries — Phase 2.
- CI `--check` enforcement — v2 / optional.
- Deleting the stale `origin/main` branch after the default flips — optional, post-merge.

</deferred>
