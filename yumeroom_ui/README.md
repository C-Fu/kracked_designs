# YumeRoom 2000 - Sleep Tracker Isolated UI Components

A Y2K bedroom sleep tracker where every widget is a toy-shaped object - a hologram flip phone, a CRT hypnogram, a boombox, a wall calendar - each one individually addressable as a UI component.

---

## Original Prompt

> Create an interactive HTML mockup of a Y2K bedroom themed sleep tracker. Make every widget a physically shaped everyday object from a late-90s teen bedroom - flip phone, CRT television, boombox, wall calendar, notebook - sitting on a pastel illustrated room background, and expose each one as an isolated UI component with a data-ui-component attribute and an AI blueprint mode that outlines them.

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

Two sibling pages: `index.html` is the component catalogue with the AI Blueprint mode, and `full-mockup.html` is the complete illustrated bedroom that frames the same widgets in a room scene.

---

## Design Language & System

The design premise is 'the dashboard is a bedroom'. Instead of cards on a grid, each reading has a house: the sleep score is projected from a holographic flip phone, the night's hypnogram runs on a CRT television, the soundscape plays from a boombox, the streak lives on a wall calendar, and the journal is a lined notebook on a kotatsu. The pages split that idea deliberately: `index.html` strips the scenery and mounts the objects on a clean cream (or midnight) studio canvas so each one can be read in isolation, while `full-mockup.html` puts the same objects back in the illustrated room. The component page is therefore a showroom for the bedroom, not the bedroom itself.

The visual grammar is Y2K consumer electronics filtered through kawaii stationery. Outlines are ink-dark (#231718) and consistent at 2-3px, which makes every shape read as a sticker or a cartoon object. Fills are flat pastels with a single darker shade per object, no gradients except the holo cards, and a comic-style hard offset shadow (box-shadow with no blur) replaces soft depth. The result is closer to a printed magazine crossword page than to a software product.

The colour system is warm and limited: cream paper (#F6F2EC / #FDF6E9) as the substrate, sakura pink (#FF87AB) and soft pink (#FBD0DC) for the heroine widgets, and holo cyan (#45E3FF) plus mint (#5EEAD4) reserved for anything 'digital' - the phone screen, the scanlines, the AI blueprint outlines. Neon lime (#6BFF6B) and butter yellow (#FBE266) act as highlight stickers. Crucially, ink and paper are the only near-black and near-white, so the page never reads as a dark UI.

There is a second, unusual layer: a machine-readable one. Each widget carries a data-ui-component attribute, and a toggle (AI Blueprint Mode) outlines every one of them in dashed cyan and shows a spec badge. The mockup is therefore both an illustration and a labelled component library, which is the stated purpose of this repository.

### Colour Tokens

| Token | Hex | Used for |
| :--- | :--- | :--- |
| Canvas Cream | `#F6F2EC` | page substrate behind the illustrated room; paper surfaces and notebook pages |
| Ink | `#231718` | every outline, body text and sticker border; the 2-3px cartoon line weight that unifies the page |
| Sakura | `#FF87AB` | hero pink for the sleep score card, calendar highlights and the flip phone shell |
| Soft Pink | `#FBD0DC` | secondary pink fills and the CRT bezel accents; the quieter half of the pink pair |
| Holo Cyan | `#45E3FF` | the flip phone hologram screen, scanline overlays and AI blueprint outlines |
| Mint | `#5EEAD4` | digital secondary: environment control readouts and cool status chips |
| Butter | `#FBE266` | sticker highlights, the boombox grille and attention dots on the calendar |

### Type

Three faces with distinct roles. Fredoka (500/600/700) is the rounded geometric display face: anything that should feel like plastic moulding - score numbers, section titles, phone-screen UI. Patrick Hand supplies the hand-sketched voice for the notebook, the calendar annotations and the room labels, which is what sells the 'teen's bedroom' fiction. Space Mono (400/700) handles everything digital: time stamps, hypnogram axes, environment values and the AI spec badges. Rounded display plus handwriting plus mono is the whole Y2K interface vocabulary in three fonts.

### Density & Materials

Density is consumer here, not enterprise: a handful of large objects with generous internal padding and a lot of decorative room detail behind them. The decoration carries real information - window light, blinds, lamp warmth and sticker glow are all live CSS variables that the environment controls change, so the scenery is part of the interaction model rather than wallpaper.

Materials are illustrated, not simulated. Plastic is a flat fill with an ink outline and a hard offset shadow; glass is a cyan-to-transparent gradient plus an animated .holo-scanlines overlay; paper is a lined background on cream; CRT is a dark screen inside a silver bezel with a faint glare band. Small physical gags - a spinning electric-fan animation at low/high/stopped speeds, neon stickers whose glow opacity is slider-driven - do the rest of the work.

---

## Visual & Material Translation

| Reference Element | Visual / Material Attribute | UI System Translation |
| :--- | :--- | :--- |
| **Flip phone as score display** | A sleep score on a phone that models its own hologram | The .holo-phone-card holds the score on a cyan holo screen, the whole card floating with a 3.6s holo-float animation and scanlines running over the display |
| **CRT television as hypnogram** | The night's sleep-stage graph is a TV broadcast | A .crt-monitor-glass screen inside a silver bezel renders the stage bars; hovering a stage highlights it and reports the time range and duration |
| **Boombox as soundscape player** | Ambient audio is a stereo in the corner | A boombox widget with track buttons per soundscape; selecting a track starts a WebAudio noise/chime synthesis graph rather than audio files |
| **Wall calendar as streak** | A habit streak is marked on paper | A calendar grid drawn as a wall object with butter-yellow dots on kept nights, styled like a physical page rather than a data widget |
| **Notebook as journal** | Sleep notes are handwritten | A .lined-notebook surface in Patrick Hand on cream, so entries look written rather than typed |
| **Sticker sheet as alert system** | Kids stick glossies on their furniture | Neon stickers with an opacity-driven glow; a slider sets --sticker-glow-opacity between 0 and 1 |
| **Manga panel card** | Speech-bubble panels carry secondary content | The .manga-card variant with a pink or CRT face and an ink speech-tail outline, used for tips and side notes |
| **Room lighting as theme** | The room's mood sets the whole page's colour temperature | Desk lamp, blinds and darkness are CSS variables on the document root, driven by toggles and range sliders, and presets re-set all of them at once |

---

## Key Features & Isolated UI Components

Each row is individually addressable: the identifier names the region of the page, not just a style.

| ID | Component | What it is |
| :--- | :--- | :--- |
| `CMP-01` | **Studio Header Bar** | The data-ui-component=bedroom-header-bar row: navigation, a rabbit wall-clock SVG timepiece, the Clean Paper / Midnight Studio surface switcher, the status text and the AI Blueprint toggle. |
| `CMP-02` | **Holo Flip Phone (UI-01)** | The sleep-score hologram: a flip-phone shell with a cyan holo screen showing the score, plus the AI spec badge that appears in blueprint mode. |
| `CMP-03` | **Environment Controls (UI-02)** | The lamp, blinds, sticker-glow and fan controls, including .y2k-slider range inputs that write CSS variables to the document root. |
| `CMP-04` | **CRT Sleep Cycles Monitor (UI-03)** | The hypnogram on a CRT screen: stage bars for the selected night, hover crosshair, and stage filter buttons that isolate one sleep stage. |
| `CMP-05` | **Boombox Soundscape Player (UI-04)** | The stereo with one button per soundscape track; each button starts a WebAudio noise and chime synth and shows the active track. |
| `CMP-06` | **Weekly Calendar Streak (UI-05)** | The wall calendar with day cells, kept-night dots and the running streak count drawn in notebook hand. |
| `CMP-07` | **Kotatsu Journal Log (UI-06)** | The lined-notebook journal on the kotatsu with handwritten-style entries and the room's paper texture. |
| `CMP-08` | **Sleep Stage Filters** | Stage filter buttons (ALL / REM / DEEP and the remaining stages) above the CRT monitor; highlightSleepStage() re-renders the hypnogram to isolate the chosen stage. |
| `CMP-09` | **AI Blueprint Mode** | body.ai-blueprint-active outlines every data-ui-component in 3px dashed cyan and reveals .ai-spec-badge labels, turning the mockup into an annotated component map. |
| `CMP-10` | **Manga Card & Neon Sticker** | Reusable .manga-card (pink or CRT panel with a speech tail) and .neon-sticker (glow-driven glossy badge) primitives used throughout the room. |
| `CMP-11` | **Electric Fan** | A desk fan whose blades run at .fan-spinning-low, .fan-spinning-high or .fan-stopped, giving the room a live mechanical element. |
| `CMP-12` | **Ink Button** | The .ink-btn control: a bordered paper button with a hard 5px 6px offset shadow that presses toward the page on click, matching the .manga-card treatment. |

---

## Reference Material

- `yumeroom_ui/references/y2k-bedroom.jpg` — Y2K bedroom moodboard used as the room styling reference.
- `yumeroom_ui/references/y2k-bedroom-source.jpg` — Source copy of the bedroom reference kept alongside the moodboard export.

---

## Files

- `index.html` — The isolated studio canvas: the header row and the data-ui-component widgets (sleep score hologram, environment controls, CRT monitor, boombox, calendar, journal), the paper/midnight surface switch, AI Blueprint mode, WebAudio tracks and the hypnogram renderer.
- `full-mockup.html` — The full illustrated bedroom: .bedroom-backdrop walls, sunset window and skyline, venetian blinds overlay, desk-lamp glow and room-darkness layers, with the widgets arranged in left/centre/right columns and Sunset Dusk / Midnight room presets.

---

## Notes

- The folder ships two pages. `index.html` is the isolatable-component view; `full-mockup.html` is the complete room, so the component order and some widget markup differ between the two.
- The AI Blueprint toggle is the only mechanism in the repo that exposes component boundaries at runtime; it is a working demonstration of the catalogue's own contract, not decoration.
- All soundscape audio is synthesised at runtime with WebAudio - there are no audio files in the folder, so a silent page on first load is expected until a track button is pressed.
- The `references/` pair are near-duplicates of the same source image; they are kept as the moodboard export and its source.
