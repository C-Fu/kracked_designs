# The Velvet Arcana

A single-page tarot parlour: a velvet header with a moon-phase chip and a "New reading" reset; a face-down deck of the 22 major arcana with Shuffle and Draw; a three-card Past-Present-Future spread whose cards flip from back to face and can be selected; a card detail panel with keywords, element, astrological correspondence and the current orientation's meaning; a per-card reversal toggle; a composed reading summary with a copy action; a moon ephemeris with an inline SVG phase disc, illumination percentage and zodiac sign; a saved-reading journal that can reopen or remove entries; an elemental-balance chart; and ritual controls for candlelight, clearing the spread and a reduced-motion note. Every control is a real HTML control with keyboard semantics; all state lives in page memory and the readings are for atmosphere, not divination advice.

---

## Original Prompt

> "Generate a tarot parlour reading app as one self-contained HTML page: a shuffled major-arcana deck, a three-card past-present-future spread with flip animation, a card detail panel with upright and reversed meanings, a reversal toggle, a composed reading summary, a moon ephemeris, an elemental-balance chart and a saved-reading journal, on midnight velvet with antique-gold and orchid accents, with clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is a candle-lit parlour at midnight: a deep velvet ground, a slightly lifted velvet room for panels, and antique gold reserved for names, numerals and the active edge. Orchid is the second voice - selection rings, the reversal state and the orientation label - so the two accents never compete for the same meaning. Panels are soft-cornered cards with a warm shadow and a single hairline border; the spread is the visual anchor, with physical card proportions, a real 3D flip and a reversed card turned upside down inside its frame. Meaning is never carried by colour alone: orientation is written on the card face and in the detail panel, the reversal control carries `aria-pressed`, the deck count is a number, and every elemental bar has a written count beside it. All state lives in page memory: the mockup never reaches outside its own document.

### Colour Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#120a1c` | Midnight velvet: page ground and the dark well behind the deck and spread slots. |
| `surface` | `#1d1230` | Velvet room: every panel, the header and the reading surfaces. |
| `border` | `#7a64a0` | Veil violet: panel outlines, slot dashes, control borders, tag pills. |
| `text` | `#efe6ff` | Candle light: headings, card names, prose and values. |
| `textMuted` | `#a99ac2` | Smoke: captions, metadata, slot labels, secondary copy and empty-state text. |
| `accent` | `#e0b64f` | Antique gold: wordmark rule, numerals, moon disc, active slot border, primary button. |
| `accentAlt` | `#c86bd6` | Orchid: focus rings, selection ring, reversal state, orientation labels, ornamental sigils. |
| `radius` | `8px` | Soft velvet corners on panels, slots and controls. |
| `fontSans` | `"Cormorant Garamond", Georgia, serif` | The parlour voice: headings, card names, prose and summary. |
| `fontMono` | `"Courier Prime", Consolas, monospace` | Numerals, labels, timestamps, counts and every micro-caption. |

In-page non-token colours: a deeper velvet `#0b0612` for wells and card backs, a raised velvet room `#241638` for controls, a dim gilt alpha for dashed rules, a dim orchid alpha for selection glow, a wax red `#a33b3b` for the fire gradient, a smoke alpha for the card-back pattern and a shadow ink alpha for panel depth. These are local CSS details, not theme tokens. The elemental fills use four local gradients (fire, water, air, earth) that are always paired with a written element name and count.

### Type

Two Google Fonts families: Cormorant Garamond at 400/600/700 - with an italic 400 - carries the wordmark, panel headings, card names, the summary and all prose; Courier Prime at 400/700 carries numerals, slot labels, tags, counts, timestamps and button text. Sizes run 9-11px for mono micro-labels, 14-17px for body and card faces, 19-28px for panel and page headings, and 30px for the deck count and illumination figure; nothing is smaller than 9px.

### Density & Materials

Consumer density with a parlour's breathing room: a two-column table on desktop that stacks to one column below 900px, a three-slot spread that stays side by side down to 320px, and a max-width 1280px room. The materials are midnight velvet, antique-gold foil, orchid silk, candle wax and smoke. The theme's effect vector is `box { style: soft, corner: rounded }`, `grain { noise: 0.05, vignette: 0.18 }` and `motion { kind: pulse, intensity: 0.1 }`; the in-page micro-motion (card flip, bar easing, button lift) is disabled under `prefers-reduced-motion`.

---

## Visual & Material Translation

| Tarot element | Visual attribute | UI translation |
| :--- | :--- | :--- |
| Velvet reading cloth | Deep midnight nap with a warm shadow | The page ground and panel surfaces: dark velvet with a soft vignette and a single gilt hairline per panel. |
| Card back | A patterned reverse with a central sigil | Face-down deck buttons with a diagonal smoke pattern and a four-point star ornament; each one draws the next card. |
| The spread on the table | Three positions laid left to right | Labelled Past, Present and Future slots with dashed empties, a 3D flip on draw and selectable faces. |
| A card in the hand | Face, numeral and suit ornament | The card-detail panel: numeral, name, keywords, element, astrological correspondence and the orientation's meaning. |
| The reader's reversal | A card turned the other way | The reversal toggle (`aria-pressed`): the card face and its meaning both turn upside down. |
| The reading book | Composed prose in an italic hand | The reading summary: one paragraph built from the drawn cards and orientations, with a copy action. |
| Lunar almanac | A phase disc and a table of figures | The moon ephemeris: an inline SVG phase path, illumination percentage, phase name and zodiac sign. |
| The parlour journal | Dated entries in a ribboned book | Saved readings with timestamp, card list, Reopen and Remove, plus an honest empty state. |
| Elemental correspondences | Four coloured tallies | Fire, water, air and earth bars recomputed from the drawn cards, each with a written count. |
| Candle tray | Wax and a snuffed wick | The candlelight toggle (`aria-pressed`) that adds or removes the warm glow, plus the clear-spread control. |

This is a design study, not a reproduction: the parlour vocabulary is used for atmosphere and no real-world accuracy is claimed - the moon ephemeris is an approximation and the readings are not divination advice.

---

## Key Features & Isolated UI Components

Every major region carries an explicit hook and a matching accessible name, so the page can be parsed section by section:

1. **`CMP-01 // PARLOUR_HEADER` (Parlour header)**
   - The wordmark "The Velvet Arcana", an inline sigil, a moon-phase chip with a miniature phase disc and the current phase and sign, and a "New reading" control that reshuffles the deck and clears the table.

2. **`CMP-02 // DECK` (Deck)**
   - The 22 major arcana as face-down card-back buttons; Shuffle reorders the deck, Draw (or any card back) deals the next card into the first empty spread slot, and the remaining count is shown as a number.

3. **`CMP-03 // SPREAD` (Three-card spread)**
   - Three labelled slots (Past, Present, Future); each drawn card flips from back to face with a CSS 3D transition (instant under reduced motion), and a drawn card is selectable to load the detail panel.

4. **`CMP-04 // CARD_DETAIL` (Card detail)**
   - The selected card's numeral, name, keywords, element, astrological correspondence and the meaning for its current orientation; an honest prompt when nothing is selected.

5. **`CMP-05 // REVERSAL_TOGGLE` (Reversal toggle)**
   - A per-card upright/reversed switch with `aria-pressed` that updates the card face, the detail meaning and the reading summary; disabled until a drawn card is selected.

6. **`CMP-06 // READING_SUMMARY` (Reading summary)**
   - A composed paragraph built from the drawn cards and their orientations, with a copy button that reports success or a select-and-copy fallback.

7. **`CMP-07 // MOON_EPHEMERIS` (Moon ephemeris)**
   - An inline SVG moon disc whose lit path is computed from the current phase, plus illumination percentage, phase name and the moon's approximate zodiac sign, refreshed every minute.

8. **`CMP-08 // READING_JOURNAL` (Reading journal)**
   - Save reading appends a timestamped entry of the drawn cards and orientations; entries can be reopened into the spread or removed, with an honest empty state.

9. **`CMP-09 // ELEMENTAL_BALANCE` (Elemental balance)**
   - Fire, water, air and earth bars recomputed from the drawn cards, each with a written count and a leading-element note.

10. **`CMP-10 // RITUAL_CONTROLS` (Ritual controls)**
    - The candle-glow toggle (`aria-pressed`), a clear-spread control and a reduced-motion note that reflects the system setting.

---

## Reference Material

There is no reference material for this theme: it was authored from the planned concept row, with no image or media reference on disk.

---

## Files

- `index.html` — the complete single-file parlour: markup, inline SVG ornaments, velvet CSS, the 22-card meaning data and the inline state script.

---

## Notes

- All state is page memory only: no storage, no history writes and no parent-frame access, so the page is safe inside the catalogue viewer iframe.
- The deck is the 22 major arcana only: no minor arcana and no card images - every face is built from an inline SVG element ornament plus its numeral and name.
- The moon ephemeris is an approximation from a mean synodic month and a mean lunar longitude; it is a parlour toy, not an almanac.
- Readings are for atmosphere, not divination advice.
- Empty states are reachable: the spread slots read "Open", the detail panel asks for a drawn card, and the journal says nothing is saved yet.
- Reopening a journal entry restores its cards and orientations into the spread without touching the remaining deck; the reversal toggle and summary then work on the reopened cards.
- The 320px layout (stacked columns, compressed spread, smaller faces) and keyboard semantics are implemented here.
