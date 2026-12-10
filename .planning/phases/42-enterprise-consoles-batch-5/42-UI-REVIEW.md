# Phase 42 — UI Review

**Audited:** 2026-12-10
**Baseline:** `42-UI-SPEC.md` (design contract), cross-checked against `42-CONTEXT.md`, `42-VERIFICATION.md` and `42-REVIEW-FIX.md`
**Screenshots:** Captured — 10 PNGs (desktop 1440×900 + mobile 375×812, full-page) in the gitignored `.planning/ui-reviews/42-audit/` via Playwright against a temporary local static server (port 8899, stopped after capture). The five desktop captures were inspected; mobile captures were kept for responsive verification against the 320px rules.

> Scope: `air_traffic_ui`, `icu_monitor_ui`, `mission_control_ui`, `nuclear_control_ui`, `trading_terminal_ui` (`index.html` + `README.md` each). Advisory and non-blocking; no source files were modified.

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | All five empty states and destructive-confirmation strings match the contract verbatim; only hyphen-vs-em-dash nits in two error strings |
| 2. Visuals | 3/4 | Distinct instrument identity and clear hero per theme; ATC target data blocks can overlap while the conflict pair converges |
| 3. Color | 3/4 | Every theme ships the 10-token set and the contrast matrix passes with zero exemptions; accent is used decoratively on panel chrome in Mission/Trading/ATC and several tint shades are undocumented |
| 4. Typography | 3/4 | 10px floor, tabular numerals and 2 weights per family hold everywhere; Trading collapses the declared 4-size scale to 3 |
| 5. Spacing | 3/4 | Rhythm is internally consistent, but 10px (ATC/ICU) and 6px (Trading) gutters violate the declared 4-point scale |
| 6. Experience Design | 3/4 | Rich state coverage, two-step destructives and reduced-motion branches in all five; the Trading help dialog is `aria-modal` without a focus trap |

**Overall: 19/24**

No BLOCKERs: no pillar scored 1, and no audited defect breaks task completion. Scores of 3 are WARNINGs per the rubric.

---

## Top 3 Priority Fixes

1. **Trading typography scale collapses to three sizes** (`trading_terminal_ui/index.html:105-131`, `:263-283`; README `:38`) — the UI-SPEC declares 10/11/12/16 with 11px table data and 12px panel titles, but the page ships 10/12/16: table data is 12px and every panel tag/hint is 10px. In a 10-panel mosaic this flattens the hierarchy between chrome and data. Fix: introduce the declared 11px data role (or 12px panel titles), or amend UI-SPEC + README together to the 3-size scale so the contract matches what ships.

2. **Trading help overlay is a modal without focus containment** (`trading_terminal_ui/index.html:832-849`, `:1535-1545`) — `role="dialog" aria-modal="true"` promises the rest of the page is inert, but Tab from `CLOSE` walks into the terminal deck behind the overlay. Fix: trap Tab/Shift-Tab inside `.help-card` (and restore focus on close, which is already done correctly) or apply `inert` to the shell while the dialog is open.

3. **Accent used as decorative chrome, breaking the reserved-accent rule** (`mission_control_ui/index.html:620,653,704,742,801,853,873,898,913`; `trading_terminal_ui/index.html:647,670,693,702,723,764,792`; `air_traffic_ui/index.html:726` and the stencilled tags) — the 60/30/10 contract reserves `accent` for live values, selected state, primary CTA and sweep/beat indicators. Mission paints every panel `h2` in signal blue and Trading every panel tag in amber, so the accent no longer marks "what is live". Fix: use `text` for panel titles and `textMuted` for tags, keeping accent for the clock, selected rows, CTAs and live indicators.

---

## Detailed Findings

### Pillar 1: Copywriting (4/4)

No generic labels, no lorem, no placeholder copy in any of the five files. The domain voice is specific everywhere (`CLEARANCE NOT UNDERSTOOD`, `PRESS LOW`, `POLL INCOMPLETE`, `ARM WINDOW EXPIRED`, `SYMBOL NOT FOUND`).

- **Empty states match the contract exactly**: ATC `NO TRAFFIC IN SECTOR` + body (`air_traffic_ui/index.html:799-801`); ICU `NO ACTIVE ALARMS` + body (`icu_monitor_ui/index.html:920-921`); Mission `NO EVENT LOG ENTRIES` + body (`mission_control_ui/index.html:902-904`); Nuclear `NO ACTIVE ANNUNCIATORS` + body (`nuclear_control_ui/index.html:949-951`); Trading `NO POSITIONS` + body (`trading_terminal_ui/index.html:767-770`).
- **Primary CTAs match**: `RESOLVE CONFLICT` (`air_traffic_ui:834`), `SILENCE ALARM` (`icu_monitor_ui:926`), `RESUME COUNT` (toggles from `HOLD COUNT`, `mission_control_ui:622`, `:1034`, `:1041`), `CONFIRM SCRAM` after `ARM SCRAM` (`nuclear_control_ui:881`, `:1516`), `SUBMIT ORDER` (`trading_terminal_ui:756`).
- **Destructive confirmations match**: ATC drop (`air_traffic_ui:817`), ICU pump stop (`icu_monitor_ui:903`), Mission hold (`mission_control_ui:644`), Nuclear SCRAM note (`nuclear_control_ui:885`), Trading cancel-all (`trading_terminal_ui:1527`).
- **Advisory (not scored)**: two error strings use a hyphen where the contract wrote an em dash, and ICU's stop line drops the final period: `ROD MOVE BLOCKED - insert before withdrawing bank C (interlock)` (`nuclear_control_ui:1328`), `ORDER REJECTED - quantity must be a positive whole number...` (`trading_terminal_ui:1362`), `STOP INFUSION: confirm to halt pump 2 (volume remaining is discarded)` (`icu_monitor_ui:903`).

### Pillar 2: Visuals (3/4)

Each theme reads as a different instrument, not a recolour, and each has a clear focal point: ATC scope hero (`air_traffic_ui:724-803`), ICU ECG well the tallest (`icu_monitor_ui:311-315`, `:692-701`), Mission 48px Teko clock band (`mission_control_ui:108-119`, `:617-648`), Nuclear core mimic board (`nuclear_control_ui:169-232`), Trading 12-column mosaic with the chart as hero (`trading_terminal_ui:223-253`). The five screenshots confirm five genuinely different skeletons.

- **WARNING**: ATC target data blocks are absolutely positioned, `white-space: nowrap`, and only flip horizontally (`air_traffic_ui:373-399`, media rule `:421-425`). The conflict pair drifts toward a shared midpoint by design (`offsetFor`, `:1013-1027`), so AA123 (34%, 28%) and UA84 (52%, 42%) can sit with overlapping blocks at the moment the conflict latches. There is no vertical clamp and no collision avoidance. Fix: hide the second block while latched, or nudge blocks vertically by index.
- Icon-only controls carry accessible names: the ICU ± stepper buttons have `aria-label` (`icu_monitor_ui:896-898`). Nuclear lamp tiles and Mission poll keys are text-bearing buttons, not icon-only.
- Hierarchy is carried by size, weight and colour (16px titles vs 10px micro vs 12px data in all five; 28–48px displays in four).
- Dense but legible: the smallest rendered text is 10px in every theme and the micro-label tracking is consistent.

### Pillar 3: Color (3/4)

Token sets are complete and real: ATC `:root` (`air_traffic_ui:38-54`), ICU (`icu_monitor_ui:40-56`), Mission (`mission_control_ui:39-59`), Nuclear (`nuclear_control_ui:33-48`), Trading (`trading_terminal_ui:36-51`). Each ships 7 colours + radius + 2 font stacks exactly as the contract requires, and `42-VERIFICATION.md` truth 7 recomputes all 40 contrast pairs with the shipped engine: zero exemptions, plus `checkCompositedContrast` returning `[]` for each theme.

- **WARNING**: accent is used as decoration, not as the reserved 10%: Mission paints all nine panel headings with `.signal` (`mission_control_ui:620,653,704,742,801,853,873,898,913`); Trading paints every one of its ten `.tag`s amber (`trading_terminal_ui:105-113`, used at `:647,670,693,702,723,764,792`); ATC repeats accent stencilled tags across the rack (`air_traffic_ui:726,808,827,840,855,873`).
- **WARNING**: in-page tint shades go beyond the documented non-token colour lists, e.g. ATC table-head `#081510` (`air_traffic_ui:617`) and strip border `#9a967f` (`:468`); ICU well `#04070A` (`icu_monitor_ui:307`), table head `#0A0F13` (`:460`), selected row `#161E18` (`:486`); Mission well `#070A0F` (`mission_control_ui:58`), paper border `#B9AE92` (`:271`); Trading table head `#0a0d0a` (`trading_terminal_ui:269`) and hover `#ffc233` (`:452`). These are support shades, not new semantics, but the READMEs document only paper/ink/alert (or equivalent) while the pages use 5–8 more.
- Good discipline: Nuclear keeps amber `accentAlt` for caution/armed only and never small text (`nuclear_control_ui` README `:29`); ICU reserves alarm red for labelled alarm fills; Trading pairs every up/down colour with `▲/▼` and a signed value (`trading_terminal_ui:989-1003`).

### Pillar 4: Typography (3/4)

Declared CSS sizes per file: ATC 10/12/16/28; ICU 10/12/16/28/40 (the 28 is the declared responsive display, not a fifth role); Mission 10/12/16/28/48 (48→28 below 640px); Nuclear 10/12/16/28; Trading 10/12/16. Minimum is 10px everywhere; weights stay at two per family in all five (ATC Inter 400/600 + Share Tech Mono 400; ICU Inter 400/600 + JetBrains Mono 400/700; Mission Space Grotesk 400/600 + Chivo Mono 400/600 + Teko 400; Nuclear Archivo Narrow 400/600 + JetBrains Mono 400/700; Trading Chivo Mono 400/600 + JetBrains Mono 400/700). Tabular numerals are applied to every changing number (`.num` in four; body-wide in Trading `:62`).

- **WARNING**: Trading does not use the declared 4-size scale. UI-SPEC `:450-454` declares 10px micro-label, **11px table data**, **12px panel title**, 16px symbol/account; the page uses 12px table data (`trading_terminal_ui:263-283`) and 10px for panel tags/hints (`:105-131`), and its own README (`:38`) documents "exactly three sizes". The implementation and README agree with each other but not with the UI-SPEC.
- Advisory: Mission requests Teko 400 **and 700** from Google Fonts (`mission_control_ui:12`) but the clock only uses 400 (`:108-119`). Drop the unused weight or use it.
- Line-height discipline holds: 1.1–1.2 for clocks/numerics, 1.3–1.4 for tables/data, 1.5 for prose.

### Pillar 5: Spacing (3/4)

The contract (`42-UI-SPEC.md:36-47`) mandates a 4-point scale (4/8/12/16/24/32) with no exceptions beyond touch-target paddings.

- **WARNING**: off-scale gutters are systematic, not incidental:
  - ATC: shell gap `10px` (`air_traffic_ui:125`), main grid gap `10px` (`:255`), right rail `10px` (`:266`), table head `5px 8px` (`:615`), strip `4px 6px` (`:467`).
  - ICU: shell gap `10px` (`icu_monitor_ui:136`), monitor grid `10px` (`:217`), wave stack `10px` (`:225`), pump table head `5px 8px` (`:458`).
  - Trading: shell `6px` / `8px` (`trading_terminal_ui:79`, `:86`), deck `6px` (`:225`), panel head `4px 6px` (`:100`), table cells `3px 6px` (`:267`, `:279`), ticket `6px` (`:403`).
  - Nuclear mixes `12/8/10/6` (`nuclear_control_ui:114`, `:131`, `:378`, `:388`).
  - Mission is the reference-compliant one: `12px` room gap, `8/12/16/24` inside (`mission_control_ui:163`, `:179`, `:230`, `:258`).
- Touch targets: primary controls are ≥44px in all five (ATC `:176`, ICU `:531`, Mission `:208`, Nuclear `:496`, Trading `:439`). Dense secondary controls sit at the allowed 32px visual (Mission `.btn` `:191`, `.poll-btn` `:408`; Nuclear `.btn-mini` `:391`, range `:421`; Trading `.book-row` `:371`, `.seg-btn` `:342`, `.fkey` `:547`), but **none** expands the hit area to 44px via pseudo-element, which the contract requests "where practical".
- Positive: every theme switches to single-column or snap-scroll layouts at its declared breakpoints (ATC 1024/640/480, ICU 1024/900/640/480, Mission 1024/640/480, Nuclear 1100/900/640, Trading 1024/640) and no page overflows horizontally at 320px (re-measured in `42-VERIFICATION.md` truth 10).

### Pillar 6: Experience Design (3/4)

Every theme has far more than the required three stateful behaviours, with real state→render paths (no empty handlers): ATC selection/conflict/resolve/command/weather/drop/clock (`air_traffic_ui:1109-1471`); ICU rhythm/limits/speed/gain/silence/ack/pump/trend (`icu_monitor_ui:1281-1605`); Mission poll/clock hold/lamps/voice/checklist (`mission_control_ui:1031-1225`); Nuclear model/SCRAM/annunciators/gauge range/valves/strip chart (`nuclear_control_ui:1111-1708`); Trading tick loop/command linkage/ticket/timeframes/book prefill/F-keys (`trading_terminal_ui:1355-1647`).

- Empty, error, disabled and confirmation states all exist and are reachable (e.g. ATC empty scope after dropping all tracks `air_traffic_ui:1345`; Trading blotter empty at load `trading_terminal_ui:1414`; Mission ack disabled when no lamps lit `mission_control_ui:1135`).
- Reduced-motion branches exist in all five: ATC (`air_traffic_ui:692-696`, `:1394-1415`), ICU (`icu_monitor_ui:622-627`, `:1607-1619`), Mission (`mission_control_ui:586-589`), Nuclear (`nuclear_control_ui:355-357`, `:1085`, `:1701`), Trading (`trading_terminal_ui:598-602`).
- iframe-safe: zero hits for `localStorage|sessionStorage|window.parent|window.top|frameElement|history.pushState|history.replaceState|fetch(|XMLHttpRequest|new Audio` across all five (re-grepped). Skip links and `<main>` are present in all five (`air_traffic_ui:700/720`, `icu_monitor_ui:635/653`, `mission_control_ui:593/737`, `nuclear_control_ui:700/725`, `trading_terminal_ui:606/642`), and each page has exactly one `h1`.
- **WARNING**: Trading's help dialog declares `aria-modal="true"` (`trading_terminal_ui:833`) but has no focus trap; Tab leaves the dialog for the deck behind it. Focus is moved to `CLOSE` on open and restored on close (`:1535-1545`), so only containment is missing.
- **WARNING**: Trading's order book deliberately skips a rebuild while a ladder row owns focus (`trading_terminal_ui:1242`, the post-review focus fix). Pressing F4 while focus is inside the book re-keys the chart, T&S and ticket via `selectSymbol` (`:1602`, `:1454-1482`), but the ladder keeps showing the previous symbol until focus moves. Fix: rebuild on symbol change even when focused, or move focus out of the book first.
- Post-review fixes verified in place: ATC focus restoration in target/strip re-renders (`air_traffic_ui:1068-1102`, `:1130-1170`), armed-drop callsign (`:1303-1336`), conflict clearance on drop (`:1328-1332`); ICU full static trace under reduced motion (`icu_monitor_ui:1082-1087`) and even beat count (`:1044-1046`).
- Advisory: `GRID LOSS` in the Nuclear annunciator matrix has no condition (`grid-loss: false`, `nuclear_control_ui:1140`), so it can only light during lamp test.

---

## Registry Safety

Not applicable. `shadcn_initialized: false` in the UI-SPEC front-matter, the UI-SPEC Registry Safety table lists no third-party registries, and the repo has no third-party UI registry blocks. The audit was skipped per the registry gate; the root `components.json` here is a generated catalogue artefact, not a shadcn config.

---

## Advisories (beyond the top 3)

| # | Theme | Advisory | Evidence |
|---|-------|----------|----------|
| 1 | Trading | Help dialog lacks focus trap despite `aria-modal` | `trading_terminal_ui:833` |
| 2 | Trading | Ladder can go stale after F4 while a book row is focused | `trading_terminal_ui:1242`, `:1602` |
| 3 | Trading | 4-size typography contract collapses to 3 | `trading_terminal_ui:105-131`, README `:38` vs UI-SPEC `:450-454` |
| 4 | ATC/ICU/Trading/Nuclear | Off-scale 10px/6px/5px gutters vs the mandated 4-point scale | `air_traffic_ui:125,255,615`; `icu_monitor_ui:136,217,458`; `trading_terminal_ui:79,100,225`; `nuclear_control_ui:378,388` |
| 5 | All five | Additional tint shades not listed in the README's non-token colour line | `air_traffic_ui:617`; `icu_monitor_ui:307,460`; `mission_control_ui:58,271`; `trading_terminal_ui:269` |
| 6 | Mission/Trading/ATC | Accent used on decorative panel chrome | `mission_control_ui:620-913`; `trading_terminal_ui:647-792`; `air_traffic_ui:726-873` |
| 7 | Nuclear | `GRID LOSS` lamp can never light outside lamp test | `nuclear_control_ui:1140` |
| 8 | Mission | Teko 700 loaded but unused | `mission_control_ui:12` vs `:109-112` |
| 9 | Nuclear/Trading/ICU | Error/confirmation punctuation drifts from the contract copy | `nuclear_control_ui:1328`; `trading_terminal_ui:1362`; `icu_monitor_ui:903` |
| 10 | ATC | Target data blocks can overlap near the scope centre during conflict convergence | `air_traffic_ui:373-399`, `:1013-1027` |

---

## Files Audited

- `air_traffic_ui/index.html` (1398 lines) + `air_traffic_ui/README.md`
- `icu_monitor_ui/index.html` (1534 lines) + `icu_monitor_ui/README.md`
- `mission_control_ui/index.html` (1177 lines) + `mission_control_ui/README.md`
- `nuclear_control_ui/index.html` (1634 lines) + `nuclear_control_ui/README.md`
- `trading_terminal_ui/index.html` (1590 lines) + `trading_terminal_ui/README.md`
- `.planning/phases/42-enterprise-consoles-batch-5/42-UI-SPEC.md`, `42-CONTEXT.md`, `42-VERIFICATION.md`, `42-REVIEW-FIX.md`
- Captured evidence: `.planning/ui-reviews/42-audit/{theme}-{desktop,mobile}.png` (10 files, gitignored)

_Advisory, non-blocking. `data-component` hooks re-counted 9/9, 9/9, 10/10, 11/11, 10/10 against the README CMP lists; no forbidden APIs found in any of the five._
