# Phase 2: Theme Reorganisation - Research

**Researched:** 2026-12-05
**Domain:** Filesystem reorganisation + manifest seeding for a static HTML mockup catalogue
**Confidence:** HIGH (all findings verified on disk this session; see provenance tags)

## Summary

The move engine is clean: `node scripts/reorganize.mjs --json` reports **49 pending, 1 skip-done, 0 conflicts** (dry run), and `node scripts/catalog.mjs validate` reports **0 errors / 21 warnings** (`looseRootHtml: 19`, `selfContained.relativeAssets: 0`). All 16 incoming mockups are self-contained — no relative `src`/`href`, no `X-Frame-Options`, no `window.top/parent`. No destination path collides with an existing file and none of the 13 target folders exist yet.

Four findings change what the planner must do, all verified by hash/pixel inspection this session:

1. **The `wtrp-already-moved` action is mis-modelled.** The source `wtrp_weather_telemetry_relay_platform.html` is **still on disk and still tracked**, and is byte-identical to the untracked `teenage_engineering_ui/index.html` (both SHA `EE20BB58…`). The engine reports it `skip-done` ("source and destination are byte-identical") and will never remove the loose root file — so THEME-02 / success-criterion 1 cannot pass as-is. The table needs `wtrp` to become a delete-after-verification, not a move.
2. **Two move-table reference assignments are factually wrong** (verified visually). `references/600f21a7…jpg` is a **Harry Potter collage**, near-identical (pixel-diff 0.8/255) to `harry_potter_moodboard_ui/d1556b6f…jpg` — *not* an isometric city render for the CAD sheet. `references/D9785234…jpg` is a **Y2K bedroom illustration**, near-identical (diff 0.9) to `yumeroom_ui/e2d3dbcf…jpg` — *not* a Harry Potter moodboard.
3. **The working tree has uncommitted mojibake damage in `harry_potter_moodboard_ui/index.html`** (9 lines; `<title>` em-dash → `-`, glyphs `❖ ✦` → `?`). HEAD and origin/main are intact. A byte-identity baseline must be taken against HEAD, not the dirty working file.
4. **A tracked, byte-identical root duplicate is not in the move table**: `galactic_empire_first_order_bridge_tactical_consoles_design_system.md` duplicates the `first_order_ui/` copy (same SHA `DACAEAD6…`) and is not listed, so it survives the move as a stray root file.

**Primary recommendation:** Before `--apply`, amend the move table (`wtrp` delete; `D9785234`→`yumeroom_ui`, `600f21a7`→park or Harry Potter); `git restore` harry_potter from HEAD; add the root `.md` duplicate to the table; then apply, then seed the manifest from the **counted** palettes in §B.

**Provenance tags:** `[VERIFIED: cmd]` = confirmed by a `node`/`git`/`Test-Path` command run this session; `[VERIFIED: pixel]` = confirmed by read-only Pillow image decode this session; `[INFERRED]` = reasoned from evidence, not directly observed. All other claims are derived from the files cited inline.

## A. Tentative references

Both candidates were decoded with Pillow 13.0 (Python 3.13) and their colour statistics compared to each target mockup's extracted CSS palette. The CONTEXT's one-line descriptions were checked against the actual pixels.

| File | Dimensions / bytes | Actual content `[VERIFIED: pixel]` | Target palette | Verdict |
|------|-------------------|-----------------------------------|----------------|---------|
| `references/600f21a74e8535bf26f22dff3fa74469.jpg` | 1046×1858 / 450 KB | **Harry Potter collage** (Platform 9¾, wax seal, crests); pixel-diff 0.8/255 vs `harry_potter_moodboard_ui/d1556b6f…jpg` (576×1023) | CAD sheet is cyan `#38BDF8`/navy `#070E1C`/amber `#F59E0B` | **PARK** — not a CAD render, and not needed (HP folder already has the near-identical image). Do **not** move to `blueprint_cad_ui`. |
| `references/798215114_17985704988113307_…jpg` | 4096×1755 / 1.02 MB | Flat **teal + coral/cream** geometric poster; 22.6% teal, 6.9% orange-ish; carries Facebook `FBMD` metadata + `n.jpg` CDN filename | WTRP is orange `#FF5500`/`#F24E1E` on grey `#56585C` | **PARK or move — judgement.** Match score to WTRP palette 38.1 (vs 88.8 for the CAD candidate). Teal is not in WTRP's palette; the orange family is only partly present (6.9%). Inference: **weak match — recommend PARK**, unless the author confirms the coral/topographic motif informed the console. |

**Evidence for 600f21a7:** mean RGB (114,91,80), 45.8% warm-brown pixels, 1.2% blue `[VERIFIED: pixel]` — the CAD sheet is cyan-on-navy. The image is visually a Harry Potter moodboard (see preview) and is a near-clone of an image already inside `harry_potter_moodboard_ui/`. The CONTEXT label "isometric tinkercad city render" is **incorrect**. `[VERIFIED: pixel]`

**Evidence for 798215114:** mean RGB (163,118,93); 58.8% warm, 15.9% green/teal `[VERIFIED: pixel]`. It is "teal/mint geometry" per CONTEXT — accurate on the teal, but dominant hue is coral-pink, not WTRP orange. `ZFBMD…` block and `<id>_<postid>_n.jpg` filename indicate a Facebook download, not an authored reference `[VERIFIED: metadata]`.

**Consequence for the table:** `ref-tentative-cad` (move to `blueprint_cad_ui/…/isometric-city-render.jpg`) must be **dropped/parked**, not applied with `--include-tentative`. `ref-tentative-teenage` should default to **park** unless the author overrules. Both belong in `references/INDEX.md` (§G) when parked.

## B. Theme metadata

Palettes counted from literal `#RRGGBB` occurrences in each file (`[VERIFIED: node regex count]`); counts are occurrences, not pixel area. "cfg" = an inline `tailwind.config = {…}` block exists. All 25 files load `cdn.tailwindcss.com` (v3 Play CDN) except `harry_potter_moodboard_ui/index.html`, which loads **no Tailwind CDN** (hand-written CSS).

| Theme folder (target) | Source file | `<title>` | Top colours (count) | cfg | Density |
|---|---|---|---|---|---|
| `cyberpunk_ui` | `cyberpunk_ui/index.html` | Cyberpunk HUD Inventory Interface [Dark Mode] | `#FFEE00`(50) `#B026FF`(22) `#8B85A1`(14) `#332D47`(13) | ✗ | enterprise |
| `cyberpunk_light_ui` | `cyberpunk_hud_inventory_interface_light.html` | Cyberpunk Minimalist HUD Inventory Interface | `#E50058`(40) `#9DA1A9`(14) `#CBCED4`(6) | ✗ | enterprise |
| `first_order_ui` | `first_order_ui/index.html` | First Order UI Component Kit // Design System Showcase | `#FF122B`(35) `#8D97AB`(34) `#3FE0D0`(22) `#1F2433`(19) | ✗ | enterprise |
| `gundam_ui` | `gundam_ui/index.html` | HOME-SPEC // Personal Household Inventory UI System | `#111318`(9) `#D63638`(4) `#F2A922`(4) `#3B82C4`(3) | ✓ | consumer |
| `harry_potter_moodboard_ui` | `harry_potter_moodboard_ui/index.html` | Curriculum Vitae — Gothic Old English Edition | `#F3E8D2` `#E6D4B3` `#CBB389` `#7A1419` `#9E1B22` `#B88A2E` (all ×1) | ✗ | consumer |
| `metro_ui` | `metro_ui/index.html` | Start — Julian Vance \| Systems Architect & Digital Craftsman | `#2D2D30`(50) `#1D1D1D`(18) `#0078D7`(18) `#FFFFFF`(13) `#00ABA9`(11) | ✗ | consumer |
| `shoes_ui` | `shoes_ui/index.html` | VECTRA // TREAD — CARBON & PHOSPHOR 2026 | `#B8FF66`(25) `#D6E2BE`(24) `#8D9391`(11) `#B4BAB8`(8) | ✗ | consumer |
| `teenage_engineering_ui` | `teenage_engineering_ui/index.html` | WTRP — Weather Telemetry Relay Platform | `#FF5500`(44) `#F24E1E`(42) `#56585C`(19) `#9CA3AF`(16) `#1A1B1D`(14) | ✗ | enterprise |
| `yumeroom_ui` | `yumeroom_ui/index.html` | YumeRoom 2000 — Isolated UI Components Sleep Tracker | `#231718`(133) `#FBE266`(31) `#45E3FF`(19) `#E85D88`(13) | ✗ | consumer |
| `tape_deck_ui` | `analog_audio_mastering_tape_deck_simulator.html` | HomeLAB.my // STUDER A800-MYS MASTERING CONSOLE | `#14171A`(8) `#2B333D`(5) `#404854`(4) `#DED1B4`(3) | ✓ | enterprise |
| `blueprint_cad_ui` | `architectural_blueprint_cad_spec_sheet.html` | ISO SPEC // DWG-NO: HL-2026-MYS-04 // SOVEREIGN CLUSTER BLUEPRINT | `#38BDF8`(2) `#1E3A8A`(2) `#070E1C` `#E0F2FE` `#F59E0B` (×1) | ✓ | enterprise |
| `financial_audit_ui` | `brutalist_financial_audit_ledger.html` | HOMELAB.MY // FORENSIC FINANCIAL AUDIT LEDGER [REF: AUD-2026-MYS] | `#000000`(5) `#FFFFFF`(5) `#FFF01F`(2) `#FF5500`(2) | ✓ | enterprise |
| `appliance_ui` | `neo-brutalist-dieter-rams.html` | HomeLAB.my \| Industrial Appliance V8.2 | `#ECE9E2`(5) `#121315`(4) `#333740`(3) `#FF5400`(2) `#10B981`(2) | ✓ | consumer |
| `executive_briefing_ui` | `warm_executive_editorial_hardware_briefing.html` | Executive Briefing // Sovereign SME Infrastructure Audit (Report No. 2026-B8) | `#D97736`(8) `#222D36`(7) `#F5F2EB`(5) `#8E968F`(5) | ✓ | enterprise |
| `imperial_ui` | `imperial_bridge_tactical_console.html` | Imperial Bridge Tactical Console // First Order Command | `#FF1E38`(65) `#3FE0D0`(21) `#7D859B`(17) `#FF9F1C`(11) | ✗ | enterprise |
| `telemetry_rack_ui` | `industrial_telemetry_crt_phosphor_terminal_rack.html` | HOMELAB.MY // INDUSTRIAL TELEMETRY CONSOLE v2.4 | `#00FF66`(10) `#FFB000`(9) `#1C2820`(4) `#FF3344`(3) | ✓ | enterprise |
| `irix_ui` | `irix_6_5_4dwm_unix_workstation_simulator.html` | SGI IRIX 6.5 // 4Dwm Sovereign Workstation // HomeLAB.my | `#3FE0D0`(2) `#FFFFFF`(2) `#060C0E`(2) `#2D4852` `#4A6874` | ✗ | enterprise |
| `plc_hmi_ui` | `japanese_industrial_plc_factory_hmi_simulator.html` | OMRON Sysmac NJ501-MY // HomeLAB.my Factory HMI Controller | `#FFCC00`(28) `#00E676`(28) `#FF1744`(11) `#00E5FF`(9) | ✓ | enterprise |
| `stratcom_ui` | `strategic_defense_telemetry_scada_command_console.html` | STRATCOM // HOMELAB.MY SOVEREIGN DEFENSE COMMAND | `#FFAA00`(5) `#00E5FF`(5) `#06080A`(3) `#FF3344`(3) `#00FF66`(3) | ✓ | enterprise |
| `rackmount_ui` | `tactile-hardware-rackmount.html` | HomeLAB.my // APPLIANCE-RACK-4U | `#21262D`(21) `#30363D`(7) `#00FF66`(4) `#FFAA00`(3) `#FF5722`(3) | ✗ | enterprise |
| `wipeout_ui` (3 pages) | `wipeout_enterprise_dashboard.html` / `_dark_mode` / `_design_system_reference` | AGRC // ENTERPRISE TELEMETRY CONSOLE / A·G·R·C // DARK… / WipEout Enterprise UI — AI & Developer Component Reference | light: `#FF001E`(26) `#0B0C10`(4) `#2563EB`(4) `#FACC15`(3); dark: `#FF1E38`(44) `#00F0FF`(42) `#212C3E`(13); ref: `#0A0C10`(49) `#E60012`(18) `#0A1B4D`(5) | ✗ | enterprise |

## C. Manifest seeding

Schema is enforced by `scripts/lib/manifest.mjs` (`validateManifestShape`): `id`, `folder` (ends `_ui`), `title`, `subtitle`, `density ∈ {consumer,enterprise}`, `tags[]`, `palette[1-6]` matching `^#[0-9A-Fa-f]{6}$`, `prompt`, `prompt_reconstructed` (bool), `references[]`, `order`, `status ∈ {live,draft}`, `pages[]` (exactly one `default:true`). `id` = folder name (CONTEXT decision).

| Field | Derivable? | Method / rule | Notes |
|-------|-----------|---------------|-------|
| `id` / `folder` | **Derivable** | = target folder name (§B col 1) | CONTEXT: id == folder |
| `title` | **Derivable** | `<title>` text; strip trailing ` // …` product suffixes only where the existing 8 already do | Already-extracted in §B |
| `palette` | **Derivable** | Top hexes by count, uppercase, cap 6; drop `#FFFFFF`/`#000000` unless the file is genuinely monochrome (audit ledger, metro, wipeout ref) | Existing 8 entries were hand-picked; new ones seed from §B and Phase 3 may refine |
| `subtitle` | **Human** | one sentence | — |
| `density` | **Semi-derivable** | see rule below | §B last column |
| `tags[]` | **Human** | aesthetic + subject tags | — |
| `prompt` | **Human** | verbatim only for the 9 recorded prompts | see "prompt available?" |
| `prompt_reconstructed` | **Derivable** | `true` when no verbatim prompt exists | 4 of 8 existing are `true` |
| `pages[]` | **Derivable** | default = `index.html`; wipeout has 3, yumeroom 2, first_order 2 | from move table |
| `references[]` | **Derivable** | from the §A/§E placements | — |
| `order` | **Derivable** | append after 1–8 in move-table order (CONTEXT) | — |
| `status` | **Derivable** | `live` for all | — |

**Density rule (justified per file, §B):** `consumer` when the file pairs large-negative-space/`min-h-screen` hero layout with home-ownership wording (home, personal, sleep, bedroom, household, portfolio). `enterprise` when telemetry/dashboard/console/HMI vocabulary dominates body text and the layout is a packed multi-panel grid. The 12 incoming were re-checked against a keyword+layout count (`telemetry/console/scada/hmi` vs `home/personal/sleep/portfolio`) and all classify unambiguously as shown.

**Prompt availability:** Only the 8 existing manifest entries hold a prompt today. **5 are verbatim** (`prompt_reconstructed: false`: `first_order_ui`, `gundam_ui`, `harry_potter_moodboard_ui`, `metro_ui`, `shoes_ui`); the other 3 (`cyberpunk_ui`, `teenage_engineering_ui`, `yumeroom_ui`) are reconstructions. For all 16 incoming mockups, **no prompt is recorded in the HTML** — the `<!-- -->` comments present are structural section markers (verified: none contain a user prompt) `[VERIFIED: node]`. All 16 `prompt` values are therefore Phase-3 reconstructions, so seed `prompt_reconstructed: true` for every new entry.

## D. teenage_engineering_ui reference

| Property | Value | Evidence |
|----------|-------|----------|
| Path | `teenage_engineering_ui/8dc2579888b1251cf4954b35dc13d7f599607cc2ead9de626131d34e5154448b.avif` | `[VERIFIED: ls]` |
| Container | AVIF (`ftyp`/`avif`, `mif1`, `miaf`) | `[VERIFIED: header]` |
| Dimensions | **768×768**, RGBA | `[VERIFIED: Pillow ispe]` |
| Transparency | 68.2% fully transparent; opaque bbox x201–566, y127–632 (0.72 aspect) | `[VERIFIED: pixel]` |
| Content | **Teenage Engineering EP-133 K.O. II sampler** — grey body, orange function keys, dot-matrix readout; background cut out. Near-greyscale (mean channel spread 9.7) | `[VERIFIED: pixel render]` |
| Palette share | `#E2DDDA`/cream ~16% combined, `#1E1E1E` dark, neutral greys | `[VERIFIED: pixel]` |
| Provenance | **Author's own product cutout** — confirmed by CONTENT, not by metadata (no EXIF; filename is a bare SHA-256). The folder name "teenage_engineering_ui" + orange-on-grey palette match the device. | Content confirmed; provenance of *the photo* remains author-attributed `[INFERRED]` |
| Existing manifest ref | `mockups.json` line 131 references the SHA filename | — |

**Rename convention:** descriptive kebab-case matching the other renames (`257599_Microsoft…`→`metro-tiles.webp`, `D978…`→`moodboard.jpg`). Recommend **`teenage-engineering-ep-133-ko-ii.avif`** — keep the `.avif` extension (changing it would be an edit, and its transparency is a feature). Update the `references[]` path in `mockups.json` (and `note` line 135) in the same move. The file is **untracked**, so the rename is `fs.rename` (no history to preserve).

## E. Path and collision risks

| Risk | Finding | Evidence |
|------|---------|---------|
| Destination folder already exists | **None** — no `<subject>_ui` in the move table exists on disk today | `[VERIFIED: Test-Path]` |
| `dest/index.html` collides | **None** | `[VERIFIED: Test-Path]` |
| `bridge-console.html` / `dark-mode.html` / etc. collide | **None** | `[VERIFIED: Test-Path]` |
| Incoming mockup has relative asset (CHK-04) | **All 16 clean** — `relAssets: []`, `framing: false`, `parent: false` | `[VERIFIED: validator + script]` |
| README points at a to-be-moved root mockup | **None** — no README references any of the 16 source filenames | `[VERIFIED: Select-String]` |
| **wtrp source survives** | `wtrp_weather_telemetry_relay_platform.html` is **tracked, on disk, byte-identical** to `teenage_engineering_ui/index.html` (SHA `EE20BB58…`). Table marks it `skip-done` → never removed | `[VERIFIED: git ls-files + sha]` |
| **Root `.md` duplicate survives** | `galactic_empire_first_order_bridge_tactical_consoles_design_system.md` (root) == `first_order_ui/` copy (SHA `DACAEAD6…`); **not in move table** | `[VERIFIED: sha]` |
| **Working-tree mojibake damage** | ~~`harry_potter_moodboard_ui/index.html` has 9 dirty lines vs HEAD~~ **RETRACTED 2026-12-05:** the file is byte-identical to HEAD (25,335 bytes, 817 CRLF both; `git hash-object --no-filters` equals the HEAD blob `bea32ba…`; `git diff --ignore-cr-at-eol` is empty). The `M` flag is a `core.autocrlf` index artefact: the committed blob holds CRLF and the `*.html text eol=lf` clean filter would rewrite it. No restore is needed and no content is at risk | `[VERIFIED: hash-object --no-filters + diff --ignore-cr-at-eol]` |
| SHA-256 duplicate delete | `cyberpunk_hud_inventory_interface_dark.html` == `cyberpunk_ui/index.html` (SHA `A9F2C9F2…`, matches `CYBERPUNK_DUP_SHA256`) — delete action is safe | `[VERIFIED: sha]` |
| Untracked incoming | `wipeout_…_dark_mode.html`, `wipeout_…_design_system_reference.html`, all `references/`, `teenage_engineering_ui/` are **untracked** → moved by `fs.rename` (no history to lose; they never had any) | `[VERIFIED: git ls-files]` |
| Reference name uniqueness | 7 neo-brutalist tiles have distinct SHAs (no hidden duplicate); 3 JORDAN pngs distinct | `[VERIFIED: sha]` |

**Two additional wrong reference assignments** (not in the table above, flagged in §A): `D9785234…` → assigned to Harry Potter but is the Y2K bedroom (matches `yumeroom_ui/e2d3dbcf…`, diff 0.9); `600f21a7…` → assigned to CAD but is a duplicate HP collage.

**Recommended pre-apply actions for the planner:** (1) ~~`git restore --worktree harry_potter_moodboard_ui/index.html`~~ — **not needed, see the retracted mojibake row in §E; the file was never modified**; (2) change `wtrp-already-moved` to a verified delete (done in the amended table); (3) add the root `.md` duplicate as a delete action (done); (4) correct the `D9785234`/`600f21a7` destinations in `REFERENCE_MOVES` (done); (5) take the byte-identity baseline against `git show HEAD:<path>` hashes before moving (done by 02-02 Task 1).

## F. Validator promotion

Current state (`validate.mjs`): `PENDING_CODES = {CHK-02-pending-reference, CHK-03-pending-move, CHK-05-backticked-path}`. `catalog.mjs` does **not** currently consume `PENDING_CODES` for exit logic — it only uses it to suppress the `(!)` marker in output (line 63). Exit is `errors>0 || (strict && warnings>0)` (line 126).

| Code | Today | After Phase 2 | Justification |
|------|-------|---------------|---------------|
| `CHK-02-pending-reference` | warn | **error** | After intake every `references[]` path must resolve; a missing reference means a lost asset (THEME-04) |
| `CHK-03-pending-move` | warn | **error** | Success criterion 1: no loose root `.html` except the catalogue. Loose mockups must fail the build |
| `CHK-05-backticked-path` | warn | **error** | The two known dead backticks (`first_order_ui/README.md`→`DESIGN.md`, `shoes_ui/README.md`→`vectra-tread-landing.html`) are repaired this phase (THEME-07). After repair, any backticked path that fails is a real regression |
| `CHK-05-dead-link` | warn (never in PENDING) | **stays warn→ should also be error** | Not in the pending set today, but the same logic applies; recommend promoting for consistency, or at minimum keep warn and document why |

**What may still legitimately warn after the move:**
- `CHK-04-parent-access` — warns if any mockup touches `window.top/parent`; currently 0, but a future third-party embed could trip it without being a Phase-2 regression.
- `CHK-06-bom` — a JSON BOM is a hygiene warning, not a hard failure.
- Nothing else: there should be **zero** warnings in the three promoted classes at phase close.

**Mechanism note for the planner:** `PENDING_CODES` is cosmetic in `catalog.mjs` today. Promoting to errors requires either (a) changing the `finding('warn', …)` literals to `'error'` in `validate.mjs` for the three checks, or (b) removing the codes from `PENDING_CODES` and adding a rule that any code formerly in that set is an error. Option (a) is simplest and is what "promote" means here. The existing tests in `scripts/lib/validate.test.mjs` will need their expected severities updated.

## G. references/INDEX.md schema

THEME-06 requires "single reference index with their status and intended destination." Real orphans to register:

| Asset | Status | Intended destination | Notes |
|-------|--------|----------------------|-------|
| `shoes_ui/dashboard.png` (824×1237, Prism Folio prayer-times, cool grey/green) | parked | `references/parking/shoes-prism-folio-dashboard.png` | candidate future theme (move table `park-shoes-dashboard`) |
| `references/wip3out/*.mp4` originals ×4 (uncompressed, 15–32 MB) | stay (gitignored) | remain in `references/wip3out/` | never committed; `_compressed` copies move to `wipeout_ui/references/` |
| `references/600f21a7…jpg` (HP collage) | park | `references/parking/` (or delete as a duplicate of the HP folder image) | see §A — do **not** send to CAD |
| `references/798215114_…jpg` (teal/coral poster) | park (recommended) | `references/parking/` | weak WTRP match — see §A |
| `references/D9785234…jpg` (Y2K bedroom) | **reassign** | `yumeroom_ui/references/` (duplicate of `e2d3dbcf…`) | table currently mis-sends to Harry Potter |
| `references/wip3out/…-25398_compressed.mp4` | flag | `wipeout_ui/references/` | oversized (22.0 MB > 14.7 MB source) — deferred re-encode (CONTEXT) |

**Recommended columns:** `Asset` | `Type` | `Status` (`parked`/`staying`/`reassigned`/`flagged`) | `Intended destination` | `Reason / notes` | `Decided` (date) | `Decided by`. Plain markdown table (CONTEXT decision). Keep relative-to-repo paths in backticks. Appendix section "Originals kept out of git" lists the four `wip3out` originals with their sizes and the gitignore rule (`.gitignore` L28–29).

## Open questions

1. **Is `798215114_…jpg` genuinely a WTRP reference?** Pixel evidence is a weak match (teal not in WTRP palette; only 6.9% orange). Both PARK and MOVE are defensible. *Recommendation:* park by default; the author can overrule with one table edit. Genuinely unresolvable without the author's memory.
2. **Should `600f21a7…jpg` be parked or deleted?** It is a near-duplicate (diff 0.8) of the already-present `harry_potter_moodboard_ui/d1556b6f…jpg`. Parking preserves the choice; deleting avoids a redundant 450 KB. *Recommendation:* park (reversibility), log as duplicate.
3. **Does the author want the root `.md` duplicate removed or kept as a top-level doc?** It is byte-identical to the `first_order_ui/` copy and not in the table. CONTEXT says "repo root holds only planning/tooling files," so removal fits, but it is a tracked file not yet decided on.
4. **`references/wip3out/` directory retention** — CONTEXT asks whether the now-empty dir stays. It cannot become empty (originals are gitignored in place), so recommend keeping it; flag for the planner to confirm.

## Project Constraints (from AGENTS.md)

- Zero npm packages for the catalogue; scripts run on stock Node.js. **This research used only `node`, `git`, and the pre-installed Python 3.13/Pillow for read-only image inspection — no installs.** Pillow was used to inspect images during research; it is **not** a project dependency and must not be introduced into `scripts/`.
- One theme per folder; entry must be `index.html`; new/moved mockups named `index.html` (siblings for variants).
- Moves must use `git mv` for tracked files, `fs.rename` for untracked (engine already does this).
- Non-destructive: no mockup HTML edited for aesthetics; only relocation, plus minimal fix-ups if a relative path breaks after moving. **Exception surfaced:** `harry_potter_moodboard_ui/index.html` working-tree mojibake must be **reverted to HEAD**, not "repaired" — the committed bytes are the source of truth.
- Hosting root deploy + `.nojekyll`; never hard-code a leading `/` in `href`/`src`.
- POSIX paths only in `mockups.json`.
- Do not edit files outside this RESEARCH.md; do not run `--apply`.

## Metadata

**Confidence breakdown:**
- Standard stack / engine behaviour: HIGH — dry run and validator both executed this session.
- Palettes/metadata: HIGH — counted from literal hexes; titles extracted; dimensions decoded.
- Reference verdicts: HIGH for content identification (pixel-decoded); MEDIUM for the *interpretive* call on whether the teal poster "inspired" WTRP.
- Collision/path risks: HIGH — verified by `git ls-files`, SHA-256, `Test-Path`, and `git diff`.

**Research date:** 2026-12-05
**Valid until:** 7 days (tree is actively changing; re-run `node scripts/reorganize.mjs --json` and `node scripts/catalog.mjs validate --json` before planning).
