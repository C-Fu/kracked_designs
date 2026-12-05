# Phase 2: Theme Reorganisation - Pattern Map

**Mapped:** 2026-12-05 · **Files analyzed:** 9 targets · **Analogs found:** 9 / 9
Grid rule: mockups at root are legacy; new/moved files take owning phase — no new framework patterns, only Phase 1 conventions.

## File Classification

| Target (create/modify) | Role | Data flow | Closest analog | Match |
|---|---|---|---|---|
| `mockups.json` (+16 entries) | config/manifest | transform | existing 8 entries, `mockups.json:4-155` | exact |
| `scripts/lib/validate.mjs` (promote codes) | utility (pure checks) | batch | `validate.mjs:20-24, 279-314` | exact |
| `scripts/lib/moves.mjs` (table only, if edits) | engine data | file-I/O | `moves.mjs:29-180` | exact |
| `scripts/catalog.mjs` (only if new subcommand) | CLI | request-response | `catalog.mjs:83-140` | exact |
| `references/INDEX.md` (new) | doc | transform | `gundam_ui/README.md` house format | role-match |
| `*/README.md` link repair (5 existing) | doc | transform | `shoes_ui/README.md:34-37` | exact |
| `teenage_engineering_ui/references/*` rename | asset | file-I/O | `moves.mjs:134-152` table rows | role-match |
| `scripts/lib/validate.test.mjs` (extend) | test | batch | `validate.test.mjs:40-65, 155-171` | exact |
| Any new `*.test.mjs` | test | file-I/O | `moves.test.mjs:1-39` | exact |

## Pattern Assignments

### 1. `mockups.json` — 16 new entries
Copy the field order **verbatim** from `mockups.json:4-21` (cyberpunk):
`id, folder, title, subtitle, density, tags, palette, prompt, prompt_reconstructed, pages, references, order, status` and optional `note` **last** (`:20-21`).
- `id === folder` (locked, 02-CONTEXT:42). `folder` must match `^[a-z0-9]+(_[a-z0-9]+)*_ui$` (`manifest.mjs:17`, checked `:82`).
- `density` ∈ `consumer|enterprise`, `status` ∈ `live|draft` (`manifest.mjs:16-17`); `palette` 1-6 `#RRGGBB` (`:20, 97-104`); exactly one `default:true` page (`:134-136`).
- `order`: append 9…24 in move-table order (02-CONTEXT:43); matches `moves.mjs:29-46` sequence.
- Multi-page shape: copy `first_order_ui` entries (`mockups.json:32-35`) — one object per page, `variant` differs, `default:false` on siblings.
- Diff-friendly: one entry per object, 2-space indent, inline `pages` array like `:14-16`, tags/palette on one line (`:10-11`). Keep trailing `note` only when a pending item exists. `mockups.json` is `text eol=lf` (`.gitattributes`).

### 2. `scripts/lib/validate.mjs` — promotion
- Checks are standalone `async function checkX(rootDir, [manifest,] findings)` that **push** via `finding(level, code, message, path?)` (`:28-30`) and **return a count/stat** consumed into `summary` (`:279-314`). Never `process.exit`, never log (header `:1-10`).
- Promotion = move a code out of `PENDING_CODES` (`:20-24`) and change the literal `'warn'` → `'error'` in its `finding(...)` call site:
  - `CHK-02-pending-reference` warn at `:109-113` → error (02-CONTEXT:39 implies after intake).
  - `CHK-03-pending-move` warn at `:138` → error (02-CONTEXT:39; DISCUSSION-LOG:20).
  - `CHK-05-backticked-path` already-warn at `:230` → error after repair (02-CONTEXT:39).
- A **new** check (e.g. orphan-register presence) slots as `checkX(...)` + call in `collectFindings` (`:304-309`) + a `summary` field (`:281-291`) + a new `CHK-0N-*` code. Do not renumber existing codes — Phase 1 SUMMARY (`01-03-SUMMARY.md:25-31`) documents them.
- `PENDING_CODES` has **no other consumer** except `catalog.mjs:63` (printing `( !)`); emptying it is safe.

### 3. CLI conventions (`scripts/catalog.mjs`) — for any new subcommand
- Shebang `#!/usr/bin/env node`; JS-doc header listing usage + exit codes (`catalog.mjs:1-12`, `reorganize.mjs:1-13`).
- `parseArgs({ allowPositionals:true, strict:true, options:{ json:{type:'boolean',default:false}, help:{type:'boolean',short:'h'} } })` in `try/catch`; catch → `console.error(...USAGE)` + `process.exitCode = 2` + `return` (`:86-100`).
- Commands dispatched by `positionals[0] ?? 'validate'` (`:103`); unknown → exit 2 (`:116-121`). Not-yet-built → exit 2 (`:110-114`, `generate`).
- `--json`: single `console.log(JSON.stringify({ ok, summary, findings }, null, 2))` (`:128-129`).
- Human output: **two-space indent**, aligned label columns with padded spaces (`:41-47`), `✓`/`✗`, `×N` counts, "use --json for the full list" (`:66-70`).
- Exit via `process.exitCode` (never `process.exit`) — `failed ? 1 : 0` (`:134`); top-level `main().catch` sets 1 (`:137-140`).
- `reorganize.mjs` adds `--apply`, `--include-tentative`, `--only <id>` repeatable (`multiple:true`) (`:46-52`) and a two-column `STATE_LABEL` (`:32-38`).

### 4. `references/INDEX.md` (new)
No md file exists yet → copy the **house README skeleton** (`gundam_ui/README.md:1-3, 7-11, 13-25, 27-29`):
`# Title` → one-line description → `---` → `## Section` → markdown tables with `:---` alignment (`:16-17`).
For an orphan register, model on the move-table row shape (`moves.mjs:58-152`): `| File | Theme | Status | Note |`. Columns must record: parked candidates, unknown provenance (`teenage .avif`), oversized clip `…25398` (02-CONTEXT:89-90), and tentative park decisions. Any **backticked** filename in prose is checked by CHK-05 (`validate.mjs:219-221`) — write paths that resolve from repo root, or use code-fence (triple-backtick) blocks / tables where the checker will still match `.html|.png|…` inside single backticks. Safest: put only **existing** paths in single backticks.

### 5. README link repair — satisfy CHK-05 exactly
CHK-05 extracts three syntaxes from each `*_ui/README.md` + root `README.md`, resolved relative to **that README's directory** (`validate.mjs:193-237`):
1. Markdown links `](target)` — no spaces in target (`:210`).
2. `src="…"` / `href="…"` (`:214`).
3. Backticked file `\`name.ext\`` with ext ∈ `html|png|jpe?g|webp|mp4|avif|md|pdf` (`:219-221`).
`EXTERNAL_RE` (`:144`) exempts `http:`, `//`, `#`, `mailto:`, `javascript:`, `data:`; anchors/queries stripped (`:184-190`). Backticked **bare** filenames are checked relative to the README dir; nested paths too (`t.includes('/')` branch `:226`). So a repair must use a relative path (`full-mockup.html`, `references/x.png`) that `stat()` finds from the README folder.
Known real dead link: `shoes_ui/README.md:36` → `` `vectra-tread-landing.html` `` (file never existed; real file is `index.html`).

### 6. Test conventions (`node:test`)
- Header: `import { test, after } from 'node:test'` + `import assert from 'node:assert/strict'` (`moves.test.mjs:1-2`; `validate.test.mjs:1-2`).
- Synthetic fixtures in `mkdtemp(join(tmpdir(), 'kracked-XX-'))`, pushed to a `temps[]` array (`moves.test.mjs:13-39`, `validate.test.mjs:17-65`).
- Cleanup in `after(async () => { for (const t of temps) await rm(t, { recursive: true, force: true }); })` (`moves.test.mjs:15-17`).
- Fixture builders: `fixture(files={...})` (git-init a temp repo) `moves.test.mjs:27-39`; `makeTree({folders,files,manifestFolders})` (writes mockups.json) `validate.test.mjs:40-61`; `manifest(folders)` helper `:19-38`.
- Names are present-tense assertions, TAP-friendly, no numbering: `'dry run writes nothing'`, `'healthy tree produces zero errors'` (`moves.test.mjs:41`, `validate.test.mjs:67`).
- CLI exit-code test: `execFileAsync(process.execPath, [catalogPath, 'validate', '--json'], { cwd: tmp })` + `assert.rejects(... err.code === 1 ...)` (`validate.test.mjs:155-171`).
- Real-data assertions are allowed (`manifest.test.mjs:56-59` asserts `length === 8`) — **must be updated to 24** when Phase 2 lands.

## Shared Patterns

| Concern | Source | Rule |
|---|---|---|
| Path normalisation | `manifest.mjs:26-39` `normalisePath` | All manifest/`references` paths POSIX; reject `..`/absolute. |
| Errors | `manifest.mjs:41-43` `fail(msg)`; `moves.mjs:295-303` | `throw new Error('prefix: detail')`, prefixed module name. |
| Hash verify | `moves.mjs:200-203, 287-300` | SHA-256 before/after every move; byte-equality = skip-done. |
| `git mv`/rename | `moves.mjs:282-305` | `execFile('git',['mv','--',from,to])` for tracked; `rename` fallback. |
| Protected paths | `moves.mjs:182-198` | Never touch `.git/`, `.planning/`; confine to repo root. |

## Naming Conventions (evidence)

| Kind | Rule | Evidence |
|---|---|---|
| Theme folder | lowercase `snake_case` ending `_ui`, no hyphens, regex `^[a-z0-9]+(_[a-z0-9]+)*_ui$` | `manifest.mjs:17`, root listing |
| Entry page | always `index.html` | `mockups.json` all `pages[0].path` |
| Variant page | lowercase kebab `<variant>.html` (`bridge-console.html`, `dark-mode.html`, `design-system-reference.html`, `full-mockup.html`) | 02-CONTEXT:13, 78-81; ROADMAP P2 |
| Reference image | lowercase kebab, meaning-bearing (`jordan-triangle-pf-a.png`, `moodboard.jpg`, `metro-tiles.webp`) | 02-CONTEXT:28-29; `moves.mjs:78-131` |
| Clip | drop `_compressed` on intake (`…-17316.mp4`) | `moves.mjs:67-75` |
| README | `README.md` per theme folder | `*/README.md` glob (5 exist) |

## Anti-Patterns

| Avoid | Why / evidence |
|---|---|
| Edit mockup HTML for aesthetics/refactor | PROJECT constraint; `02-CONTEXT:66`. Only relative-path fix may change a moved file. |
| `git hash-object` **without** `--no-filters` for integrity checks | On this machine 15 tracked files are CRLF in worktree (`core.autocrlf=true`); filtered hash of `harry_potter_moodboard_ui/index.html` = `f585ac…` ≠ index blob `bea32b…`; `--no-filters` returns `bea32b…` (matches `git ls-files -s`). Compare index blobs / `--no-filters` only, never `git status`/`git diff` (shows 817-line false diff). |
| Absolute `/`-rooted `href`/`src` | Pages subpath `/kracked_designs/`; STACK/PROJECT constraint. |
| `fetch('mockups.json')`/framework in catalogue | STACK: vanilla + baked `gallery.js`. |
| Hard-code list length 8 in tests | `manifest.test.mjs:58,121` — update to 24 or the test fails post-Phase-2. |
| Add `reference` to `widgets` before asset is moved | CHK-02-pending-reference is warn today, error after promotion; list refs only once on disk. |
| `git mv` into a non-existent dir | Engine `mkdir(dirname(dst),{recursive:true})` first (`moves.mjs:285`); hand moves must too. |
| New `_ui` folder name with hyphens/uppercase | CHK-01 error (`validate.mjs:73-77`). |

## Integration Points (downstream readers)

| Phase 2 output | Phase 3 reads | Phase 4 reads |
|---|---|---|
| `mockups.json` 24 entries | docs check / README gaps | generator cards, filters, `order` sort, `palette` swatches (`catalog.mjs:110`, ROADMAP P4) |
| `references/INDEX.md` | orphan register linked from folder READMEs (`02-CONTEXT:70`) | (none) |
| Normalised `index.html`+variants | README file lists | `pages[]` → viewer prev/next, hash `#/<folder>/<page>` |
| Promoted validator codes | docs validator hook (ROADMAP P3 SC1) | `--check` gate / exit code |

## Metadata
**Analog search scope:** `scripts/**`, root, `references/**`, `*/README.md`, `.planning/phases/01*`, `.planning/ROADMAP.md`, `.planning/phases/02*`. **Files scanned:** 18.
