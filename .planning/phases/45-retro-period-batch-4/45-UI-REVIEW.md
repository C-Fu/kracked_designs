# Phase 45 — UI Review

**Audited:** 2026-12-11
**Baseline:** `45-UI-SPEC.md` (design contract, status: draft) + the four theme READMEs
**Screenshots:** captured — 8 full-page + 8 viewport PNGs in `.planning/ui-reviews/45-audit/` (gitignored), taken in headless Chromium via Playwright against a temporary local static server (stopped after the audit)

Themes audited: `system7_ui`, `evangelion_ui`, `steampunk_ui`, `art_deco_ui`.

**Runtime evidence**

| Theme | 320px scrollWidth (innerWidth 320) | Console errors | Fonts + Tailwind CDN |
|-------|-----------------------------------|----------------|----------------------|
| system7_ui | 320 | 0 mockup errors (test-server favicon 404 only) | Silkscreen/Tahoma load; CDN loads |
| evangelion_ui | 309 | 0 mockup errors | Oswald/Share Tech Mono load; CDN loads |
| steampunk_ui | 305 | 0 mockup errors | Cinzel/IM Fell English load; CDN loads |
| art_deco_ui | 305 | 0 mockup errors | Cormorant/Marcellus load; CDN loads |

All four load Tailwind v3 Play CDN and their Google Fonts; `document.fonts.ready` resolves on every theme. No horizontal page overflow at 320px.

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 3/4 | `art_deco_ui` never ships its contract primary CTA "Turn the Page"; `system7_ui` destructive buttons deviate from the declared `[Cancel] [Empty]` wording. Every empty/error string in all four themes matches the contract exactly. |
| 2. Visuals | 3/4 | `system7_ui` opens **two** overlapping windows at 320px on load, while the UI-SPEC requires one window visible at a time; the other three themes hold a clear focal point and distinct skeleton. |
| 3. Color | 3/4 | All 40 token hexes match the UI-SPEC exactly and every pair passes its stated ratio, but accent/accentAlt leak outside the reserved-role lists in 3 themes, and the known WR-08 `grain` residual remains in `themes.json`. |
| 4. Typography | 3/4 | `system7_ui` and `steampunk_ui` are exactly four sizes / two weights; `evangelion_ui` mixes a 14px Oswald 600 role and `art_deco_ui` renders six sizes (two are spec-sanctioned responsive overrides) while its README claims exactly four. |
| 5. Spacing | 2/4 | `system7_ui` misses the declared ≥44px touch-target floor on several controls at 320px (menu titles 22px, Finder rows 29px, chrome buttons 43px, resize grip 14px, control-panel button 30px, radios 14px); `steampunk_ui` dials measure 116px vs the 120px minimum. |
| 6. Experience Design | 3/4 | 6 / 7 / 6 / 5 stateful behaviours ship with focus traps and restoration, empty states, reduced-motion handling and iframe safety; the two `system7_ui` issues above and a pointer-only resize grip keep it from 4. |

**Overall: 17/24**

No pillar scores 1 and no defect breaks task completion, so there are **no BLOCKERs**; the findings below are **WARNING**-level (spacing = 2 is the only scoring pillar below 3).

---

## Top 3 Priority Fixes

1. **`system7_ui` mobile touch targets fall below the declared 44px floor** (UI-SPEC Spacing Scale exception, line 72) — menu-title buttons measure 22×22, Finder rows 29px tall, close/zoom boxes 43×43 (13px + `inset:-15px`, one pixel short), the resize grip 14×14, the control-panel sound button 30px and its radio inputs 14px at 320px. Users on touch devices will mis-tap the densest controls. Fix: extend the transparent hit area to ≥44×44 (e.g. `inset:-16px` for the 13px chrome boxes; padding or `::before` overlays for menu titles/rows) and give the control-panel controls a 44px mobile row; keep the era-true visual sizes.
2. **`system7_ui` shows two windows at 320px on load** (`INITIAL` opens `finder` and `about`, `system7_ui/index.html:691-695`; the one-window clamp only runs inside `openWindow`, lines 741-745) — the UI-SPEC's ≤479px rule (line 301) says "one window visible at a time (others minimized to icons)". Fix: apply the narrow-screen clamp in `applyAll()`/on load (or collapse `INITIAL` to one open window when `narrowScreen()`), leaving the icons as the reopen path.
3. **`art_deco_ui` is missing its copywriting-contract primary CTA "Turn the Page"** (UI-SPEC Copywriting Contract, line 517) — the page's visible actions are Join, Read this issue, Prev/Next and Close. Users lose the declared primary action. Fix: either add the CTA to a reachable surface (e.g. the archive/issue switcher) or amend the UI-SPEC to name the shipped primary action (Join / Read this issue).

---

## Detailed Findings

### Pillar 1: Copywriting (3/4)

**Contract compliance, per theme:**

| Theme | Primary CTA | Empty state | Error state | Destructive |
|-------|-------------|-------------|-------------|-------------|
| system7_ui | "Open Selected" present, but only as a File-menu item | "The Trash is empty." exact (`index.html:1201, 1243`) | "The item could not be opened. (Type -37)" + "Try opening it from the File menu." exact (`index.html:1173`) | Deviates: "Permanently remove 3 items?" is exact, but buttons are **"Don't Empty" / "Empty Trash"** (`index.html:644-645`) instead of the contract's `[Cancel] [Empty]` (UI-SPEC:508) |
| evangelion_ui | "03 LAUNCH EVA-01" | "NO EVENTS LOGGED // ALL SYSTEMS NOMINAL" exact (`index.html:544`) | "SYNC BELOW THRESHOLD" + reconnect line exact (`index.html:568-571`) | "Staging resets to STANDBY. Abort? [HOLD] [ABORT]" exact (`index.html:667-670`) |
| steampunk_ui | "Release Steam" (`index.html:829`) | "The tape is blank. Key a message." exact (`index.html:842`) | "Pressure past the red line." + "Open the valve before releasing steam." exact (`index.html:825-826`) | "All levers drop to zero. Proceed? [Cancel] [Release]" exact (`index.html:912-918`) |
| art_deco_ui | **Missing "Turn the Page"** | "No plates in this issue." + "Choose another issue from the masthead." exact (`index.html:713-714`) | "That address does not look right." + "Try name@example.com." exact (`index.html:755`) | none required |

No generic labels were found (`Submit`/`OK`/`Click Here` matches are only event names, element types or state keys, never visible copy). Tone is era-true and free of exclamation marks. The two deviations above keep this at 3.

### Pillar 2: Visuals (3/4)

- Each theme has a distinct skeleton and clear focal point: system7 = menubar + z-stacked desktop; evangelion = hazard banner + three-rail console; steampunk = masthead plaque + asymmetric cabinet; art_deco = symmetrical hero + asymmetric editorial grid. Matches the UI-SPEC variety matrix.
- Visual hierarchy is carried by size/weight/family per theme (e.g. system7's 28px Silkscreen wordmark vs 14px Tahoma body; evangelion's 32px Oswald display vs 12px mono annotations).
- Icon-only controls are named: `aria-label="Close window"` / `"Zoom window"` (`system7_ui/index.html:502-504`), carousel dots have per-item labels (`art_deco_ui/index.html:1059`).
- **Finding:** at 320px `system7_ui` renders two overlapping windows on load (measured `windowCount: 2`), crowding the whole viewport and contradicting the declared one-window responsive rule. The 320 screenshot shows the About box stacked over the Finder window.
- Minor: `art_deco_ui` defines a `.w600` utility (`index.html:104`) that is never used (0 occurrences) — dead CSS, not a visual defect.

### Pillar 3: Color (3/4)

- Token audit: the 10 `--kd-*` values in each mockup match the UI-SPEC tables byte-for-byte (`system7` platinum/indigo/maroon, `evangelion` NERV orange/green, `steampunk` ledger/brass/patina, `art_deco` emerald/gold/jade), and match their `themes.json` entries.
- Hardcoded hexes are limited to inline SVG art and the documented non-token colours (alert red `#FF4B3E`, brass gradient stops, gold-foil stops, oxide red, dither grey). No undeclared text colour was found.
- **Finding:** accent/accentAlt are used outside the reserved lists in three themes:
  - `system7_ui`: accent fills the memory meter (`index.html:321`) — not in the system7 accent list (UI-SPEC:147).
  - `steampunk_ui`: accentAlt colours the alert title "Pressure past the red line." (`index.html:471`) — the list reserves accentAlt for focus/flow/second hand/"pressure nominal" (UI-SPEC:205).
  - `art_deco_ui`: accent colours the newsletter error text and accentAlt the success text (`index.html:511-512`) — neither is in the art_deco reserved lists (UI-SPEC:235).
  All three still pass contrast (art_deco gold 7.97:1 on background; patina 5.47:1; system7 indigo 5.14:1), so these are semantic drift, not accessibility failures.
- **Residual (known, WR-08):** `themes.json` still declares `"grain": {"noise": 0.05}` for `system7_ui` even though the UI-SPEC specifies `box {hard, sharp}` only and the mockup paints no grain layer. Fix was attempted and rolled back (`fd1ac52` reverts `a653af5`) because removing it collides with the G5 pairwise-distinct effect-vector test. This is carried forward as a Phase 34 effect-uniqueness contract issue, not a new finding.

### Pillar 4: Typography (3/4)

- `system7_ui`: 4 declarations (12/14/18/28), 2 weights (400/700) — exact.
- `steampunk_ui`: 4 declarations (13/16/22/34), 2 weights (400/600) — exact.
- `evangelion_ui`: 4 declared size tokens (12/14/20/32) and 2 weights (400/600), but `.magi-name` (`index.html:219-220`) renders **14px Oswald 600** — the 14px "data" role is declared as Share Tech Mono 400, and Oswald is the display family. It is a small role mix, not a readability problem.
- `art_deco_ui`: 6 rendered sizes (12/16/20/24/32/48) vs the README's "exactly four sizes" (README:38). 32px (wordmark at ≤639px) and 20px (pull quote at ≤639px) are explicitly required by the UI-SPEC responsive rules (line 487), so only the documentation claim is loose; the `.w600` utility is unused.
- All running text is ≥12px (12px only on uppercase labels); the evangelion terminal input is 16px on mobile (iOS zoom guard) with a measured 42px height.
- Fonts load with `preconnect` + `display=swap` in every theme.

### Pillar 5: Spacing (2/4)

- Three themes stay on the 4px scale for layout values (gaps 8/16/24, padding 16/24/32) and use non-scale values only for hairlines, bevels, dial geometry and component dimensions, which the UI-SPEC permits (line 72).
- `art_deco_ui` meets the 44px floor everywhere measured (tabs 44, buttons 44, bookmark 44, input 44, dots 44×44); `steampunk_ui` does too (CTA 44, range 44, plaque 44, valve wheel 52×73).
- `evangelion_ui` is at 44px for all buttons/blips; its terminal input measures 42px at 320.
- **Finding (drives the score):** `system7_ui` at 320px misses the declared ≥44px touch-target exception in multiple places:
  - menu-title buttons: **22×22** (`index.html:101, 433`),
  - Finder rows: **29px** tall (`index.html:268`),
  - close/zoom boxes: **43×43** hit area (13px visual + `::before { inset:-15px }`, `index.html:203-214, 450`) — 1px short,
  - resize grip: **14×14**, pointer-only (`index.html:219-230`),
  - control panel sound button **100×30** and radio inputs **14×14** (`index.html:328-330, 386-397`).
  The dialog/alert buttons do reach 44px (`index.html:454`), so the exception was implemented selectively rather than theme-wide.
- Minor: `steampunk_ui` gauge dials measure **116px** at 320px against the UI-SPEC's "min 120px dials" (line 424).

### Pillar 6: Experience Design (3/4)

- State coverage: loading states are not applicable to static mockups; every theme ships its required stateful behaviours and far more than the ≥3 floor:
  - system7 (6): window drag/raise/close/zoom/resize + keyboard move, menu dropdowns, icon selection, modal alert with focus trap, control panel, memory meter.
  - evangelion (7): emergency mode, MAGI re-vote, umbilical timer (cleared on pause + page hide), launch/abort confirmations, sync ratio, target map, terminal.
  - steampunk (6): lever→gauge/gear model, steam valve, telegraph decode, chronometer with pendulum brake, pipe valves, plaque spotlight.
  - art_deco (5): carousel + plate dialog, tabs, keepsake bookmarks with Undo, issue switcher, newsletter validation.
- Error/empty/disabled states are reachable and honest (Trash empty, Window menu empty, event-log empty, gallery "No plates", tape blank, no keepsakes).
- Focus management: system7 traps focus in both modals and restores it (`trapFocus`, `dialogReturnFocus`); steampunk's confirmation traps Tab and restores focus; art_deco uses native `<dialog>` and returns focus to the invoking plate.
- Reduced motion is handled in all four; no `window.parent/top/localStorage/history` access anywhere; zero console errors.
- **Findings:** the 320px two-window load and the pointer-only resize grip (no keyboard resize, though zoom is keyboard-accessible) in `system7_ui`. WR-01/02, CR-01, WR-03/04/05/06/07 were re-checked in the source and are fixed as reported in `45-REVIEW-FIX.md`.

---

## Registry Safety

`components.json` exists at the repo root, but the UI-SPEC declares **no** third-party registries and no shadcn blocks (`45-UI-SPEC.md:556-563`); it is the catalogue's own component-inventory artifact, not a shadcn config. **Registry audit: 0 third-party blocks checked, no flags.** No `shadcn view`/`diff` vetting required.

---

## Files Audited

- `.planning/phases/45-retro-period-batch-4/45-UI-SPEC.md`, `45-CONTEXT.md`, `45-VERIFICATION.md`, `45-REVIEW-FIX.md`
- `system7_ui/index.html`, `system7_ui/README.md`
- `evangelion_ui/index.html`, `evangelion_ui/README.md`
- `steampunk_ui/index.html`, `steampunk_ui/README.md`
- `art_deco_ui/index.html`, `art_deco_ui/README.md`
- `themes.json` (four entries), `components.json` (existence only)
- Screenshots: `.planning/ui-reviews/45-audit/{system7,evangelion,steampunk,art_deco}-{desktop,320}.png` and `-{desktop,320}-view.png` (gitignored)
