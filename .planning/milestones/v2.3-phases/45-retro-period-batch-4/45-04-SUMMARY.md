---
phase: 45-retro-period-batch-4
plan: 04
subsystem: ui
tags: [art-deco, editorial-magazine, grain-effects, theme-promotion, contrast-proof, empty-shelf, accessibility]
requires:
  - phase: 45-retro-period-batch-4
    plan: 03
    provides: 37 live themes, 1 planned row, 43 artifacts, the contrast-proof pattern and the expected-red byte baseline
provides:
  - art_deco_ui live everywhere (grid card, variants page, theme-preview option, themes.json set)
  - the fully drained planned shelf (0 rows) - the empty state reachable in normal data on both surfaces
  - 44 generated artifacts (6 root + 38 variants)
  - the last MOCK-05 theme; the retro/period batch is complete
affects: [46]
tech-stack:
  added: []
  patterns:
    - one edition data table driving the hero issue switcher, feature article, card rail, plates and archive with a token-guarded 200ms crossfade
    - the empty shelf proven from normal data - no fixture, no hidden section, the 100% meter kept visible
    - contrast proof run in memory on the candidate token set before themes.json is written (no THEME-02 pre-stage)
key-files:
  created:
    - art_deco_ui/index.html
    - art_deco_ui/README.md
    - art_deco_ui/variants.html
  modified:
    - mockups.json
    - themes.json
    - planned-themes.json
    - index.html
    - catalogue.json
    - components.json
    - components.html
    - theme-preview.html
    - upcoming.html
    - scripts/lib/planned.test.mjs
    - scripts/lib/themes.data.test.mjs
    - scripts/lib/manifest.test.mjs
    - scripts/lib/byte-baseline.test.mjs
    - scripts/lib/components.test.mjs
    - scripts/lib/markdown-corpus.test.mjs
    - scripts/lib/promotion.test.mjs
    - scripts/lib/upcoming.test.mjs
key-decisions:
  - "The final planned row was drained so planned-themes.json is exactly {\"schemaVersion\":1,\"planned\":[]} (LF, no BOM, one newline) - the empty shelf is now normal data, never a fixture."
  - "Two pins beyond the plan's predicted list failed and were rewritten as the empty-shelf truth, never deleted: promotion.test.mjs 'draining one row...' now asserts the shipped shelf is empty, validates and merges to zero; upcoming.test.mjs now asserts 0 items, 0 cards and the permanent 'No themes are planned right now' heading."
  - "The gold-foil display gradient (#A8841C 5.49 / #C9A227 7.97 / #E8D48B 13.06 on the ground) is used only via background-clip:text on the masthead wordmark; body copy stays cream/muted on background or surface."
  - "The gallery's empty copy is reachable in normal data: issue III of the archive has no plates, so 'No plates in this issue.' + 'Choose another issue from the masthead.' renders honestly without a fixture."
  - "Task 1's sources were not committed separately: the plan's one-atomic-commit rule for the promotion overrides the default per-task commit."
patterns-established:
  - "A grain-only dark theme proves clean against both gates with zero exemptions: 8/8 matrix pairs, composited worst case 7.31 (label-on-accent under the vignette)."
  - "The post-drain empty shelf renders the permanent empty state while keeping the meter at 38/38 - honest emptiness, not a hidden section."
requirements-completed: [MOCK-05]

# Metrics
duration: ~35 min
completed: 2026-12-11
---

# Phase 45 Plan 04: art_deco_ui Promotion Summary

**Gatsby-era art-deco editorial magazine - foil masthead, tabbed section nav, keepsake bookmarks, pull quote, geometric plate carousel with dialog, society letter and masthead footer - promoted atomically with a proven grain-only token set, draining the LAST planned row so the empty shelf is finally reachable in normal data.**

## Performance

- **Duration:** ~35 min (single session)
- **Started:** 2026-12-11 (session)
- **Completed:** 2026-12-11
- **Tasks:** 2
- **Files modified:** 20 (3 created, 17 modified)

## Accomplishments

- `art_deco_ui/index.html`: a self-contained deco editorial with 9 `data-component` regions (DECO_HERO, SECTION_NAV, EDITORIAL_GRID, ARTICLE_CARD, PULL_QUOTE, ORNAMENT_SET, GALLERY_CAROUSEL, MASTHEAD_FOOTER, NEWSLETTER_FORM) and five page-memory behaviours: the signature gallery carousel (six CSS-composed plates, scroll-snap, prev/next, diamond dots with `aria-current`, roman counter, Arrow/Home/End on the track, a plate dialog that returns focus), the full tablist section nav, keepsake bookmark diamonds with a `role="status"` footer count and inline Undo, a 200ms issue switcher that swaps the edition/feature/cards/plates, and a validated newsletter that replaces the form with a polite success. Exactly four sizes and two weights, gold foil on display headings only, iframe-safe, zero relative assets.
- `art_deco_ui/README.md`: house-format with all six sections, the exact quoted prompt plus the reconstructed marker, the 10 documented tokens, the foil stops with their ratios, the translation table with an accuracy disclaimer and a 1:1 nine-row CMP list.
- Manifest entry at order 38 and the `themes.json` token set (UI-SPEC contract values verbatim, `grain {noise 0.06, vignette 0.18}` only).
- `planned-themes.json` drained from 1 row to 0 - the empty shelf, proven in normal data on both surfaces.
- Regenerated every artifact (44: 6 root + 38 variants) and updated eight pinned test files (including two premises beyond the predicted list, rewritten not deleted).

## Contrast Proof (engine math, zero exemptions)

`checkContrast('art_deco_ui', tokens)` -> `[]` and `checkCompositedContrast('art_deco_ui', tokens)` -> `[]`, run first in memory on the candidate set and re-run from `themes.json` after the write.

| Pair | Base | Worst-case overlay | Min |
| :--- | :--- | :--- | :--- |
| text-on-background | 15.86 | 15.86 (flat) | 4.5 |
| text-on-surface | 13.81 | 13.81 (flat) | 4.5 |
| muted-on-background | 8.10 | 8.10 (flat) | 4.5 |
| muted-on-surface | 7.05 | 7.05 (flat) | 4.5 |
| accent-on-background | 7.97 | 7.97 (flat) | 4.5 |
| label-on-accent (background on accent) | 7.97 | **7.31 (vignette) - the composited worst case** | 4.5 |
| border-on-background | 4.40 | 4.40 (flat) | 3 |
| focus-on-background (accentAlt on background) | 6.30 | 6.30 (flat) | 3 |

- `effects.safety.test.mjs`: **12/12 pass**; the recorded composited residual `first_order_ui` / `label-on-accent` **4.43** is unchanged.
- G1 band: every strength in `[0, 0.60]` and every non-zero >= 0.05 (noise 0.06, vignette 0.18). G2 signature: grain is the strictly greatest family (its only active one). G3: one active family. G5: the vector is pairwise-distinct from every shipped non-flat theme.
- No exemption was added and no threshold, cap or default was changed.

## Pin Table

Every failing pin from the first post-promotion suite run (11 failures: 9 pin assertions + the 2 expected byte-baseline reds), updated deliberately, never deleted:

| File:line | Old | New | Why |
| :--- | :--- | :--- | :--- |
| `scripts/lib/planned.test.mjs:412-421` | `REQUIRED_IDS` = 1 id (`art_deco_ui`); comment "1 remaining"; title "1 pinned concept"; `planned.length` 1; orders `i + 15`... (derived) | `REQUIRED_IDS` `[]`; comment "0 remaining"; title "0 pinned concepts"; 0; orders `[]` | the shelf is fully drained |
| `scripts/lib/planned.test.mjs:464-467` | shelf `items.length` 1; title "1-item" | 0; title "0-item" | no concept left on the shelf |
| `scripts/lib/themes.data.test.mjs:33` | themes 37 | 38 | new token set |
| `scripts/lib/manifest.test.mjs:58` | entries 37 (comment "37 live themes") | 38 (comment "38 live themes") | new live entry |
| `scripts/lib/markdown-corpus.test.mjs:47,51` | 39 markdown files | 40 | new theme README |
| `scripts/lib/byte-baseline.test.mjs:112,117` | "43 artifacts, 41 HTML pages"; `artifacts.length` 43 | "44 artifacts, 42 HTML pages"; 44 | one more variants page |
| `scripts/lib/components.test.mjs:452-461` | themes 37, components 392, readmeEntries 382, htmlHooks 169, matched 159 | 38, 401, 391, 178, 168 | art deco contributes 9/9/9; readmeOnly 223 and htmlOnly 10 unchanged, unmatchedHooks stays 10 |
| `scripts/lib/promotion.test.mjs:106-116` | drains one row from the shipped file and asserts the merge shrinks by one | asserts the shipped shelf is empty (0 rows), still validates and merges to 0 items | **not predicted**: the drained-row premise rewritten as the empty-shelf truth |
| `scripts/lib/upcoming.test.mjs:349-357` | `model.items.length > 0` and one anchor per item | `model.items.length === 0`, 0 detailed cards, the loop kept, plus the permanent empty heading | **not predicted**: the same premise rewrite on the detailed surface |

No other pin failed. Derived pins (effects.safety, theme-preview, render, artifacts, variants) were left untouched because they passed.

## Promotion Gate Snapshot

| Gate | Result |
| :--- | :--- |
| `validate --strict` | **PASS** - 38 entries, 42 pages, 38 folders, 38 themes checked, **0 planned checked**, 0 errors, 0 warnings (self-contained 42/0, house readmes 38, links 82, UTF-8 302) |
| `generate --check` | **PASS** - all 44 artifacts up to date (6 root + 38 variants) |
| Full suite | 682 tests: **678 pass**, 2 expected byte-baseline fails, 2 skips |
| Byte-baseline drift | exactly `catalogue.json`, `components.json`, `components.html` (hashed all 24 recorded files: 3 drifted, 21 identical); **no variants.html drifted** |
| Shelf | "0 planned"; progress meter `Themes live 38 / 38` (100%); count chip and legend absent; the strip leads with `art_deco_ui/` |
| Planned invariants | planned ∩ manifest = empty, planned ∩ on-disk = empty; the file is exactly `{"schemaVersion":1,"planned":[]}`, LF, no BOM, one trailing newline |

The two expected reds are `the 24 pre-existing artifacts are byte-identical to the recorded baseline` and `index.html differs only by the hero hunk`. The baseline was **not** re-recorded (Phase 46 owns the single re-record).

## Drained-Row Record

Deleted from `planned-themes.json` (and nothing else) - the LAST row:

- `id: art_deco_ui`, `order: 16`, `density: consumer`, tags `editorial/deco/luxury`, palette `#101010,#F2E8D5,#C9A227,#1F3D2B`, components `DECO_HERO, SECTION_NAV, EDITORIAL_GRID, ARTICLE_CARD, PULL_QUOTE, ORNAMENT_SET`.

The file is now exactly `{"schemaVersion":1,"planned":[]}`. All six pre-declared component names survive in the final inventory as `CMP-01..CMP-06`.

## Empty-Shelf Proof (observed snippets, normal data)

- **Meter:** `<span>Themes live</span><span>38 / 38</span>` with `role="progressbar" aria-valuemin="0" aria-valuemax="38" aria-valuenow="38"`.
- **Root `#upcoming` empty state:** `<h3 class="shelf-empty-heading">Every planned theme is live</h3><p>Nothing is waiting in the pipeline. <a href="#grid">Browse the catalogue grid</a></p>` - section and anchor present, no `<li class="shelf-card`.
- **`upcoming.html` empty state:** `<h2 class="shelf-empty-heading">No themes are planned right now</h2><p>Every concept in the pipeline has shipped. <a href="index.html">Browse the catalogue</a> or the <a href="components.html">component index</a>.</p>` - no shelf cards.
- **Recently-shipped strip:** the first link is `href="art_deco_ui/"` with its palette swatches, followed by the previous two live themes.
- Nothing was forced with a fixture and nothing was hidden.

## Variety Checklist Row

| Axis | `art_deco_ui` |
| :--- | :--- |
| Light/dark intent | **Dark** - emerald-black editorial |
| Font pair | Cormorant / Marcellus |
| Effect signature | **`grain` only** (noise 0.06, vignette 0.18) |
| Layout skeleton | Editorial magazine (hero + grid + carousel + footer) |
| Radius | 0 |
| Signature interaction | Geometric gallery carousel + plate dialog |

## Files Created/Modified

- `art_deco_ui/index.html` (created) - the magazine: token CSS system, 9 hooked regions, ornament symbols, plate compositions, edition/carousel/keepsake/tab/newsletter engines.
- `art_deco_ui/README.md` (created) - house-format documentation with the reconciled CMP list.
- `art_deco_ui/variants.html` (created by generate) - the per-theme variants listing.
- `mockups.json` - art deco entry at order 38.
- `themes.json` - the art-deco token set with effects.
- `planned-themes.json` - the last row removed.
- `index.html`, `catalogue.json`, `components.json`, `components.html`, `theme-preview.html`, `upcoming.html` - regenerated artifacts.
- Eight pinned test files - see the pin table.

## Decisions Made

- The empty-shelf truth replaces the drained-row premise in two tests rather than deleting them (recorded above).
- The contrast proof ran in memory before any `themes.json` write, honouring both "proof first" and the THEME-02 no-pre-stage prohibition.
- One promotion commit for Task 1 + Task 2, per the plan's atomicity rule.

## Deviations from Plan

### Auto-fixed Issues

None - the plan executed as written; the token set passed both gates unchanged, so nothing needed tuning.

### Process Deviations

- **Task 1 was not committed separately.** The plan prohibits committing before the promotion is complete ("task 2 makes the single atomic commit"), so both tasks landed in `e7853f9`.
- **Two unpredicted pin failures** (`promotion.test.mjs`, `upcoming.test.mjs`) were rewritten as the empty-shelf truth per the plan's prohibition, not deleted; both are listed in the pin table.
- The plan's verify snippets embed nested double quotes inside `node -e` strings, which Windows PowerShell mangles when passing to a native command; the equivalent checks were run from temporary `.mjs` files instead. All of them pass.
- `.planning/STATE.md` and `ROADMAP.md` were not updated: the orchestrator owns those writes in this dispatch.

---

**Total deviations:** 0 auto-fixed bugs, 4 process notes
**Impact on plan:** No scope creep.

## Issues Encountered

- PowerShell pipeline output from `node --test` needed explicit UTF-8 capture before the failing set could be read reliably on this host. The first post-promotion run named exactly 11 failures - 9 pins and 2 expected reds.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- The planned shelf is empty and the Review is live; every MOCK-05 theme has shipped.
- The byte baseline remains expected-red until Phase 46's single re-record.

## Self-Check: PASSED

- `art_deco_ui/index.html`, `art_deco_ui/README.md`, `art_deco_ui/variants.html` exist on disk.
- Commit `e7853f9` exists and contains all 20 planned files with no deletions.
- Working tree after the commit: only the orchestrator-owned `.planning/STATE.md` modification and the untracked `45-UI-SPEC.md` remain.
