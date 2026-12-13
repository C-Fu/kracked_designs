# The Cartographer's Table

A single-page game-master screen: a campaign header with the session number, a ticking session clock and a GM / player view toggle that hides GM-only notes; a 7x5 hex map drawn as inline SVG with terrain fills, fog-of-war that is revealed by click or Enter and covered again by shift-click or a cover control, plus a terrain legend; an initiative tracker with sorted combatants, a highlighted active turn, a round counter, add and remove rows and next-turn / reset controls; a dice tray for d4 through d20 with a modifier field, a shaking result and a roll log; four NPC cards with monograms, roles and a selectable detail line; an encounter builder whose monster list fills a difficulty budget bar (Easy / Medium / Hard / Deadly) from a simple XP formula; a party panel with HP bars, damage and healing controls and a downed state at 0 HP; a d100 loot table that appends its result to the session log; a session log fed by rolls, loot and initiative changes with an editable note field; and a rules quick-reference accordion with one section open at a time. Every control is a real HTML control with keyboard semantics, all content is fictional, and all state lives in page memory.

---

## Original Prompt

> "Generate a tabletop RPG game-master screen as one self-contained HTML page: a hex map with fog-of-war reveals, an initiative tracker with rounds, a dice tray for d4 to d20, NPC cards, an encounter builder with a difficulty budget, a party panel with HP trackers, a loot table, a session log and a rules quick reference, on aged parchment with wax-seal red and forest-green accents, with clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is a game master's screen laid on aged parchment: a warm paper ground with faint fibre lines and stains, panels like pinned sheets with 6px rounded corners and soft layered shadows, and thin sepia rules between sections. Wax-seal red is the dramatic voice - initiative values, the active turn, the encounter bar's danger end, loot rolls, damage and the downed state - while forest green is the steady voice: healing, the party HP fills, focus rings and the safe end of the budget. Palatino Linotype keeps the bookish voice for headings, names and body text; Courier Prime is the ledger voice for stats, rolls, timestamps, ranges and every table figure. Meaning is never carried by colour alone: the active turn carries a "Turn" chip, difficulty prints its name, downed characters print "DOWNED", the hexes expose labels to assistive technology and the rules accordion uses `aria-expanded`. All state is page memory: the page never reaches outside its own document.

### Colour Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#f0e6cf` | Aged parchment: page ground and the outer table. |
| `surface` | `#faf3e2` | Fresh sheet: every panel and card. |
| `border` | `#77613f` | Ink-brown rule: panel outlines, control borders and table lines. |
| `text` | `#241a0e` | Iron-gall ink: headings, names, values and body copy. |
| `textMuted` | `#5c4a2f` | Faded ink: metadata, roles, ranges and secondary copy. |
| `accent` | `#7a1f1f` | Wax-seal red: initiative, active turn, danger, loot and damage. |
| `accentAlt` | `#345c3a` | Forest green: healing, HP fills, focus rings and safe budget. |
| `radius` | `6px` | Soft sheet corners. |
| `fontSans` | `"Palatino Linotype", Georgia, serif` | Bookish voice: headings, names and prose. |
| `fontMono` | `"Courier Prime", Consolas, monospace` | Ledger voice: stats, rolls, ranges, times and labels. |

In-page non-token colours: a deeper parchment `#e6d9bc` for sheet shadows, a well `#f3ebd8` for inputs and card grounds, faint rule alphas for dotted dividers, red and green alphas for selection fills, the six terrain fills (forest `#345c3a`, hills `#8a7a4a`, water `#4a6b7a`, plains `#d8c9a5`, road `#b09a6a`, ruins `#7a1f1f`), a fog brown `#3a3128` and an ink shadow alpha. These are local CSS details, not theme tokens.

### Type

Two families: Palatino Linotype (with Georgia and a generic serif fallback) carries the bookish voice - panel titles, NPC names, rule headings and body prose - while Courier Prime at 400/700 carries the ledger voice: initiative values, dice math, HP figures, loot ranges, timestamps, chips and every micro-label. Sizes run 9-10px for chips and tags, 11-13px for data and metadata, 14-17px for names and panel titles and 26px for the campaign title; nothing is smaller than 9px.

### Density & Materials

Consumer density with a game master's screen discipline: a twelve-column board of pinned sheets, a hex map that keeps its aspect ratio, scrollable lists for monsters, rolls, loot and log entries, and a header that wraps cleanly down to 320px, where the board stacks to one column, the dice grid drops to three across, the NPC cards become one per row and the initiative rows give their action buttons a full-width line. The materials are parchment sheets, ink, wax seals, a felt table, painted wooden dice and pinned index cards. The theme's effect vector is `box { style: soft, corner: rounded }` and `grain { noise: 0.05, vignette: 0.1 }`; the page's own dice shake and bar transitions are disabled under `prefers-reduced-motion`.

---

## Visual & Material Translation

| Tabletop element | Visual attribute | UI translation |
| :--- | :--- | :--- |
| Battle mat | A gridded vinyl mat with terrain marks and paper fog | The hex map: inline SVG hexes with terrain fills and fog that lifts on reveal. |
| Initiative cards | Tent cards stacked in order beside the screen | The initiative tracker: sorted rows, an active turn chip and a round counter. |
| Dice bag | A pouch of polyhedrals with a pencil tally | The dice tray: d4-d20 buttons, a modifier field and a roll log. |
| Monster manual | A bestiary with challenge ratings in the margin | The encounter builder: a monster list with CR and an XP budget bar. |
| Character sheet | HP boxes erased and rewritten in pencil | The party panel: HP bars with damage and healing controls and a downed state. |
| Treasure table | A d100 percentile chart on a folded page | The loot table: ranged entries and a roll that appends to the log. |
| GM screen | A four-panel shield with rules pinned inside | The rules accordion and the GM-only notes hidden by the view toggle. |
| Session notebook | A ruled page of events and times | The session log: timestamped entries fed by rolls, loot and initiative. |

This is a design study, not a game engine: the tabletop vocabulary is used for atmosphere, no rules authority is claimed, and every campaign, character, monster, NPC and item is fictional.

---

## Key Features & Isolated UI Components

Every major region carries an explicit hook and a matching accessible name, so the page can be parsed section by section:

1. **`CMP-01 // GM_HEADER` (GM header)**
   - The campaign name, session number, a session clock ticking from 02:14:33 and a GM / player view toggle that hides every GM-only note while updating its chip and `aria-pressed`.

2. **`CMP-02 // HEX_MAP` (Hex map)**
   - A 7x5 inline SVG hex grid with six terrain types; click or Enter reveals a hex (fog removed), shift-click or shift-Enter covers it again, a "Cover last revealed" control re-hides the most recent reveal, and a legend names every terrain.

3. **`CMP-03 // INITIATIVE_TRACKER` (Initiative tracker)**
   - Combatants sorted by initiative with the active turn highlighted and marked, a round counter, Next turn / Reset round actions, and add / remove rows that write to the session log.

4. **`CMP-04 // DICE_TRAY` (Dice tray)**
   - Buttons for d4, d6, d8, d10, d12 and d20, a modifier field, a large total with the roll math, and a roll log; the result shakes briefly (instantly under reduced motion).

5. **`CMP-05 // NPC_CARDS` (NPC cards)**
   - Four NPCs with name, role, portrait monogram and a selectable detail line that expands on one card at a time.

6. **`CMP-06 // ENCOUNTER_BUILDER` (Encounter builder)**
   - A monster list with challenge ratings; adding monsters fills a difficulty budget bar and recomputes Easy / Medium / Hard / Deadly from a simple XP formula, with removable encounter chips.

7. **`CMP-07 // PARTY_PANEL` (Party panel)**
   - Four adventurers with HP bars, -5 / -1 / +1 / +5 controls and a downed state at 0 HP that prints DOWNED and blocks further damage.

8. **`CMP-08 // LOOT_TABLE` (Loot table)**
   - A ranged d100 treasure table; Roll d100 picks the item, shows the roll and appends the result to the session log.

9. **`CMP-09 // SESSION_LOG` (Session log)**
   - A newest-first record fed by dice rolls, loot, initiative and party changes, with an editable note field, a count and an honest empty state.

10. **`CMP-10 // RULES_REFERENCE` (Rules reference)**
    - An accordion of quick rules (conditions, actions, cover, concentration) with `aria-expanded` and exactly one section open at a time.

---

## Reference Material

There is no reference material for this theme: it was authored from the planned concept row, with no image or media reference on disk.

---

## Files

- `index.html` — the complete single-file GM screen: markup, the generated inline SVG hex map, the parchment CSS, the inline NPC, monster, loot and rules data and the inline table script.

---

## Notes

- All state is page memory only: no storage, no history writes and no parent-frame access, so the page is safe inside the catalogue viewer iframe.
- Every campaign, NPC, monster, party member, loot item and rule summary is fictional; the rules text is a paraphrased quick reference, not a rules engine and not a substitute for a rulebook.
- Dice and loot are real random rolls with a visible breakdown; the encounter budget uses standard challenge-XP values against a fixed four-adventurer level-3 threshold set.
- The hex map is keyboard-operable: each hex is a focusable button-like group with an accessible label naming its id, terrain and fog state.
- The GM view toggle only hides notes marked GM-only; it never changes the underlying data, so switching back restores everything.
- The 320px layout (stacked board, three-across dice, single-column NPC cards, wrapped initiative actions) and keyboard semantics are implemented here.
