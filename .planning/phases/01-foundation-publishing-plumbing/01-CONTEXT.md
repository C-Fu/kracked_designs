# Phase 1: Foundation & Publishing Plumbing - Context

**Gathered:** 2026-12-05
**Status:** Ready for planning
**Mode:** Auto-generated (infrastructure phase, smart-discuss minimal context)

<domain>
## Phase Boundary

The repo is fully version-controlled, publishable byte-for-byte from the root, and has a manifest + validator that every later phase must pass — so reorganisation and catalogue generation are safe and drift-proof.

Delivers: baseline commit of every existing mockup/folder/reference, `.nojekyll`, a decision + mechanism for keeping `.planning/` off the published site, `mockups.json` manifest (seeded), `scripts/catalog.mjs` validator, and the `scripts/reorganize.mjs` skeleton.

Does NOT deliver: any file moves (Phase 2), any README authoring (Phase 3), any generated catalogue UI (Phase 4).

</domain>

<decisions>
## Implementation Decisions

### OpenCode's Discretion
All implementation choices are at OpenCode's discretion — pure infrastructure phase. Use ROADMAP phase goal, success criteria, and the verified research in `.planning/research/` to guide decisions.

Hard constraints already locked by research and the user:
- GitHub Pages branch deploy from `master` / `(root)` + committed `.nojekyll`.
- Stock Node ESM (`.mjs`), zero npm dependencies.
- Manifest paths are POSIX-only.
- Moves use `git mv` via `execFile` and must be idempotent and hash-verified.
- Never edit mockup HTML (non-destructive).
- On this machine, invoke the SDK as `node scripts/gsd.mjs query …` (PowerShell corrupts JSON args).

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/gsd.mjs` — verbatim-argv SDK wrapper that loads `git.env` (repo-local git identity + remote). Reuse for all commits.
- `scripts/load-git-env.ps1` / `.sh` — identity/remote/PAT loaders, already verified working.
- `.gitignore` / `.gitattributes` — already guard `git.env` (ignore + `-diff -merge -text`).

### Established Patterns
- Commits go through the SDK wrapper so planning artefacts travel with their code.
- Research consensus: validator + generator are pure functions of (manifest, disk); exit non-zero on drift.

### Integration Points
- `mockups.json` at repo root is read by the Phase 4 generator.
- `scripts/catalog.mjs` is extended (not replaced) in Phases 2–3 and drives generation in Phase 4.
- `.nojekyll` must land in this phase's baseline commit, before any GitHub Pages deploy.

</code_context>

<specifics>
## Specific Ideas

- Baseline commit must include the author's hand-started `teenage_engineering_ui/` folder as-is.
- The root duplicate `cyberpunk_hud_inventory_interface_dark.html` stays in the baseline (deleted in Phase 2) so the baseline is a true snapshot.
- The four ~91 MB reference clips remain in `references/` for the baseline snapshot; compression happens before they are committed as theme assets in Phase 2.

</specifics>

<deferred>
## Deferred Ideas

- Reference-clip compression (author does it offline) — Phase 2.
- Per-theme `references/INDEX.md` entries — Phase 2.
- CI `--check` enforcement — v2 / optional.

</deferred>
