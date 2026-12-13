# Rook & Pawn Chess Club

A single-page chess club tournament board: a crest header with the tournament name, round number and a live turn indicator; a playable 8x8 board with legal-move highlights and last-move marking; an algebraic move list in two columns; dual countdown clocks; two player cards; an opening book; a round pairings table with standings; captured-piece trays kept in sync with the board; a notation pad that annotates the last move; and a club notice board with a sign-up toggle. Every control is a real HTML control with keyboard semantics; all state lives in page memory and check/checkmate are not adjudicated.

---

## Original Prompt

> "Generate a chess club tournament board as one self-contained HTML page: a playable board with legal-move highlights and captured-piece trays, a move list in algebraic notation, dual chess clocks, player cards, an opening book, a pairings table and a club notice board, on warm ivory paper with deep-green and brass accents, with clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is a printed club bulletin: warm ivory paper with faint ruling, cream card stock, a serif voice for prose and a mono voice for every coordinate, clock digit and table cell. Deep green is the club ink for active states and the dark board squares; brass marks targets, last moves and the crest. Panels are flat cards with hard one-pixel rules and offset paper shadows, corner-sharp throughout. The board is the visual anchor: ivory and green squares, ink-black pieces and ivory-white pieces outlined in ink, with round target dots and brass capture rings. Meaning is never carried by colour alone: the turn is written out, clocks carry a written low-time tag, targets carry shape as well as colour, and captured trays carry counts. All state lives in page memory: the mockup never reaches outside its own document.

### Colour Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#f3ede1` | Warm ivory paper: page ground and input wells. |
| `surface` | `#fbf8f0` | Card stock: every panel, the board frame and light board squares. |
| `border` | `#6b5d48` | Ink-brown rules: panel outlines, board frame, control borders. |
| `text` | `#201a12` | Ink: headings, prose, black pieces, active glyphs. |
| `textMuted` | `#574c3c` | Faded ink: captions, metadata, secondary copy, inactive labels. |
| `accent` | `#1f4d3a` | Deep club green: active player, active clock, selected controls and dark board squares. |
| `accentAlt` | `#8a5a00` | Brass: target rings, last-move marks, ECO labels, focus accents, annotations. |
| `radius` | `0` | Corner-sharp printed matter: no rounded panels or controls. |
| `fontSans` | `"Libre Baskerville", Georgia, serif` | Editorial voice: headings, prose, player names. |
| `fontMono` | `"IBM Plex Mono", Consolas, monospace` | Notation, clocks, labels, tables and coordinates, with tabular numerals. |

In-page non-token colours: a light board square `#f7f0e2`, a dark board square `#2c5a46`, a soft brass `#b08a3e`, a hairline rule alpha, a low-time/club red `#8a1f1f`, an affirmative green `#2f6b4f` and a paper-fibre alpha. These are local CSS details, not theme tokens.

### Type

Two Google Fonts families: Libre Baskerville at 400/700 carries the club name, the target player names and any italic notes; IBM Plex Mono at 400/500 carries algebraic notation, clock digits, table cells, chips and every micro-label, with tabular numerals so the clocks do not jitter. Sizes run 8-10px for labels and coordinates, 10.5-14px for notation and data, 20-26px for clock digits and 18-22px for the masthead; nothing is smaller than 8px.

### Density & Materials

Consumer density with a tournament desk's precision: a twelve-column grid of flat cards, generous line spacing in prose, tight rows in the notation and pairings tables, and a board that stays square and touch-sized down to 320px. The materials are ivory paper, cream card stock, club-green ink, brass foil and black-and-white chess glyphs. The theme's effect vector is `box { style: hard, corner: sharp }` and `grain { noise: 0.04, vignette: 0.06 }` with no motion family; the in-page micro-motion (button transitions, clock state changes) is disabled under `prefers-reduced-motion`.

---

## Visual & Material Translation

| Chess-club element | Visual attribute | UI translation |
| :--- | :--- | :--- |
| Tournament notice at the hall door | Heavy serif heading on card stock | The header: club crest, invitational name, round number and the white/black turn chip. |
| The board on the table | Ivory and green squares, carved pieces | The board grid: 64 labelled square buttons with piece glyphs, selection rings, round target dots and brass capture rings. |
| Scoresheet | Ruled columns of notation | The move list: numbered rows with white and black plies, the latest move inked, annotations under the move. |
| Chess clock | Two dials and a rocker | Dual countdown clocks with start/pause, only the side to move running and a written low-time state. |
| Player pairings card | Name, federation, rating | Two player cards with active-player marking and captured counts. |
| Opening manual | Indexed lines with ECO codes | The opening book: named buttons that swap a move line and a one-line idea. |
| Wall pairing sheet | Board numbers and results | The pairings table plus a standings list with points. |
| Captured-piece box lid | Pieces set aside by colour | Two trays fed by board captures, mirrored as counts on the player cards. |
| Margin notes in the scoresheet | Pencil annotation | The notation pad: a text field that writes the annotation into the last move's row. |
| Club noticeboard | Pinned slips of paper | Upcoming club nights and a sign-up toggle with a written confirmation. |

This is a design study, not a reproduction: the club vocabulary is used for atmosphere and no real-world accuracy is claimed.

---

## Key Features & Isolated UI Components

Every major region carries an explicit hook and a matching accessible name, so the page can be parsed section by section:

1. **`CMP-01 // CLUB_HEADER` (Club header)**
   - An inline SVG crest, the tournament name, round number and a live turn chip that flips between "White to move" and "Black to move".

2. **`CMP-02 // BOARD` (Board)**
   - An 8x8 grid of labelled square buttons from the standard opening position using Unicode piece glyphs. Selecting a piece highlights its pseudo-legal targets (pawn, knight, bishop, rook, queen and king movement, no check detection); clicking a target moves the piece, flips the turn and records the move. A "Reset board" button restores the position, clocks, trays and move list.

3. **`CMP-03 // MOVE_LIST` (Move list)**
   - Algebraic notation in two columns (white/black) appended by the board, numbered by move, with the latest ply highlighted and saved annotations shown beneath the move.

4. **`CMP-04 // CLOCKS` (Clocks)**
   - Dual 5-minute countdown clocks with a start/pause control (`aria-pressed`); only the side to move runs, and a written low-time tag appears under 30 seconds.

5. **`CMP-05 // PLAYER_CARDS` (Player cards)**
   - Two cards with name, federation, FIDE rating, piece-colour badge, active-player marking and the captured-piece count kept in sync with the trays.

6. **`CMP-06 // OPENING_BOOK` (Opening book)**
   - Four named openings with ECO codes as single-select buttons; selecting one shows its move line and a one-line idea.

7. **`CMP-07 // PAIRINGS_TABLE` (Pairings table)**
   - Round-4 pairings with board numbers, players and results, plus a standings list with points.

8. **`CMP-08 // CAPTURED_PIECES` (Captured pieces)**
   - Two glyph trays (captured by White, captured by Black) fed by board captures, each with a count and an honest empty state.

9. **`CMP-09 // NOTATION_PAD` (Notation pad)**
   - A text field plus save/clear controls that writes the annotation into the last move's move-list row, with a polite status message.

10. **`CMP-10 // CLUB_NOTICE` (Club notice board)**
    - Upcoming club nights and a sign-up toggle (`aria-pressed`) whose label and status change when pressed.

---

## Reference Material

There is no reference material for this theme: it was authored from the planned concept row, with no image or media reference on disk.

---

## Files

- `index.html` — the complete single-file club board: markup, inline SVG crest, editorial CSS, the pseudo-legal move generator and the inline state script.

---

## Notes

- Honest chess scope: pieces move pseudo-legally (pawn, knight, bishop, rook, queen, king) with **no check detection, no checkmate, no castling and no en passant**; a pawn reaching the last rank is promoted to a queen automatically. The board is a demonstration of interaction design, not an arbiter.
- Algebraic notation is simplified: no disambiguation suffixes and no check or mate marks.
- All state is page memory only: no storage, no history writes and no parent-frame access, so the page is safe inside the catalogue viewer iframe.
- Empty states are reachable: the move list reads "No moves yet", and both captured trays read "None yet" until a capture happens.
- The clocks and pairings are simulations: the clocks count down on a timer and the pairings/standings are fixed demo data.
- The 320px layout (stacked cards, scaled glyphs, compressed clocks) and keyboard semantics are implemented here.
