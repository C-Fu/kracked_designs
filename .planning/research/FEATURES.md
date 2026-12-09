# Feature Research

**Domain:** Static design catalogue (single-file HTML UI mockup library) on GitHub Pages + 17 in-repo theme mockups
**Researched:** 2026-12-10
**Confidence:** HIGH for the Upcoming shelf and repo conventions (verified against the repo and current design-system documentation); MEDIUM for the per-theme component inventories (domain knowledge, no mockup exists yet to verify against)

## Scope

This file covers **only the v2.3 Theme Expansion features**:

1. **The Upcoming shelf** - a planned-themes data source (16 concepts) merged with the existing manifest seed (`abstract_brutalist_ui`), rendered on the root catalogue page and as a generated `upcoming.html`.
2. **The 17 new theme mockups** - table-stakes UI feature sets and component inventories per theme concept.
3. **The promotion workflow** - a theme drains from planned and joins the live catalogue as its mockup lands.

Existing features (root catalogue, variants pages, component index, reader drawer, theme preview, deep-link hash routing, `llms.txt`) are **not re-researched** here; they appear only as dependencies.

---

# Part 1 - Upcoming Themes Shelf

## What the ecosystem does (evidence)

| Source | Pattern | What it proves |
|---|---|---|
| **USWDS - Component status page** ([designsystem.digital.gov/components/status](https://designsystem.digital.gov/components/status)) | One row per item, a fixed status vocabulary (`Discussion started`, `Proposal in progress`, `Stable`, `Deprecated`), and a link to the item's current home (discussion, issue, PR or component page) | Status labels must be a closed, defined vocabulary, and a planned item still needs a real destination link - not a dead card |
| **USWDS - Component lifecycle** ([components/lifecycle](https://designsystem.digital.gov/components/lifecycle)) | A status definition page: each status has "starts when / ends when / contribute by" | The status words need a legend; users must know what "planned" promises |
| **Carbon Design System roadmap** ([github.com/carbon-design-system/roadmap](https://github.com/carbon-design-system/roadmap)) | Roadmap grouped by themes and quarters, with progress glyphs (`🌘 getting started`, `🌔 really close`, `🚢 Shipped`) | Progress is shown with coarse, honest markers - never dates pretending to be commitments |
| **MOJ Design System roadmap** ([design-patterns.service.justice.gov.uk/roadmap](https://design-patterns.service.justice.gov.uk/roadmap)) | "Releases since…", "What we're working on now", "Coming up next" | The three-bucket shape (shipped / working / next) is the canonical roadmap layout |
| **Catppuccin ports** ([github.com/catppuccin/catppuccin](https://github.com/catppuccin/catppuccin)) | Huge catalogue of ports grouped by category, each with a status and links; the ports registry is the single source | A catalogue of many small items is one data file plus generated listing - exactly this repo's artifact pattern |
| **third-party shadcn roadmap** ([shadcnui-blocks.com/roadmap](https://www.shadcnui-blocks.com/roadmap)) | `Upcoming` / `In Progress` / `Completed` buckets with counts | Counts in the bucket headers are cheap and expected |
| **Public roadmap practice** (WishKit, Theodore, Featul surveys) | Three or four plain statuses (`Planned`, `In progress`, `Shipped`), no exact dates, a changelog that closes the loop, and an "empty but present" page | Empty states and no-fake-ETA are table stakes; voting/notify-me are optional and backend-shaped |

**Synthesis for this repo:** the shelf is a *status-based roadmap embedded in a catalogue*, not a marketing "coming soon" page. Its expected behaviour is: fixed status vocabulary, one card per concept with real links only, palette as the visual identity, deep-linkable items, a permanent empty state, and a drain-to-live loop that the generated artifacts prove.

## Table Stakes (Users Expect These)

| Feature | Why Expected | Complexity | Notes |
|---|---|---|---|
| **Planned-themes data source** - one JSON file listing all 16 concepts | A shelf without a single source of truth can never drain deterministically; the repo's whole architecture is manifest → generated artifacts | MEDIUM | Root `planned-themes.json`, validated in `validate.mjs`. Fields: `id`, `title`, `concept`, `density`, `tags`, `palette`, optional `components`, `order`. No `status` field needed (see status derivation) |
| **Merged shelf model** - planned concepts + manifest seeds, one ordered list | The milestone explicitly merges the seed into the shelf; users must see `abstract_brutalist_ui` once, not twice | MEDIUM | Merge in `scripts/lib/` (pure function), never in the page. Seed entries contribute `status: seeded` and their `references[]`; live ids are excluded |
| **Root shelf section on `index.html`** | The shelf must be discoverable from the page people land on; the seed note already occupies this spot today | LOW | Server-rendered section between the grid and the forward note (or directly after the forward note). Replaces the current `.seed-note` paragraph |
| **Concept card** - name, one-line concept, palette swatches, tags, status label | This is the minimum that makes a concept legible without a mockup | LOW | Reuse the live card's visual grammar (`.card`, `.card-swatch`, `.tag`) but with no iframe, no variants link, no README link, no "Open" |
| **Palette as the placeholder visual** | With no mockup there is no screenshot; the palette is the only honest visual identity | LOW | Four-to-six swatch strip, same `.sw` component as live cards. **No reference media embedded** - Pages bandwidth is a stated constraint |
| **Status labels with a legend** - `Planned` / `Seeded` / `Building` | Users must know what each word promises; the ecosystem always defines its statuses | LOW | Text labels, never colour-only. Legend one line under the shelf heading. `Shipped` is *not* a shelf status - a shipped theme drains |
| **Status derivation from the pipeline, not a second status field** | Two status fields (planned file + manifest) drift; the manifest already has `seed`/`draft`/`live` | MEDIUM | Precedence: `live` → drains; `draft` → `Building`; `seed` → `Seeded`; otherwise `Planned`. One authority per fact |
| **Generated `upcoming.html`** | The shelf is a teaser; the full concept briefs need a stable, linkable page, and the milestone names it as an artifact | MEDIUM | Registered in `artifacts.mjs` (`ROOT_GENERATED_NAMES` + `expectedArtifacts`) so `generate --check` drift-checks it. Static, no iframes |
| **Per-concept deep links** | Every item needs an address ("look at the submarine one") | LOW | Root: `index.html#upcoming` (plain fragment, like the existing `#grid`). `upcoming.html`: one `id="<theme-id>"` per concept. No new hash grammar needed |
| **No-JS behaviour** | The root page already works without JS; a JS-only shelf would regress that | LOW | Everything server-rendered. No filters on the shelf. Cards are plain `<a>` to `upcoming.html#<id>` |
| **Honest empty state** | After the 17 land the shelf is empty; it must stay as infrastructure for future concepts | LOW | Root: one line + link to `#grid`. `upcoming.html`: heading + "No themes are planned right now" + links to the live grid and component index. Never remove the section or the page |
| **Drain integrity validation** | Double-listing (planned *and* live) is the one bug that breaks the shelf's promise | MEDIUM | `validate --strict`: planned ids ∩ manifest ids = ∅; planned id regex/unique; palette hex; density enum; order unique; `references[]` POSIX paths that exist |
| **Promotion workflow** (documented + checked) | "As each mockup lands, the theme drains" must be a repeatable operation, not a vibe | MEDIUM | One change set: mockup + README + manifest entry (`live`, pages) + `themes.json` entry + remove from `planned-themes.json` + `validate` + `generate`. A stale planned id with a live folder fails validation |
| **Count summary** | Users and the author need to know the shelf's size at a glance | LOW | "16 planned · 1 seeded" derived from data; bucket counts on `upcoming.html` |
| **Hero navigation link** | The shelf needs a way in that survives when it moves below the fold | LOW | Add `Upcoming themes` to the hero nav next to `Browse themes` |
| **Deterministic generation** | Same repo → same bytes, or `generate --check` is meaningless | LOW | Planned entries sorted by `order`, then id; no timestamps; LF line endings via the existing pipeline |

### Expected behaviour contract (the specific list in the brief)

| Behaviour | Expected answer |
|---|---|
| **Status labels** | Closed set of three visible words: `Planned` (concept only), `Seeded` (reference material exists), `Building` (a mockup is being made). Legend under the heading. No dates, no ETAs, no percentages per card |
| **Concept cards** | Title, folder-style slug, one-line concept, palette strip, tags, status badge. Non-interactive except one link: `upcoming.html#<id>`. No fake screenshot, no disabled buttons pretending to be previews |
| **Palettes** | 4-6 hex swatches per concept, stored in the planned file, validated as `#RRGGBB`. They are the card's artwork. Hex values in `title` attributes |
| **Reference links** | Only real ones. The seed's poster links through `references/INDEX.md` (reader-aware on generated pages). Planned concepts have no references, so no link - an empty `references[]` renders nothing, never a dead link |
| **Empty states** | Permanent, styled, informational. Both root shelf and `upcoming.html` say all planned themes are live and point at the grid. The nav link and page stay |
| **Deep links** | `#upcoming` on root; `#<theme-id>` per item on `upcoming.html`; direct load scrolls to the item natively; Back/Forward work natively (plain anchors, no `history` writes). A drained id degrades to top-of-page - acceptable, no JS redirect |
| **No-JS behaviour** | Full shelf and full `upcoming.html` content visible with JS disabled. No hidden-until-JS toolbar (there is nothing to filter) |
| **Draining** | Promotion removes the concept from planned in the same commit that adds it live. The shelf count drops; the grid count rises; `upcoming.html` regenerates. No "recently shipped" residue unless the P2 differentiator is adopted |

## Differentiators (Competitive Advantage)

| Feature | Value Proposition | Complexity | Notes |
|---|---|---|---|
| **Per-concept component sketch** | Turns each planned card into a mini design brief: "what this mockup will contain" chips pulled from the planned data | MEDIUM | Planned file gets an optional `components: []` array of CMP names; `upcoming.html` renders them as chips. Directly seeds each mockup's README CMP list later |
| **Recently shipped strip on `upcoming.html`** | Closes the loop and demonstrates momentum (the roadmap best practice), without duplicating the whole grid | MEDIUM | Explicit `shippedIn` array or derived from a `drained` log; keep it short. P2 only - the grid already shows live themes |
| **Progress meter** - "5 / 17 promoted" | One glance at v2.3 progress; cheap once counts exist | LOW | Pure count math from planned + live intersection-by-history is hard; simplest honest form is `planned.length` vs a fixed milestone total, or just bucket counts |
| **Palette-driven mini composition** per concept | A richer placeholder than flat swatches - a tiny CSS composition (type block + bars) in the concept's own palette | MEDIUM | Pure CSS, no images, no extra bytes of consequence |
| **`llms.txt` pointer to the shelf** | Keeps the AI-consumable surface complete: planned data is useful context for AI consumers | LOW | One line; depends on whether `planned-themes.json` becomes public data |
| **Planned data in a public JSON envelope** | Tooling could consume the 16 concepts without scraping HTML | MEDIUM | **Decision needed.** Recommend NOT touching `catalogue.json`'s frozen envelope in v2.3; if wanted, a separate `planned.json` artifact is cleaner than a schema bump |
| **Status "Building" demonstrated live** | Proves the middle state of the pipeline (draft entry) rather than only planned/live endpoints | LOW | Only if the author wants to stage a mockup as `draft` before promotion; otherwise the status is defined but unexercised |

## Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---|---|---|---|
| **Live iframe previews of planned themes** | The catalogue's whole thing is live preview | There is no mockup to load - the iframe would 404 or load a blank page; wasted Tailwind CDN bytes per card | Palette strip + concept text; the shelf links to `upcoming.html` |
| **Fake screenshots / AI-generated preview images** | Makes cards look richer | Lies about what exists; the repo's promise is "what you see is catalogued"; image assets also fight the Pages bandwidth budget | Palette + typographic composition |
| **Voting / likes / "notify me" email capture** | Engagement metrics; "which theme next?" | Needs a backend, accounts or third-party service - directly violates the pure-static constraint | The shelf is read-only; the author decides order |
| **Per-concept dates or ETAs** | Looks like a real roadmap | Fake precision; every ecosystem source avoids dates unless they can be defended | Status words only; order communicates priority |
| **Search/filter/sort on the shelf** | Feels like the rest of the page | 16 items do not need it; adds client state, a no-JS regression, and another hash grammar | Long page with per-item anchors; the browser's find works |
| **A second status field in the planned file** | "Planned vs building is data" | Two status authorities drift from the manifest | Derive from manifest `seed`/`draft`/`live` |
| **Rendering planned items as normal catalogue cards** | Code reuse | Broken affordances: no `variants.html`, no README, no viewer target; `Open ↗` would 404 | A separate, deliberately poorer card component |
| **Duplicate planned list in `mockups.json`** | "Keep everything in one file" | Seed entries already live there; 16 page-less entries would violate the manifest contract (`pages` non-empty unless `seed`) and pollute `catalogue.json` | Separate planned file + pure merge function |
| **Auto-promotion** (folder appears → manifest entry appears) | Saves a step | `generate`/`validate` must stay explicit and reviewable (existing WORK decision: authoring never auto-commits or auto-generates) | Documented promotion checklist; validation catches inconsistency |
| **Hiding the shelf when empty** | Less clutter | Kills the infrastructure the milestone exists to keep; empty state is the proof the drain path works | One-line empty state |
| **Embedding reference media in the shelf** | Visual richness | The repo is already 119 MB, mostly reference media; Pages bandwidth is a stated constraint | Link to `references/INDEX.md`; never inline |

## Recommended Data Shape

```json
{
  "schemaVersion": 1,
  "concepts": [
    {
      "id": "submarine_sonar_ui",
      "title": "Submarine Sonar Console",
      "concept": "Passive sonar room: waterfall, bearing scope, contact tracks and a torpedo panel.",
      "density": "enterprise",
      "tags": ["naval", "sonar", "console"],
      "palette": ["#050708", "#35FF9E", "#FFB000", "#0E1A16"],
      "components": ["SONAR_WATERFALL", "BEARING_SCOPE", "CONTACT_TRACK_TABLE"],
      "order": 1
    }
  ]
}
```

- **`id` is the future folder name** (`<id>/index.html`) - it must pass the existing folder convention (`_ui` suffix, lowercase, `[a-z0-9_-]`).
- **No `status` field.** The merged shelf view derives `Planned` / `Seeded` / `Building` from the manifest, which is the only place pipeline state lives.
- **`abstract_brutalist_ui` is NOT in this file.** It comes from `mockups.json` (`status: "seed"`) and is merged in; when it is promoted to live it disappears from the shelf automatically.
- **`components` is optional** (P2) so the file stays useful before inventories exist.

## Feature Dependencies

```
Planned data source
    └──requires──> manifest schema helpers (id regex, path normalisation)
                        └──requires──> mockups.json loader

Root shelf section ──requires──> merged shelf model  ──requires──> planned source + manifest seeds
upcoming.html      ──requires──> artifact registry (ROOT_GENERATED_NAMES / expectedArtifacts)
                   ──requires──> planned source
                   ──enhances──> reader drawer (only if it links markdown, e.g. references/INDEX.md)

Promotion workflow ──requires──> drain integrity validation
                   ──requires──> manifest entry + themes.json entry
                   ──enhances──> variants.html generation (auto once manifest says live)

Shelf cards ──conflicts──> live card renderer (different affordances; do not reuse blindly)
Planned entries ──conflicts──> manifest entries (same id must never exist in both)
```

### Dependency Notes

- **Shelf requires the merged model:** the merge is the only place that knows a seed is also a concept; putting it in the template would produce duplicate cards.
- **`upcoming.html` requires the artifact registry:** an unregistered generated page cannot be drift-checked (the v1.4 lesson: "a half-registered artifact cannot be drift-checked").
- **Promotion requires drain integrity:** without the planned∩manifest check, a promoted theme stays on the shelf forever and the count lies.
- **Shelf cards conflict with live cards:** live cards open a viewer, list variants and a README; planned cards can do none of that. Reuse the *visual tokens*, not the component.
- **Reader dependency is conditional:** if `upcoming.html` links `references/INDEX.md` or any markdown, it must compose the shared reader like every generated page; if it links no markdown it can skip the reader script (smaller page). Recommend linking the reference index, so plan for the reader.

---

# Part 2 - The 17 Theme Mockups

## House-format floor (applies to every one of the 17)

Every new mockup is a **single self-contained `index.html`** and must satisfy the repo's existing contract before any theme-specific feature is considered:

| Rule | Source | Consequence for v2.3 |
|---|---|---|
| Single file, inline CSS/JS, Tailwind Play CDN v3 + Google Fonts | PROJECT.md fingerprint | Do not upgrade the CDN; do not add npm deps |
| `<section data-component="CMP-0N // NAME">` on every major block | house format | `data-component` is **required** for these 17 (the milestone says so), even though it is conditional for old themes |
| Interactivity, not a screenshot | prompt formula | Each theme needs >= 3 stateful behaviours |
| Clear separation for AI reference | core value | One concern per CMP block; no nested ambiguous wrappers |
| No `window.parent`/`top`/`frameElement`, no `localStorage`, no `history` writes | iframe viewer + frozen-mockup policy | All state in page memory |
| No `X-Frame-Options` / `frame-ancestors` (there is no server; just don't add a meta that blocks frames) | iframe embedding | Not an issue for pure static HTML |
| README in house format, CMP list reconciled with hooks | components index | `validate --strict` fails on unresolved `TODO(author):` markers |
| `mockups.json` entry (`live`, density, tags, 4-hex palette, prompt, pages) | manifest | Prompt is authored now, `prompt_reconstructed: false` |
| `themes.json` 10-token set + effects vector | theme engine | Keep effect vectors sparse: one signature family, <= 3 active, flat allowed |
| Folder named `<subject>_ui`, mockup at `index.html` | structure constraint | `variants.html` is then generated automatically |
| Responsive at 320-360px, readable inside an iframe | viewer | The viewer shows the mockup at arbitrary sizes; do not rely on `100vw` tricks |
| No relative assets unless co-located | one-theme-one-folder | Prefer inline SVG/CSS over images |

**Complexity key:** LOW = static markup + className toggles; MEDIUM = small state model or SVG animation; HIGH = canvas/rAF animation, drag interactions, or a windowing/state machine.

---

## At-a-glance matrix

| # | Theme | Density | Overall complexity | Signature component | Suggested effects family |
|---|---|---|---|---|---|
| 1 | `submarine_sonar_ui` | enterprise | HIGH | Sonar waterfall | crt + grain + motion |
| 2 | `mission_control_ui` | enterprise | HIGH | Front-screen ground track | crt + grain |
| 3 | `nuclear_control_ui` | enterprise | HIGH | Reactor core map | grain + crt + motion |
| 4 | `air_traffic_ui` | enterprise | HIGH | Radar scope | crt + grain |
| 5 | `trading_terminal_ui` | enterprise | HIGH | Price chart + order book | crt + grain |
| 6 | `icu_monitor_ui` | enterprise | HIGH | ECG waveform | crt (glow only) |
| 7 | `synth_hardware_ui` | enterprise | MEDIUM | Knob/fader bank | box + grain |
| 8 | `drum_machine_ui` | enterprise | MEDIUM | Step sequencer grid | box + grain |
| 9 | `watchmaker_ui` | consumer | MEDIUM | Exploded movement | grain |
| 10 | `coffee_bar_ui` | consumer | LOW-MEDIUM | Menu board + order ticket | grain |
| 11 | `bookshop_ui` | consumer | LOW-MEDIUM | Typographic book grid | grain |
| 12 | `botanical_ui` | consumer | LOW-MEDIUM | Plant collection grid | grain |
| 13 | `system7_ui` | consumer | HIGH | Draggable window chrome | box (flat) |
| 14 | `evangelion_ui` | enterprise | MEDIUM | MAGI triad | crt + motion + grain |
| 15 | `steampunk_ui` | consumer | MEDIUM | Gauge cluster | box + grain |
| 16 | `art_deco_ui` | consumer | LOW-MEDIUM | Deco hero frame | grain |
| 17 | `abstract_brutalist_ui` (seed) | consumer (seed said enterprise - decision) | MEDIUM | Type-led poster grid | box + grain |

---

## 1. `submarine_sonar_ui` - Submarine Sonar Console

**Concept:** A passive sonar room aboard a submarine: broadband waterfall, bearing scope, contact tracker, narrowband analyser and the fire-control panel, all on near-black with phosphor green and amber alerts.
**Palette direction:** `#050708` void, `#0E1A16` panel, `#35FF9E` phosphor, `#FFB000` warning, alert red as a derived accent.
**Type:** Share Tech Mono / JetBrains Mono for data; Rajdhani for labels.
**Prompt angle:** "Generate a one page html mockup for a submarine sonar control room, enterprise, packed with information, preserve the phosphor-on-black undersea aesthetic…"

### Table Stakes

| Component (CMP candidate) | What it must do | Complexity |
|---|---|---|
| `CMP-01 // SONAR_WATERFALL` | Scrolling time-bearing spectrogram with bearing axis, time axis, intensity legend; new lines appear over time | HIGH (canvas or CSS gradient rows) |
| `CMP-02 // BEARING_SCOPE` | Polar compass rose with sweep line, own-ship heading, contact markers at bearings | HIGH (SVG + rAF) |
| `CMP-03 // CONTACT_TRACK_TABLE` | Rows: id, bearing, range, speed, classification, confidence, status; selectable | MEDIUM |
| `CMP-04 // ACTIVE_PASSIVE_MODE` | Mode switch, range scale, ping button with cooldown | LOW |
| `CMP-05 // VESSEL_TELEMETRY` | Depth, heading, speed, trim, own-ship status strip | LOW |
| `CMP-06 // ALERT_ANNUNCIATOR` | Contact / torpedo-inbound / cavitation lamps with acknowledge | MEDIUM |
| `CMP-07 // NARROWBAND_ANALYZER` | Frequency spectrum bars with peak markers | MEDIUM |
| `CMP-08 // FIRE_CONTROL_PANEL` | Tube status, target assignment, solution readout (no real weapon semantics) | LOW |
| `CMP-09 // STATION_CONTROL_CONSOLE` | Physical-style buttons, rotary selectors, intercom | LOW |

### Differentiators
- Clicking a waterfall line creates a contact, pins it in the scope and adds a table row (cross-component interactivity is the house's core value).
- A signature library side panel classifies a contact (`biologic / merchant / warship / submarine`) with a confidence bar.
- A ping action spawns an expanding echo ring in the scope and one log entry.

### Notes / anti-features
- Do **not** build a 3D sonar globe (gimmick, heavy) or play audio (autoplay restrictions, no assets).
- Canvas animation must pause when the iframe is hidden if cheap to detect; cap to ~30 fps and a small canvas.
- No real naval terminology accuracy claims; it is a design artefact.

---

## 2. `mission_control_ui` - Mission Control Room

**Concept:** A NASA-style flight control room: front-screen ground track, mission clock, GO/NO-GO poll, telemetry, caution & warning, voice loops and procedure checklist.
**Palette direction:** `#0A0E14` room, `#1B2733` console, `#4FC3F7` data, `#FF5A36` alert, warm white text.
**Type:** Chivo Mono / Space Grotesk; Teko for large clock digits.
**Prompt angle:** "Generate a one page html mockup for a mission control room console, enterprise, dense telemetry, preserve the dark control-room blue with NASA-red accents…"

### Table Stakes

| Component | What it must do | Complexity |
|---|---|---|
| `CMP-01 // MISSION_CLOCK` | MET / T-minus / GMT / next-event countdown; ticking | LOW |
| `CMP-02 // GROUND_TRACK_DISPLAY` | World map (simplified SVG) with orbit path, vehicle marker and comm-station points | MEDIUM |
| `CMP-03 // TELEMETRY_STRIP` | Velocity, altitude, fuel, thrust, delta-v tiles with nominal/warn states | LOW |
| `CMP-04 // GO_NO_GO_POLL` | Controller rows (FD, CAPCOM, FDO, EECOM, GUIDO, SURGEON) each GO / NO-GO / HOLD; tally | MEDIUM |
| `CMP-05 // FLIGHT_CONTROLLER_MAP` | Console position grid with operator names and loop status | LOW |
| `CMP-06 // EVENT_LOG` | Timestamped loop entries with severity and filter-less scroll | MEDIUM |
| `CMP-07 // CAUTION_WARNING_PANEL` | Master alarm, individual annunciators, acknowledge | MEDIUM |
| `CMP-08 // VOICE_LOOP_PANEL` | Channel buttons with talk/listen states | LOW |
| `CMP-09 // PROCEDURE_CHECKLIST` | Steps with done/current/future states, page indicator | LOW |
| `CMP-10 // MISSION_PHASE_BANNER` | Phase label (pre-launch, ascent, orbit, entry) that changes with the poll/model | LOW |

### Differentiators
- The GO/NO-GO poll tallies: all GO flips the phase banner to "GO FOR LAUNCH" (a small state machine).
- Hold/resume on the mission clock changes the countdown and the phase.
- A "video feed" monitor with a CSS-only signal pattern and scanline (no video file).

### Notes / anti-features
- No embedded video, no real orbital math; the ground track can be a decorative path with a moving marker.
- Keep the clock update at 1 s; do not re-render the whole page.

---

## 3. `nuclear_control_ui` - Nuclear Plant Control Room

**Concept:** A reactor control room: core map with control rods, power gauge, coolant loops, turbine, SCRAM, annunciator matrix, radiation monitor, a synoptic mimic and strip-chart trends. Retro instrument-cabinet material inside a modern dark HMI.
**Palette direction:** `#0B0D0C` room, `#1C221E` panel, `#7CFF6B` safe green, `#FFB300` caution, red alert.
**Type:** JetBrains Mono / Chivo Mono; Bahnschrift for placards.
**Prompt angle:** "Generate a one page html mockup for a nuclear power plant main control room, enterprise, packed with instruments, preserve the safety-green/amber/red annunciator language…"

### Table Stakes

| Component | What it must do | Complexity |
|---|---|---|
| `CMP-01 // REACTOR_CORE_MAP` | Grid of fuel assemblies with rod positions, hot-spot legend, hover detail | HIGH |
| `CMP-02 // POWER_OUTPUT_GAUGE` | Percent / MW readout with needle gauge and range selector | LOW |
| `CMP-03 // CONTROL_ROD_BANKS` | Per-bank sliders (depth %), withdraw/insert, rod worth readout | MEDIUM |
| `CMP-04 // PRIMARY_COOLANT_LOOP` | Temperature, pressure, flow for loops A/B, pump status | LOW |
| `CMP-05 // TURBINE_GENERATOR` | RPM, output, sync lamp, breaker state | LOW |
| `CMP-06 // SCRAM_PANEL` | Arm + confirm two-step emergency shutdown with resulting state | MEDIUM |
| `CMP-07 // ANNUNCIATOR_MATRIX` | Tile alarm grid with ack/reset/lamp-test and severity classes | MEDIUM |
| `CMP-08 // RADIATION_MONITOR` | Dose-rate numerics, trend sparkline, area status | LOW |
| `CMP-09 // SYNOPTIC_MIMIC` | Pipe/valve/pump diagram with flow states and open/closed toggles | HIGH |
| `CMP-10 // STRIP_CHART_RECORDER` | Scrolling temperature / pressure / neutron-flux traces | MEDIUM |

### Differentiators
- One small deterministic model: rod movement changes reactivity → power → temperature → alarm thresholds. SCRAM drops rods, cuts power and lights the board.
- Alarm acknowledgement clears the tile but keeps the event log entry.
- A "lamp test" lights every annunciator for a second (classic control-room detail).

### Notes / anti-features
- No claims of real reactor simulation or safety guidance; the model must be visibly fictional and capped.
- Avoid siren audio.

---

## 4. `air_traffic_ui` - En-Route ATC Radar Scope

**Concept:** An en-route controller's sector workstation: radar scope with aircraft targets and data blocks, paper flight strips, conflict alerts, frequencies and Zulu clock.
**Palette direction:** `#04090B` scope, `#0A1A14` console, `#59FFA0` primary, `#FFC24B` alert, white tags.
**Type:** JetBrains Mono / Share Tech Mono; Inter for the strips.
**Prompt angle:** "Generate a one page html mockup for an air traffic control radar room, enterprise, information-dense, preserve the green-on-black scope with paper flight strips…"

### Table Stakes

| Component | What it must do | Complexity |
|---|---|---|
| `CMP-01 // RADAR_SCOPE` | Range rings, sector boundary, waypoints, coastline hint, aircraft targets with leader lines | HIGH |
| `CMP-02 // DATA_BLOCK_TAGS` | Callsign, altitude, speed, heading per target; selected vs normal | MEDIUM |
| `CMP-03 // FLIGHT_STRIP_BAY` | Paper strips (callsign, type, route, altitude, ETA) in bay columns; selectable | MEDIUM |
| `CMP-04 // CONFLICT_ALERT_PANEL` | Predicted conflict pairs, separation readout, resolve action; pairing line on scope | MEDIUM |
| `CMP-05 // FREQUENCY_PANEL` | VHF frequencies, transmit state, squawk entry | LOW |
| `CMP-06 // SECTOR_INFO_BAR` | Zulu clock, sector id, traffic count, runway config | LOW |
| `CMP-07 // DEPARTURE_ARRIVAL_LISTS` | Departures queue and arrivals sequence tables | MEDIUM |
| `CMP-08 // WEATHER_OVERLAY_TOGGLE` | Weather cell patches on the scope, toggleable | LOW |
| `CMP-09 // COMMAND_INPUT` | Text command line (`AA123 FL350`) with parsed feedback | MEDIUM |

### Differentiators
- Target ↔ strip selection is bidirectional (click either highlights both).
- Two targets drift into conflict: alert appears, tags flash, a "resolve" button issues a turn and clears it.
- Command line parses simple clearances and updates the selected strip.

### Notes / anti-features
- No real map data or geo library; an SVG coastline hint is enough.
- Do not simulate dozens of aircraft; 6-8 with believable tags is better.

---

## 5. `trading_terminal_ui` - Trading Terminal

**Concept:** A multi-panel terminal: ticker tape, watchlist, candlestick chart, order book, time & sales, order ticket, positions blotter, news feed and a command line.
**Palette direction:** `#050505` terminal, `#101410` panel, `#2BD96B` up, `#FF4D4D` down, `#FFB000` highlight.
**Type:** JetBrains Mono / Chivo Mono exclusively (Bloomberg discipline).
**Prompt angle:** "Generate a one page html mockup for a professional trading terminal, enterprise, no negative space, preserve the black screen with green/red/amber encoded data…"

### Table Stakes

| Component | What it must do | Complexity |
|---|---|---|
| `CMP-01 // TICKER_TAPE` | Scrolling index strip with symbol, last, change | LOW |
| `CMP-02 // WATCHLIST` | Rows: symbol, last, change, %, volume, sparkline; flash on tick | MEDIUM |
| `CMP-03 // PRICE_CHART` | Candlesticks or line with volume bars, timeframe tabs | HIGH |
| `CMP-04 // ORDER_BOOK` | Bid/ask ladder with depth bars and spread row | MEDIUM |
| `CMP-05 // TIME_AND_SALES` | Executed prints (time, price, size, side) | LOW |
| `CMP-06 // ORDER_TICKET` | Side, qty, limit/market, notional, submit | MEDIUM |
| `CMP-07 // POSITIONS_BLOTTER` | Position, avg cost, P&L, exposure | MEDIUM |
| `CMP-08 // NEWS_FEED` | Headlines with ticker code and time | LOW |
| `CMP-09 // COMMAND_LINE` | Ticker/function lookup; focuses a security | LOW |
| `CMP-10 // ACCOUNT_HEADER` | NAV, buying power, day P&L | LOW |

### Differentiators
- A simulated tick loop updates watchlist, chart last-price and order book coherently; up/down flashes follow direction.
- Submitting the order ticket adds a blotter row and adjusts cash/buying power.
- The command line selects a ticker and every linked panel follows (link-group behaviour, the real terminal's signature).

### Notes / anti-features
- No real market API, no chart library (zero deps), no persistence.
- Randomness must be seeded/deterministic per session or the mockup flickers unpredictably in tests; a fixed pseudo-random walk is better.

---

## 6. `icu_monitor_ui` - ICU Patient Monitor

**Concept:** A bedside multiparameter monitor: ECG, SpO2 pleth and respiration waveforms, large numerics, alarm limits, patient header, alarm status and trends. Plus an infusion pump panel.
**Palette direction:** `#000000` screen, `#14181C` bezel, `#35E06A` ECG, `#38BDF8` SpO2, `#FACC15` EtCO2, `#FF3B30` alarm.
**Type:** JetBrains Mono for numerics, Inter for labels.
**Prompt angle:** "Generate a one page html mockup for an ICU bedside patient monitor, enterprise, dense clinical readouts, preserve the black screen with colour-coded traces…"

### Table Stakes

| Component | What it must do | Complexity |
|---|---|---|
| `CMP-01 // ECG_WAVEFORM` | Animated ECG trace with lead label, gain and sweep | HIGH |
| `CMP-02 // SPO2_PLETH_WAVEFORM` | Pulsatile pleth trace | MEDIUM |
| `CMP-03 // RESPIRATION_WAVEFORM` | Slower respiration trace | MEDIUM |
| `CMP-04 // VITAL_NUMERICS` | HR, SpO2, NIBP, RR, Temp, EtCO2 with units and colour roles | LOW |
| `CMP-05 // ALARM_LIMITS_PANEL` | High/low per parameter, editable, alarm state columns | MEDIUM |
| `CMP-06 // PATIENT_HEADER` | Name, bed, MRN, age, patient category | LOW |
| `CMP-07 // ALARM_STATUS_BAR` | Active alarm list, silence/ack, severity colours | MEDIUM |
| `CMP-08 // TREND_GRAPH` | Min/max bands per parameter over a compressed window | MEDIUM |
| `CMP-09 // INFUSION_PUMP_PANEL` | Drug, rate, volume, status per pump | LOW |

### Differentiators
- Rhythm selector (normal / brady / afib / VFib): the ECG trace shape changes and the alarm banner follows.
- Alarm limits are sliders; breaching a limit triggers the banner state (visual only).
- Waveform speed and gain controls update all traces.

### Notes / anti-features
- No audio alarms (autoplay policies; also obnoxious).
- No medical claims; values are simulated and visibly so.
- rAF animation must be cheap: one path rebuild per frame on a fixed-width viewBox, not full DOM re-render.

---

## 7. `synth_hardware_ui` - Analog Synth Panel

**Concept:** A hardware analogue synthesizer front panel: oscillators, filter, envelopes, LFO, mixer, patch bay, keyboard, preset browser and a small oscilloscope. Cream faceplate, black legend, orange accents, knurled knobs.
**Palette direction:** `#F2EDE3` faceplate, `#1A1A1A` legend, `#E8542F` accent, `#F5A623` LEDs, wood side panels as a warm brown.
**Type:** Space Grotesk for section titles, Chivo Mono for parameter values.
**Prompt angle:** "Generate a one page html mockup for an analog synthesizer hardware panel, enterprise, dense control surface, preserve the cream-and-orange instrument aesthetic…"

### Table Stakes

| Component | What it must do | Complexity |
|---|---|---|
| `CMP-01 // OSCILLATOR_BANK` | Two oscillators: waveform select, octave, tune, pulse width | MEDIUM |
| `CMP-02 // FILTER_SECTION` | Cutoff, resonance, env amount, key track | MEDIUM |
| `CMP-03 // ADSR_ENVELOPES` | Amp + filter envelopes, four faders each, curve preview | MEDIUM |
| `CMP-04 // LFO_SECTION` | Rate, shape, destination toggles | LOW |
| `CMP-05 // MIXER` | Osc levels, noise, ext in | LOW |
| `CMP-06 // KEYBOARD` | Clickable keys with octave switch and velocity strip | MEDIUM |
| `CMP-07 // KNOB_FADER_PRIMITIVES` | The component library: knob variants, fader, toggle, LED button | LOW |
| `CMP-08 // PATCH_BAY` | Jack field with cables (SVG curves) | HIGH |
| `CMP-09 // PRESET_BROWSER` | Patch name, bank, load/save (memory only) | LOW |
| `CMP-10 // OUTPUT_SCOPE` | Oscilloscope of the "output" waveform driven by filter/osc settings | MEDIUM |

### Differentiators
- Knobs are drag-adjustable (vertical drag) and every knob change redraws the oscilloscope waveform (a cheap deterministic math function of cutoff/waveform).
- The keyboard lights keys and an arpeggiator runs a stepped sequence when enabled.
- Patch cables drag from jack to jack and snap to targets.

### Notes / anti-features
- No audio engine by default (autoplay, headphone blast). A silent visual synth is honest; an optional Web Audio click could be a later enhancement.
- Do not use image textures for knobs; CSS conic/radial gradients keep it single-file.

---

## 8. `drum_machine_ui` - TR-Style Drum Machine

**Concept:** An 808/909-inspired rhythm composer: 16-step grid across 12 voices, transport, per-voice sound controls, accent track, pattern bank and playable pads. Dark panel, red/orange/yellow step keys.
**Palette direction:** `#1C1C1C` panel, `#2E2E2E` row, `#FF5A36` accent, `#F7C948` step, cream legend.
**Type:** Chivo Mono / Space Grotesk.
**Prompt angle:** "Generate a one page html mockup for an analog drum machine, enterprise, packed control surface, preserve the 808 orange-red-yellow on charcoal hardware language…"

### Table Stakes

| Component | What it must do | Complexity |
|---|---|---|
| `CMP-01 // STEP_SEQUENCER_GRID` | 12 voices × 16 steps, active/current-step states, click to toggle | HIGH |
| `CMP-02 // TRANSPORT_BAR` | Play/stop, BPM, tap tempo, swing, pattern length | MEDIUM |
| `CMP-03 // INSTRUMENT_MIXER` | Per-voice level, mute, solo | MEDIUM |
| `CMP-04 // SOUND_EDITOR` | Per-instrument tone/decay/tuning/snappy knobs | MEDIUM |
| `CMP-05 // PATTERN_BANK` | Variations A-H, clear, copy | LOW |
| `CMP-06 // ACCENT_TRACK` | Global accent row and level | LOW |
| `CMP-07 // MASTER_SECTION` | Master volume, swing display, tempo readout | LOW |
| `CMP-08 // VOICE_PADS` | Playable pads with lit state | MEDIUM |

### Differentiators
- Playback steps the grid at BPM with a moving playhead and pad lights (visual only, silent by default).
- Randomize / clear with a small confirm; pattern A→B chaining.
- An optional Web Audio click toggle if the author wants sound - still zero dependencies.

### Notes / anti-features
- No drum samples (assets/deps); no autoplay audio.
- 12×16 = 192 buttons is a lot of DOM; use one delegated listener, not 192.

---

## 9. `watchmaker_ui` - Watchmaker's Atelier

**Concept:** A watchmaker's workbench and shop: a hero watch face, an exploded movement, caliber specs, parts catalogue, service-ticket form, crown-position controller and a collection gallery. Warm paper, brass, ink.
**Palette direction:** `#F4EFE6` paper, `#2B2118` ink, `#B08D57` brass, `#1F3A34` deep green.
**Type:** Cormorant Garamond / Marcellus for display, JetBrains Mono for caliber specs.
**Prompt angle:** "Generate a one page html mockup for a watchmaker's atelier, consumer, generous negative space, preserve the cream-paper-and-brass craftsmanship feel…"

### Table Stakes

| Component | What it must do | Complexity |
|---|---|---|
| `CMP-01 // WATCH_FACE_HERO` | Large watch face SVG, hands at the live time, brand and model | MEDIUM |
| `CMP-02 // MOVEMENT_EXPLODED_VIEW` | Stacked gear/balance/mainspring layers with hover labels | HIGH |
| `CMP-03 // CALIBER_SPEC_SHEET` | Frequency, jewels, power reserve, complications table | LOW |
| `CMP-04 // PARTS_CATALOGUE` | Parts with codes, price and availability rows | MEDIUM |
| `CMP-05 // SERVICE_TICKET_FORM` | Customer, watch, issue, estimate, submit (memory only) | MEDIUM |
| `CMP-06 // CROWN_POSITION_CONTROLLER` | Position 0/1/2 changes hands/date on the hero watch | MEDIUM |
| `CMP-07 // TIMING_REGULATION` | Rate, beat error, amplitude dials | LOW |
| `CMP-08 // MODEL_GALLERY` | Collection cards with typographic watch faces | LOW |

### Differentiators
- Crown positions genuinely move the hero watch hands/date.
- The balance wheel oscillates subtly (CSS animation) and speeds up with the timing dial.
- A hovered movement layer lifts out of the exploded stack and names its part.

### Notes / anti-features
- No photo assets; every watch is drawn SVG/CSS.
- Keep the live clock update optional - if it ticks it must not re-render the whole page.

---

## 10. `coffee_bar_ui` - Coffee Bar

**Concept:** A café's ordering interface: menu board with categories, drink cards, customization sheet, order ticket, status tracker, bean-origin selector with tasting notes, loyalty strip. Warm cream, espresso, terracotta.
**Palette direction:** `#F6EFE4` cream, `#3B2A20` espresso, `#C96F4A` terracotta, `#7A8B63` sage.
**Type:** Fraunces for headings, DM Sans for body, JetBrains Mono for prices/tickets.
**Prompt angle:** "Generate a one page html mockup for a coffee bar ordering kiosk, consumer, lots of negative space, preserve the warm cream-and-espresso café palette…"

### Table Stakes

| Component | What it must do | Complexity |
|---|---|---|
| `CMP-01 // MENU_BOARD` | Category tabs + drink cards | MEDIUM |
| `CMP-02 // DRINK_CARD` | Name, description, price, sizes | LOW |
| `CMP-03 // CUSTOMIZATION_SHEET` | Size, milk, shots, temperature, extras | MEDIUM |
| `CMP-04 // ORDER_TICKET` | Line items, qty steppers, totals | MEDIUM |
| `CMP-05 // ORDER_STATUS_TRACKER` | Queued → brewing → ready with order number | MEDIUM |
| `CMP-06 // BEAN_ORIGIN_SELECTOR` | Origin cards, tasting notes, roast level | LOW |
| `CMP-07 // BARISTA_NOTE` | Handwritten-style note card | LOW |
| `CMP-08 // STORE_HEADER` | Hours, location, open/closed pill | LOW |
| `CMP-09 // LOYALTY_STRIP` | Cup stamps and reward progress | LOW |

### Differentiators
- Placing an order starts a timed status progression (queued → brewing → ready) with the order number.
- Tasting-note filter narrows the origin cards.
- The ticket total animates and the loyalty stamp fills.

### Notes / anti-features
- No payment, no map embed, no real-time backend. Keep the status simulation short (a few seconds) and pausable.

---

## 11. `bookshop_ui` - Independent Bookshop

**Concept:** An indie bookshop's online storefront: staff pick hero, typographic book grid, genre shelves, book detail panel, search, basket, events and newsletter. Warm paper, burgundy, forest green, gold.
**Palette direction:** `#F7F1E5` paper, `#4A1F24` burgundy, `#2F4A3A` forest, `#C7A76A` gold.
**Type:** Fraunces / Libre Baskerville for display, Inter for UI.
**Prompt angle:** "Generate a one page html mockup for an independent bookshop, consumer, lots of negative space, preserve the warm paper and dark-green/burgundy literary palette…"

### Table Stakes

| Component | What it must do | Complexity |
|---|---|---|
| `CMP-01 // STAFF_PICK_HERO` | Featured book, staff blurb, hand-drawn arrow | LOW |
| `CMP-02 // BOOK_GRID` | CSS/SVG typographic covers, title, author, price, badge | MEDIUM |
| `CMP-03 // GENRE_SHELF_NAV` | Shelf tabs that filter the grid | LOW |
| `CMP-04 // BOOK_DETAIL_PANEL` | Cover, synopsis, ISBN, stock, add to basket | MEDIUM |
| `CMP-05 // SEARCH_BAR` | Title / author / ISBN filtering | LOW |
| `CMP-06 // BASKET` | Items, quantity, subtotal | MEDIUM |
| `CMP-07 // EVENTS_LIST` | Readings and signings with dates | LOW |
| `CMP-08 // NEWSLETTER_SIGNUP` | Email field and consent copy (no submit target) | LOW |
| `CMP-09 // READING_LIST` | Wishlist / saved books | LOW |

### Differentiators
- Covers are generated typographically from title/author with a deterministic palette - no copyrighted images.
- Shelf hover tilts the book spine.
- Staff-pick notes rotate through a small set.

### Notes / anti-features
- No real book covers or payment; the basket is page memory.

---

## 12. `botanical_ui` - Plant Care Companion

**Concept:** A plant-care app: collection grid, plant detail, care tasks, watering calendar, light conditions, species encyclopedia, propagation tracker and a small nursery shop. Cream, deep green, terracotta, sage.
**Palette direction:** `#F3EFE3` cream, `#2F4A32` deep green, `#B4654A` terracotta, `#9CAF88` sage.
**Type:** Fraunces for headings, Nunito Sans for body, mono for measurements.
**Prompt angle:** "Generate a one page html mockup for a plant care app, consumer, lots of negative space, preserve the warm botanical cream-and-green palette…"

### Table Stakes

| Component | What it must do | Complexity |
|---|---|---|
| `CMP-01 // PLANT_COLLECTION_GRID` | Cards with leaf SVG, species, health, next watering | MEDIUM |
| `CMP-02 // PLANT_DETAIL` | Species, light/water/humidity needs, pot size, notes | MEDIUM |
| `CMP-03 // CARE_TASKS` | Today's checklist: water, mist, rotate, fertilize | MEDIUM |
| `CMP-04 // WATERING_CALENDAR` | Week/month strip with due markers | MEDIUM |
| `CMP-05 // LIGHT_CONDITIONS` | Exposure meter, window orientation | LOW |
| `CMP-06 // SPECIES_ENCYCLOPEDIA` | Searchable species cards | LOW |
| `CMP-07 // PROPAGATION_TRACKER` | Cutting stages with progress | LOW |
| `CMP-08 // NURSERY_SHOP` | Plants, pots, soil cards | LOW |

### Differentiators
- Leaf shapes are generated SVG from plant data (no images).
- Watering a plant updates health and the calendar (a small state model).
- Seasonal care tips switch by month.

### Notes / anti-features
- No plant photo assets; SVG leaves are the identity.
- Avoid a real weather/location API.

---

## 13. `system7_ui` - System 7 Desktop

**Concept:** A classic Mac System 7 desktop: menu bar, desktop icons, draggable Finder windows with striped title bars, dialogs, control panel, About box. 1-bit black/white with dithered greys.
**Palette direction:** `#FFFFFF` paper, `#000000` ink, `#A8A8A8` grey, `#3F48CC` selection (classic highlight alternative).
**Type:** Silkscreen for pixel UI, system sans for body, Chicago-like display where available.
**Prompt angle:** "Generate a one page html mockup for a classic Mac System 7 desktop, consumer, preserve the 1-bit black-and-white window chrome and striped title bars…"

### Table Stakes

| Component | What it must do | Complexity |
|---|---|---|
| `CMP-01 // MENU_BAR` | Apple menu, File/Edit/View/Special, clock, app menu; menus open | MEDIUM |
| `CMP-02 // DESKTOP_ICONS` | Disk, folders, trash; selected state; double-click opens | MEDIUM |
| `CMP-03 // WINDOW_CHROME` | Striped title bar, close/zoom boxes, scrollbars, resize | HIGH |
| `CMP-04 // DIALOG_BOX` | Modal with icon, message, OK/Cancel | MEDIUM |
| `CMP-05 // FINDER_WINDOW` | List view columns (name, size, kind) or icon view | MEDIUM |
| `CMP-06 // ABOUT_THIS_MACINTOSH` | Modal with machine specs | LOW |
| `CMP-07 // CONTROL_PANEL` | Desktop pattern, sound (visual), time | MEDIUM |
| `CMP-08 // ALERT_PANEL` | Classic bomb/alert dialog with restart button | LOW |

### Differentiators
- Windows drag by title bar, stack by z-index, and close/zoom actually work (Pointer Events, no history API).
- Double-click icons open windows; the trash empties with a confirm dialog.
- Menu dropdowns open and close on outside click.

### Notes / anti-features
- No boot sequence gimmick, no real OS emulation, no sound.
- Drag interactions must be tested inside an iframe (the viewer context) - pointer capture works, but the mockup must not rely on `window.parent`.
- Dithering via CSS repeating gradients, not images.

---

## 14. `evangelion_ui` - NERV Command Console

**Concept:** A NERV operations console: warning banner, MAGI triad, sync ratio, EVA status, umbilical power timer, Tokyo-3 target map, launch sequence and event log. Black ground, NERV orange, data green, alert red, hex grid.
**Palette direction:** `#000000` black, `#0D0D0D` panel, `#FF6E1E` NERV orange, `#41BB42` data green, alert red derived.
**Type:** Shippori Mincho / Noto Serif Display for compressed heavy titles, Share Tech Mono for data.
**Prompt angle:** "Generate a one page html mockup for a NERV command console, enterprise, packed with telemetry, preserve the orange-on-black hexagonal aesthetic…"

### Table Stakes

| Component | What it must do | Complexity |
|---|---|---|
| `CMP-01 // ALERT_BANNER` | Hazard stripes, pattern classification (blue/orange), countdown | MEDIUM |
| `CMP-02 // MAGI_TRIAD` | Melchior / Balthasar / Casper panels with vote states and data streams | MEDIUM |
| `CMP-03 // SYNC_RATIO_GAUGE` | Percentage, harmonics, bar/graph | MEDIUM |
| `CMP-04 // EVA_STATUS_PANEL` | Unit vitals: power, armour, AT field, weapon state | MEDIUM |
| `CMP-05 // UMBILICAL_POWER_TIMER` | Countdown with cable connected/disconnected states | MEDIUM |
| `CMP-06 // TARGET_MAP` | Tokyo-3 geofront positions, Angel marker, intercept path | HIGH |
| `CMP-07 // LAUNCH_SEQUENCE` | Staged buttons with confirm dialog and log output | MEDIUM |
| `CMP-08 // EVENT_LOG` | Timestamped command log | LOW |
| `CMP-09 // COMMAND_TERMINAL` | Command input/output lines | LOW |

### Differentiators
- A CSS hexagonal grid and hazard stripes as reusable pattern components.
- Emergency mode toggle turns data red and speeds the scanline.
- MAGI votes animate to 承認 / 否定 consensus; launch sequence advances staging with a confirm dialog.

### Notes / anti-features
- No anime imagery (copyright); no fake Japanese strings - if kanji is used, pair it with a real English label.
- The compressed display type is the signature; keep body text legible.

---

## 15. `steampunk_ui` - Steampunk Instrument Console

**Concept:** A Victorian brass-and-copper instrument cabinet: needle gauges, lever bank, rotating gears, chronometer, pipe network, telegraph key, engraved plaques. Warm dark room, brass, patina.
**Palette direction:** `#2A211B` iron, `#B08D57` brass, `#7A4B2A` copper, `#2F5D5A` patina.
**Type:** Cinzel for engraved labels, IM Fell English for body, Share Tech Mono for readouts.
**Prompt outline:** "Generate a one page html mockup for a steampunk instrument console, consumer, preserve the brass-and-copper Victorian machinery with legible gauges…"

### Table Stakes

| Component | What it must do | Complexity |
|---|---|---|
| `CMP-01 // GAUGE_CLUSTER` | Pressure, temperature, vacuum, RPM needle gauges | MEDIUM |
| `CMP-02 // LEVER_BANK` | Toggle levers and an emergency release lever | MEDIUM |
| `CMP-03 // GEAR_MECHANISM` | Rotating gear SVG driven by lever state | MEDIUM |
| `CMP-04 // CHRONOMETER` | Roman-numeral clock at the live time | LOW |
| `CMP-05 // PIPE_NETWORK` | Pipes, valves, flow glow | HIGH |
| `CMP-06 // TELEGRAPH_KEY` | Morse key with dot/dash tape output | MEDIUM |
| `CMP-07 // ENGRAVED_PLAQUES` | Section nameplates as the design system | LOW |
| `CMP-08 // STEAM_VALVE` | Slider that raises pressure and shows a steam puff | LOW |

### Differentiators
- Levers drive gauge needles and gear rotation from one small state model.
- Telegraph key decodes short sequences into letters on the tape.
- Pressure release plays a CSS steam animation and drops the gauges.

### Notes / anti-features
- Avoid texture-image assets and bevel-everything slop; gradients + SVG are enough.
- Keep the ornament subordinate to legible readouts.

---

## 16. `art_deco_ui` - Art-Deco Editorial

**Concept:** An art-deco magazine/luxury-brand editorial page: ornamental hero frame, masthead, editorial grid, pull quotes, geometric gallery and a masthead footer. Black, cream, gold, deep green.
**Palette direction:** `#101010` black, `#F2E8D5` cream, `#C9A227` gold, `#1F3D2B` deep green.
**Type:** Marcellus / Poiret One display, Cormorant for body, a mono for issue metadata.
**Prompt angle:** "Generate a one page html mockup for an art-deco editorial magazine, consumer, lots of negative space, preserve the black-cream-gold geometric ornament…"

### Table Stakes

| Component | What it must do | Complexity |
|---|---|---|
| `CMP-01 // DECO_HERO` | Sunburst/chevron SVG frame, masthead, issue meta | MEDIUM |
| `CMP-02 // SECTION_NAV` | Ornamental tab bar | LOW |
| `CMP-03 // EDITORIAL_GRID` | Feature article + secondary cards | MEDIUM |
| `CMP-04 // ARTICLE_CARD` | Kicker, title, dek, byline, divider | LOW |
| `CMP-05 // PULL_QUOTE` | Large decorative quotation block | LOW |
| `CMP-06 // ORNAMENT_SET` | Reusable deco motifs: fan, diamond, chevron | LOW |
| `CMP-07 // GALLERY_CAROUSEL` | Geometric image-placeholder compositions | MEDIUM |
| `CMP-08 // MASTHEAD_FOOTER` | Monogram, columns, fine print | LOW |

### Differentiators
- Gold-foil gradient on headings via `background-clip: text`.
- Corner ornaments adapt per section; an issue switcher re-themes the page.
- The gallery composes geometric deco plates from CSS instead of photos.

### Notes / anti-features
- No stock photography; do not gild every surface - one gold accent hierarchy.

---

## 17. `abstract_brutalist_ui` - Abstract Brutalist (seed promotion)

**Concept:** A type-led abstract-brutalist poster site built from the teal-and-coral seed poster: oversized display type, hard colour blocks, marquee, manifesto and an index of experiments. This is the only theme with real reference material already in the repo.
**Palette direction (from the seed manifest):** `#2DBDB0` teal, `#FF7A5C` coral, `#F4EFE6` cream, `#1A1A1A` black.
**Type:** A heavy grotesque (Archivo Black / Space Grotesk) + a mono for metadata.
**Prompt angle:** already in the manifest as a reconstruction; rewrite it as the authored prompt when building and set `prompt_reconstructed: false`.

### Table Stakes

| Component | What it must do | Complexity |
|---|---|---|
| `CMP-01 // TYPE_LED_HERO` | Oversized display type with offset colour blocks | LOW |
| `CMP-02 // COLOR_BLOCK_GRID` | Asymmetric teal/coral/cream blocks | MEDIUM |
| `CMP-03 // MARQUEE_TICKER` | Scrolling text strip | LOW |
| `CMP-04 // MANIFESTO_SECTION` | Numbered principles | LOW |
| `CMP-05 // INDEX_LIST` | Works/experiments list with hover reveal | MEDIUM |
| `CMP-06 // HARD_EDGE_BUTTONS` | Block buttons with offset shadows | LOW |
| `CMP-07 // POSTER_CARD` | Mini poster compositions | MEDIUM |
| `CMP-08 // NAV_BAR` | Oversized brutalist nav links | LOW |

### Differentiators
- An interactive poster generator: clicking shuffles the block composition within a deterministic palette.
- Blocks are draggable.
- A poster detail opens in a modal with its "recipe" (grid, type, palette).

### Notes / anti-features
- No gradients, rounded corners or glassmorphism - that would contradict brutalism.
- The seed's density is `enterprise`; a type-led poster page reads consumer/editorial. Recommend revisiting to `consumer` at promotion, but keeping `enterprise` is defensible (decision for the author; it changes only the badge and filter).

---

# Feature Dependencies (overall)

```
planned-themes.json
    └──requires──> manifest helpers (ID_RE, normalisePath)
    └──requires──> validate.mjs integration (drain integrity)
    └──feeds─────> merged shelf model ──feeds──> root index.html shelf
                                     └──feeds──> upcoming.html (artifact registry)
                                                        └──requires──> reader (if it links markdown)

Each of the 17 mockups
    └──requires──> <theme>_ui/index.html (house format, data-component)
    └──requires──> <theme>_ui/README.md (house format, CMP list)
    └──requires──> mockups.json entry (live, pages, palette, prompt)
    └──requires──> themes.json entry (10 tokens + effects)
    └──enhances──> <theme>_ui/variants.html (auto-generated)
    └──enhances──> components.json / components.html (CMP records)
    └──enhances──> theme-preview.html (auto-included)
    └──enhances──> catalogue.json counts
    └──drains───> planned-themes.json entry

Promotion of one theme
    └──requires──> mockup + README + manifest + themes entry + planned removal
    └──requires──> validate --strict && generate (in one change set)
```

## Dependency Notes

- **All 17 themes share one promotion pipeline.** Build it once (the shelf phase), then each mockup is an instance. This is why the shelf should ship before or alongside the first mockups.
- **`themes.json` is a hard dependency of the theme preview:** a new theme without a token set fails `validate --strict` (`THEME-08` exact-set) and never reaches the preview.
- **The component index is downstream of README + hooks:** a mockup with `data-component` hooks but no matching README CMP rows shows up as `html-only` - honest but ugly. Write both in the same change.
- **`abstract_brutalist_ui` is special:** it already has a folder, reference and seed manifest entry. Promotion touches `mockups.json` (status/pages/tags/prompt/order), `themes.json`, `references/INDEX.md` (row status), and adds the README + mockup. No `git mv` needed.
- **The 16 new folders don't exist yet:** creating them is a normal `mkdir`; no history to preserve. The `git mv` constraint only matters if a mockup is later relocated.
- **`upcoming.html` artifact count:** today 26 artifacts (5 root + 21 variants). After v2.3: 6 root (including `upcoming.html`) + 38 variants = **44 artifacts**, all drift-checked by `generate --check`.
- **Byte baseline:** 17 new mockups are source, not generated; but `index.html`, `catalogue.json`, `components.json`, `components.html`, `theme-preview.html`, all 38 `variants.html` and `upcoming.html` are generated. Expect one final attributed re-record with both JSON envelopes changing (unlike v2.1/2.2) because the corpus actually grows.

---

# MVP Definition

### Launch With (v2.3)

- [x] `planned-themes.json` + merge + validation (drain integrity) - the shelf's foundation
- [x] Root shelf with concept cards, palette strips, status badges, legend, `#upcoming` anchor - the visible feature
- [x] Generated `upcoming.html` registered as an artifact - the milestone's named deliverable
- [x] Empty state on both surfaces - required because the shelf must outlive the 17
- [x] No-JS rendering - the repo's standing constraint
- [x] Promotion of `abstract_brutalist_ui` from seed to live (it is already referenced and has a poster)
- [x] 17 mockups, each: `index.html` with `data-component` hooks, house README, manifest entry, `themes.json` entry, regenerated variants
- [x] Regenerated artifacts + `validate --strict` + byte-baseline re-record + browser UAT

### Add After Validation (v1.x of the shelf)

- [ ] Per-concept `components` chips on `upcoming.html` - once the first mockup inventories exist (P2)
- [ ] Recently-shipped strip - once several themes have drained (P2)
- [ ] Progress meter - once counts exist (P2)
- [ ] `llms.txt` pointer to planned data - only if the planned file becomes a public surface (P2)

### Future Consideration (v2+)

- [ ] Public `planned.json` artifact - only if AI/tooling consumers need it; keep `catalogue.json` frozen for now (P3)
- [ ] Palette-driven mini compositions on cards - polish after the shelf works (P3)
- [ ] "Building" staged drafts - if the author wants a middle state exercised (P3)

---

# Feature Prioritization Matrix

## Shelf features

| Feature | User Value | Implementation Cost | Priority |
|---|---|---|---|
| Planned data source + merge | HIGH | MEDIUM | P1 |
| Root shelf + concept cards + palettes | HIGH | LOW | P1 |
| Status labels + legend | HIGH | LOW | P1 |
| `upcoming.html` generated artifact | HIGH | MEDIUM | P1 |
| Empty state | HIGH (post-drain) | LOW | P1 |
| Deep links (`#upcoming`, per-item ids) | HIGH | LOW | P1 |
| No-JS rendering | HIGH | LOW | P1 |
| Drain integrity validation | HIGH | MEDIUM | P1 |
| Promotion workflow documentation | HIGH | LOW | P1 |
| Components chips per concept | MEDIUM | MEDIUM | P2 |
| Recently-shipped strip | MEDIUM | MEDIUM | P2 |
| Progress meter | LOW | LOW | P2 |
| `llms.txt` pointer | LOW | LOW | P2 |
| Public planned JSON | LOW | MEDIUM | P3 |

## Theme mockups (all 17 are P1 for the milestone; rank below is *build order by risk*, not value)

| Theme | Value | Cost | Build order |
|---|---|---|---|
| `submarine_sonar_ui` | HIGH | HIGH | 1 (canvas/animation pattern shared with 6) |
| `icu_monitor_ui` | HIGH | HIGH | 2 (waveform pattern) |
| `air_traffic_ui` | HIGH | HIGH | 3 (scope + selection linking) |
| `trading_terminal_ui` | HIGH | HIGH | 4 (dense panels + tick loop) |
| `mission_control_ui` | HIGH | HIGH | 5 (poll state machine) |
| `nuclear_control_ui` | HIGH | HIGH | 6 (multi-panel instrument cluster) |
| `system7_ui` | HIGH | HIGH | 7 (windowing interactions) |
| `drum_machine_ui` | HIGH | MEDIUM | 8 (grid state machine) |
| `synth_hardware_ui` | HIGH | MEDIUM | 9 (knob primitives) |
| `evangelion_ui` | HIGH | MEDIUM | 10 |
| `watchmaker_ui` | HIGH | MEDIUM | 11 |
| `steampunk_ui` | HIGH | MEDIUM | 12 |
| `abstract_brutalist_ui` | HIGH | MEDIUM | 13 (seed promotion, real reference) |
| `art_deco_ui` | HIGH | LOW-MEDIUM | 14 |
| `botanical_ui` | HIGH | LOW-MEDIUM | 15 |
| `bookshop_ui` | HIGH | LOW-MEDIUM | 16 |
| `coffee_bar_ui` | HIGH | LOW-MEDIUM | 17 |

**Rationale for the order:** the six HIGH instrument consoles share animation/state techniques; proving them first de-risks the batch. Consumer themes last because they are cheap to finish and give the milestone a tail of quick wins. Any order works - the table exists to make the risk visible.

---

# Competitor Feature Analysis

## Upcoming shelf

| Feature | USWDS status page | Carbon roadmap | Catppuccin ports | Our approach |
|---|---|---|---|---|
| Status vocabulary | 4 stages + sub-stages, defined on a lifecycle page | Progress glyphs per item | Maintenance status per port | 3 words (`Planned`/`Seeded`/`Building`) + one-line legend |
| Where planned items live | One status table, links to discussion/issue/PR | Roadmap grouped by theme | One ports registry | `planned-themes.json` + merged seed, rendered on root and `upcoming.html` |
| Dates | None | Quarters | None | None |
| Empty state | n/a (always items) | n/a | n/a | Permanent, honest, points at the grid |
| Deep links | Per-status table rows | Per-item issue links | Per-port sections | `#upcoming`, `#<id>` |
| Vote/notify | Proposal discussions | None | None | **None** - no backend |

## Theme mockups

There is no direct competitor for "17 hand-made single-file mockups"; the relevant reference is the repo's own 21 living themes. Each inventory above follows their house grammar (`CMP-0N // NAME`, one concern per block) and their prompt formula. Where a real product exists (Bloomberg, NASA MCC, ATC scope, ICU monitor, TR-808, System 7), the mockup borrows the *information architecture*, never the brand assets.

---

# Sources

- **Repo evidence (HIGH):** `.planning/PROJECT.md` (v2.3 milestone, constraints), `mockups.json` (21 live + 1 seed, densities, palettes, statuses), `themes.json` (21 themes, 10-token sets, effect families), `scripts/lib/manifest.mjs` (STATUSES `live|draft|seed`, conditional page rules), `scripts/lib/artifacts.mjs` (artifact registry, root generated names, orphan scan), `scripts/lib/render.mjs` (root catalogue structure, seed note, viewer, cards, noscript), `gundam_ui/README.md` + `gundam_ui/index.html` (house README format, `data-component` hooks), `references/INDEX.md` (seed/parked semantics), `.planning/MILESTONES.md` / `ROADMAP.md` (artifact counts, byte-baseline practice)
- **USWDS component status + lifecycle (HIGH):** https://designsystem.digital.gov/components/status · https://designsystem.digital.gov/components/lifecycle
- **Carbon roadmap (HIGH):** https://github.com/carbon-design-system/roadmap
- **MOJ Design System roadmap (HIGH):** https://design-patterns.service.justice.gov.uk/roadmap
- **Catppuccin ports registry (HIGH):** https://github.com/catppuccin/catppuccin
- **shadcn/ui third-party roadmap (MEDIUM):** https://www.shadcnui-blocks.com/roadmap
- **Public roadmap practice surveys (MEDIUM):** WishKit https://www.wishkit.io/blog/public-roadmap-examples · Theodore https://www.theodorehq.com/docket/blog/posts/public-roadmap-examples · Featul transparency report https://www.featul.com/blog/public-roadmap-transparency-report-2026
- **Submarine sonar displays (MEDIUM):** Smithsonian sonar room https://americanhistory.si.edu/subs/operating/sonar · TWZ sonarman account https://www.twz.com/35603/veteran-submariner-on-how-sonar-crews-tirelessly-hunt-enemies-they-cant-even-see · waterfall/BTR research https://pmc.ncbi.nlm.nih.gov/articles/PMC12586769
- **NASA mission control (MEDIUM):** NASA MCC 360 tour https://www3.nasa.gov/specials/mcc360 · BBC Future history https://www.bbc.com/future/article/20260327-from-mercury-to-artemis-the-evolution-of-mission-control
- **ICU monitor layout (MEDIUM):** monitor reading guide https://med-linket-corp.com/blogs/news/how-to-read-a-hospital-monitor-and-interpret-key-parameters · Mindray operator manual (alarm limits, waveform colours) https://www.mindray.com/content/dam/xpace/en_us/service-and-support/training-and-education/resource--library/technical--documents/operators-manuals-1/legacy/h-tcn14-fz007-f-001-t1-operator-manual-(fda).pdf
- **TR-808 controls (MEDIUM):** Roland TR-808 manual excerpts https://www.rolandcloud.com/getattachment/29827606-079c-4cf0-9777-e81ef9769868/TR-808-Manual-E.pdf · Lexicon guide https://www.lexiconmagazine.com/guide/the-tr-808
- **ATC workstation (MEDIUM):** FAA human factors report (data blocks, strips) https://libraryonline.erau.edu/online-full-text/faa-aviation-medicine-reports/AM02-02.pdf · TSB report (conflict alert) https://www.tsb.gc.ca/sites/default/files/rapports-reports/aviation/A12O0030/eng/a12o0030.pdf
- **System 7 interface (HIGH):** Macintosh Human Interface Guidelines 1992 https://vintageapple.org/inside_r/pdf/Human_Interface_Guidelines_1992.pdf · system7.css https://system7.style
- **NERV/MAGI aesthetic (MEDIUM):** https://github.com/JimmyToluene/magi-terminal · https://github.com/TheGreatGildo/nerv-ui
- **Bloomberg terminal grammar (MEDIUM):** https://interfacelineage.com/bloomberg-terminal-1982 · https://designbycurio.com/learn/bloomberg-terminal-green · Bloomberg getting-started guide https://data.bloomberglp.com/professional/sites/10/Getting-Started-Guide-for-Students-English.pdf

---

*Feature research for: kracked_designs v2.3 Theme Expansion*
*Researched: 2026-12-10*
