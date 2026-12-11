# kracked_designs

**A curated, versioned catalogue of single-file HTML UI mockups — each one a
moodboard-to-interface experiment, with the prompt that produced it, the visual
and material translation it performs, and its isolated UI components written
down beside it.**

Every entry is one `.html` file. Open it in a browser and it works: no build
step, no framework, no dependencies beyond a Tailwind CDN tag and Google Fonts.
The repo is organised one theme per folder, and every folder is its own
documented design language.

**Live catalogue:** <https://c-fu.github.io/kracked_designs/>

**Machine-readable index:** [components.html](components.html) is the browsable component index; [components.json](components.json) is the same index as JSON.

---

## Why this exists

I design interfaces by show-and-tell. Each mockup here started as a reference —
a film still, a moodboard, a product photograph, a piece of hardware — and
became a working interface in a single generation. Collecting them in one place
does three things:

1. **It records the prompt.** A mockup without its prompt is a picture. With it,
   it's a recipe.
2. **It makes the translation legible.** *Which* part of the reference became
   *what* in the UI — the rules behind every colour and material choice.
3. **It isolates the components.** Each mockup is broken into addressable parts
   so the pieces can be lifted out and reused — by a person, or as reference
   material for an AI.

That last point is why every folder follows the same structure. A folder is not
just a mockup; it is a small, self-describing design system.

---

## How to read a folder

```
cyberpunk_ui/
├── index.html          ← the mockup, self-contained
├── references/         ← the reference material it was built from
└── README.md           ← the design language, the prompt, the translation
```

Each `README.md` has the same seven sections in the same order:

| Section | What it answers |
|---|---|
| **Original Prompt** | The exact words that produced this mockup, or a clearly-flagged reconstruction. |
| **Design Language & System** | Colour tokens with hex values, the type stack, density, and materials. |
| **Visual & Material Translation** | A three-column table: *Reference Element → Visual/Material Attribute → UI System Translation*. |
| **Key Features & Isolated UI Components** | Numbered components, each addressable on its own. |
| **Reference Material** | The images and clips the design came from. |
| **Files** | What is actually in the folder. |
| **Notes** | Caveats, variants, and things worth knowing before reuse. |

---

## The prompt formula

Every mockup here came from a prompt shaped like this. It is worth writing out
explicitly, because the phrases are doing real work — each one maps to a
decision the model (or a designer) has to make, and stripping one changes the
output in a predictable way.

> *Generate a one page html mockup for **\<subject\>**, **\<density\>**, **\<preserve what\>**, with **\<interactivity\>**, and **clear separation between UI components for AI reference**.*

The formula can be assembled by the zero-dependency helper `node scripts/prompt.mjs`:

```bash
node scripts/prompt.mjs --subject "a sleep tracker" --density consumer
Generate a one page html mockup for a sleep tracker, whether it's personal/consumer/home (lots of negative space) or enterprise. Preserve colour/style/everything else necessary to show UI components. Have some interactivity, and clear separation between UI components for AI reference.
```

### The phrases and what they do

| Phrase | Effect | Example |
|---|---|---|
| **"a one page html mockup"** | Constrains the output to a single self-contained file — no routing, no build, no assets beyond CDN. Everything ships as one artefact. | every theme |
| **"for a \<subject\>, not enterprise"** | Tells it who the screen is for. A *home* inventory is calm and personal; an *enterprise* one is dense and procedural. The word "not" is doing the work. | `gundam_ui` — *"an inventory web app for homes, not enterprise"* |
| **"lots of negative space"** | Consumer / personal / home. Generous vertical rhythm, airy padding, components that read as separate objects rather than one packed surface. | `gundam_ui`, `appliance_ui`, `yumeroom_ui` |
| **absence of "negative space"** | Enterprise. Packed, information-first, no air wasted — every pixel carries a readout. | `financial_audit_ui`, `stratcom_ui`, `telemetry_rack_ui` |
| **"preserve color, style, and everything else necessary"** | Anchors the output to the reference's palette and material rather than the model's defaults. This is what stops it from producing "generic dark dashboard". | `gundam_ui`, `harry_potter_moodboard_ui` |
| **"take great care in the strong colors, box design, font style"** | When the reference *is* the whole point, this names the three things not to soften. Prevents washed-out mid-tones and generic sans-serif. | `first_order_ui` |
| **"have some interactivity"** | The mockup must actually respond: toggles, tabs, hover states, live readouts. A static screenshot is not the deliverable. | `metro_ui`, `gundam_ui` |
| **"clear separation between UI components"** | The core constraint. Panels, buttons, tables and readouts get their own boundaries so they can be isolated later. | every theme |
| **"for AI reference"** | Changes the *kind* of separation: components are named, described and independently addressable — documentation, not just layout. | every theme |
| **"dark version … and light version"** | Requests paired builds of the same design, to prove the system holds in both. | `cyberpunk_ui` / `cyberpunk_light_ui`; `first_order_ui` (`first_order_ui/bridge-console.html`) |
| **"splits the elements into typical UI components — buttons, boxes, etc. preserve the component's interactivity"** | A second pass over an existing mockup whose only job is to extract the parts. Produces a component kit, not a page. | `first_order_ui` (`first_order_ui/index.html`), `wipeout_ui` (`wipeout_ui/design-system-reference.html`) |
| **"This is my moodboard. … conveys the feeling like one would get from this moodboard"** | Switches from instruction-following to atmosphere-matching. The reference supplies a feeling, not a spec. | `harry_potter_moodboard_ui`, `shoes_ui` |
| **"These are reference images of part of a \<thing\>"** | The reference is a *fragment* — a texture, a detail — and must be extrapolated into a whole interface. | `shoes_ui` — a shoe surface becoming a band landing page |

### The two dials

Most of the variation between themes comes from two dials:

- **Density** — `consumer` (negative space, calm, personal) or `enterprise`
  (packed, procedural, no air). Set by the subject, and by the *presence* of
  "lots of negative space".
- **Fidelity to the reference** — from *"conveys the feeling"* (loose) to
  *"take great care in the strong colors, box design, font style"* (strict).

A theme's `density` and its `tags` are recorded in `mockups.json`, so the
catalogue can be filtered along both dials.

---

## Themes

| Theme | Density | What it is |
|---|---|---|
| [`abstract_brutalist_ui`](abstract_brutalist_ui/) | consumer | Abstract brutalist editorial poster — teal-and-coral geometry on warm paper |
| [`air_traffic_ui`](air_traffic_ui/) | enterprise | En-route ATC radar scope — flight strips, conflict alerts, clearance line |
| [`appliance_ui`](appliance_ui/) | consumer | Dieter-Rams appliance catalogue — honest grey, restrained orange |
| [`art_deco_ui`](art_deco_ui/) | consumer | Gatsby-era editorial magazine — deco nav, gallery carousel, masthead |
| [`blueprint_cad_ui`](blueprint_cad_ui/) | enterprise | Architectural blueprint spec sheet — cyan line-work on navy |
| [`bookshop_ui`](bookshop_ui/) | consumer | Independent bookshop storefront — typographic book wall, basket, events |
| [`botanical_ui`](botanical_ui/) | consumer | Plant-care companion dashboard — collection grid, watering calendar, nursery |
| [`coffee_bar_ui`](coffee_bar_ui/) | consumer | Coffee-bar ordering counter — menu board, customization sheet, order rail |
| [`cyberpunk_light_ui`](cyberpunk_light_ui/) | enterprise | Light-mode cyberpunk HUD — magenta on bone |
| [`cyberpunk_ui`](cyberpunk_ui/) | enterprise | Cyberpunk inventory HUD — neon yellow and violet on near-black |
| [`drum_machine_ui`](drum_machine_ui/) | enterprise | TR-style drum machine — 12-voice sequencer grid, transport, pads (simulated) |
| [`evangelion_ui`](evangelion_ui/) | enterprise | NERV MAGI command console — hazard banner, vote triad, launch sequence |
| [`executive_briefing_ui`](executive_briefing_ui/) | enterprise | Warm editorial hardware briefing — serif report typography |
| [`financial_audit_ui`](financial_audit_ui/) | enterprise | Brutalist forensic audit ledger — black, white, hazard yellow |
| [`first_order_ui`](first_order_ui/) | enterprise | Star Wars Empire / First Order console kit and bridge console |
| [`gundam_ui`](gundam_ui/) | consumer | Household inventory as mechanical line-art schematics |
| [`harry_potter_moodboard_ui`](harry_potter_moodboard_ui/) | consumer | Gothic old-English resume and portfolio |
| [`icu_monitor_ui`](icu_monitor_ui/) | enterprise | Bedside ICU multiparameter monitor — waveforms, vitals, alarm limits |
| [`imperial_ui`](imperial_ui/) | enterprise | Imperial bridge tactical console — crimson CRT, teal vectors |
| [`irix_ui`](irix_ui/) | enterprise | SGI IRIX 6.5 4Dwm workstation desktop |
| [`metro_ui`](metro_ui/) | consumer | Microsoft Metro personal branding portfolio |
| [`mission_control_ui`](mission_control_ui/) | enterprise | NASA-style flight control room — ground track, GO/NO-GO poll, annunciators |
| [`nuclear_control_ui`](nuclear_control_ui/) | enterprise | Nuclear reactor control room — beige instrument cabinet, core mimic, SCRAM |
| [`plc_hmi_ui`](plc_hmi_ui/) | enterprise | Japanese industrial PLC factory HMI |
| [`rackmount_ui`](rackmount_ui/) | enterprise | Tactile 4U rackmount hardware front panel |
| [`shoes_ui`](shoes_ui/) | consumer | Footwear-texture band landing page |
| [`steampunk_ui`](steampunk_ui/) | consumer | Victorian instrument cabinet — needle gauges, gear train, telegraph key |
| [`stratcom_ui`](stratcom_ui/) | enterprise | Strategic defence SCADA command console |
| [`submarine_sonar_ui`](submarine_sonar_ui/) | enterprise | Submarine sonar room console — phosphor scope, waterfall, contact track |
| [`synth_hardware_ui`](synth_hardware_ui/) | enterprise | Analogue polysynth front panel — patch bay, oscilloscope, 25-key keyboard (simulated) |
| [`system7_ui`](system7_ui/) | consumer | Classic Macintosh System 7 desktop — draggable Finder windows, menus, alerts |
| [`tape_deck_ui`](tape_deck_ui/) | enterprise | Analog mastering tape deck simulator |
| [`teenage_engineering_ui`](teenage_engineering_ui/) | enterprise | Weather telemetry relay platform |
| [`telemetry_rack_ui`](telemetry_rack_ui/) | enterprise | Phosphor-green CRT terminal rack |
| [`trading_terminal_ui`](trading_terminal_ui/) | enterprise | Trading workstation — ladder, candlestick chart, order ticket (simulated) |
| [`watchmaker_ui`](watchmaker_ui/) | consumer | Watchmaker's atelier and shop — exploded movement, regulation bench, parts catalogue |
| [`wipeout_ui`](wipeout_ui/) | enterprise | WipEout AGRC telemetry console, light / dark / kit |
| [`yumeroom_ui`](yumeroom_ui/) | consumer | Y2K bedroom sleep tracker, isolated components |

Every folder in the table above is a live theme. The *seed* status — a theme
that exists only as reference material before its mockup is built — is still
supported by the manifest, but no seed remains: `abstract_brutalist_ui` was
promoted to a live theme in v2.3. Shared reference material lives in
[`references/INDEX.md`](references/INDEX.md).

---

## Repository layout

```
/
├── index.html            ← the catalogue (GitHub Pages landing page)
├── mockups.json          ← the manifest: every theme, page, palette and prompt
├── <subject>_ui/         ← one theme per folder; index.html is the mockup
│   ├── index.html
│   ├── references/
│   └── README.md
├── references/           ← shared reference material, seeds and the index
└── scripts/              ← zero-dependency Node tooling
```

**Rules the tree keeps:**

- One theme, one lowercase `<subject>_ui/` folder. Variants of a theme are
  sibling pages inside it (`appliance_ui/index.html`,
  `wipeout_ui/dark-mode.html`), never a second folder.
- No `.html` at the repo root.
- A mockup is never edited for aesthetics. Files move; they do not get
  redesigned.

## Tooling

Nothing to install — stock Node.js, no `npm install`.

```
node scripts/catalog.mjs validate          # check the tree
node scripts/catalog.mjs validate --strict # warnings are errors too
node scripts/reorganize.mjs                # dry-run the move table
node --test scripts/lib/                   # unit tests
```

`validate` enforces the rules above: folder naming, one manifest entry per
folder, references resolving on disk, self-contained pages, and the house-format
README (a missing section or a prompt mislabelled as verbatim fails the build).

## Publishing

The site is GitHub Pages served **from the `master` branch, `/(root)`** — no build
step, no CI. The committed `.nojekyll` stops Jekyll from processing the tree, so the
mockups are served byte-for-byte. Every link in the generated catalogue is relative,
which is what lets it work at the project subpath
`https://c-fu.github.io/kracked_designs/` without edits.

Two one-time settings, in **Settings → Pages** and **Settings → General**:

1. Default branch → `master`.
2. Pages source → *Deploy from a branch* → `master` / `(root)`.

Then, whenever the manifest or a mockup changes:

```
node scripts/catalog.mjs generate     # rewrite index.html
node scripts/catalog.mjs validate --strict
git add -A && git commit -m "…"
git push origin master
```

Note that `.planning/` is served publicly as well — it is an open, by-design record
of how the catalogue was built.

## A note on provenance

Twenty-two prompts are quoted verbatim, as the author wrote them. The other sixteen
were reconstructed from each mockup's code and palette, and every one of those
READMEs carries an explicit warning saying so. If a prompt is not marked
reconstructed, it is the real thing.

## Licence

MIT — see [LICENSE](LICENSE).
