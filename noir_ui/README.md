# Case File 47-B: The Vanishing at Marlowe Pier

A single-page detective case board: a header with the bureau wordmark, a live wall clock and a case-status stamp (OPEN until an accusation is signed); a corkboard evidence wall where six pinned notes sit on a cork texture and an inline SVG layer draws red strings between them; an evidence dossier that follows the selected pin; a suspect list of four persons of interest with monogram portraits, alibis and a string count that grows as strings are tied; a case timeline whose linked events highlight with the selected evidence; a typewriter report that types your draft onto lined paper character by character and stamps it with the filing time; witness transcripts with the key phrase marked; a string-mode toggle that turns pin clicks into red-thread ties (off by default, with a clear-strings action); an editable notes pad with a line count; and an accusation panel with a confirm dialog that stamps the header ACCUSED. Every control is a real HTML control with keyboard semantics, the case is fictional, and all state lives in page memory.

---

## Original Prompt

> "Generate a detective case-file board as one self-contained HTML page: a corkboard evidence wall with pinned notes and red string, an evidence dossier panel, a suspect list with alibis, a case timeline, a typewriter report that types as you file it, witness transcripts, an editable notes pad and an accusation panel with a confirm dialog, on smoky black-brown with desk-lamp amber and case-red accents, with clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is a detective's desk at night: a smoky black-brown ground under a desk lamp, panels like case dockets with hard square corners and offset shadows, and a corkboard that anchors the layout. Desk-lamp amber is the official voice - the clock, the case numbers, the primary action, the timeline times and the selected pin ring - while case red carries the thread: the strings on the board, the accusation button, the stamps and the wax-seal touches. Aged paper (`#ece4d4` text on dark panels, and a lighter note stock for the pinned cards) keeps the whole page reading as a physical file rather than a screen. Meaning is never carried by colour alone: the status stamp says OPEN or ACCUSED in words, every string is listed by evidence number, the report carries a written FILED time, and the verdict is a sentence. All state lives in page memory: the page never reaches outside its own document.

### Colour Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#0d0c0a` | Smoky black-brown: page ground and inset wells. |
| `surface` | `#191612` | Warm brown-black: every panel, header and paper mount. |
| `border` | `#6b5f4c` | Faded brass rule: panel outlines, control borders and dividers. |
| `text` | `#ece4d4` | Aged paper: headings, prose, values and dropdown text. |
| `textMuted` | `#a89c84` | Faded type: captions, metadata, alibis and secondary copy. |
| `accent` | `#d9a441` | Desk-lamp amber: clock, case numbers, timeline times, primary action and selected pin ring. |
| `accentAlt` | `#b3382e` | Case red: red string, stamps, accusation and witness marks. |
| `radius` | `0px` | Sharp docket corners - nothing in this file is rounded. |
| `fontSans` | `"Courier Prime", Consolas, monospace` | Typewriter voice: headings, notes, report and body copy. |
| `fontMono` | `"IBM Plex Mono", Consolas, monospace` | Stamps and metadata: case numbers, times, labels and micro-copy. |

In-page non-token colours: a cork `#3b2b1d` with a deeper `#2a1e13` edge for the board, a note stock `#e8dfc8` and its shadow tone `#d8cdb0` for the pinned cards and report paper, an ink `#1a1510` and soft ink `#4a4032` for text printed on that paper, amber and red alphas for selection and stamps, and rule, shadow and lamp-glow alphas. These are local CSS details, not theme tokens.

### Type

Two families: Courier Prime carries the typewriter voice - the case title, panel headings, notes, the report and the pinned note titles - while IBM Plex Mono at 400/600/700 carries every stamp and metadata line: case numbers, the wall clock, timestamps, token labels, string counts and the button labels. Sizes run 9-10px for stamps and pin tags, 12-14px for body and data, 19px for the dossier title, 22px for the clock and 24px for the case number; nothing is smaller than 9px.

### Density & Materials

Consumer density with a case board's clutter discipline: a twelve-column grid of dockets, a corkboard that keeps its proportions and a scroll-free column of evidence detail. The header wraps cleanly down to 320px, where every panel stacks full width, the board grows taller and the pins resize so six remain clickable. The materials are cork, lined note paper, manila dockets, red thread, wax, typewriter ribbon and a desk lamp. The theme's effect vector is `box { style: hard, corner: sharp }`, `grain { noise: 0.06, vignette: 0.2 }` and `motion { kind: flicker, intensity: 0.08 }`; the lamp's flicker and the page's micro-motion are disabled under `prefers-reduced-motion`.

---

## Visual & Material Translation

| Noir element | Visual attribute | UI translation |
| :--- | :--- | :--- |
| Corkboard | Speckled cork, pin tacks, overlapping slips | The evidence board: six pinned note buttons on a cork-textured panel. |
| Red string | Thread pulled pin to pin across the board | The SVG string layer: lines between pin centres, tied in string mode and listed by evidence number. |
| Index card | Ruled paper, a typewritten title, a tack hole | The pinned notes and their dossiers: tag, title, type, found-at line and description. |
| Case docket | Stamped covers, a status stamp, a clock line | The header: case number, wall clock and the OPEN / ACCUSED stamp. |
| Typewriter | Lined paper, a ribbon, a rubber stamp | The report: a draft textarea typed character by character onto paper with a FILED stamp. |
| Witness statement | A typed transcript with underlined phrases | The transcript selector and the marked key phrase in each statement. |
| Wax seal | A red seal on an envelope | The case-red accents: stamps, the string list dots and the accusation panel. |
| Desk lamp | A warm pool of light, a flickering bulb | The amber accent and the header lamp with its flicker animation. |

This is a design study, not a reproduction: the noir vocabulary is used for atmosphere, no real-world accuracy is claimed and every name, evidence number and statement is fictional.

---

## Key Features & Isolated UI Components

Every major region carries an explicit hook and a matching accessible name, so the page can be parsed section by section:

1. **`CMP-01 // CASE_HEADER` (Case header)**
   - The bureau eyebrow, the case number and name, a live wall clock that ticks each second, and a case-status stamp that reads OPEN or ACCUSED.

2. **`CMP-02 // EVIDENCE_BOARD` (Evidence board)**
   - A cork-textured panel with six pinned note cards positioned by CSS; each card is a real button that opens its dossier, and an inline SVG layer draws the red strings between connected pins. The board header counts pins and strings.

3. **`CMP-03 // EVIDENCE_DETAIL` (Evidence detail)**
   - The selected item's tag, type, found-at location, description and the suspects it connects to.

4. **`CMP-04 // SUSPECT_LIST` (Suspect list)**
   - Four suspects with a monogram portrait, role, alibi and a string count that grows as strings are tied on the board.

5. **`CMP-05 // CASE_TIMELINE` (Case timeline)**
   - Ordered events with a time and one line each; the event linked to the selected evidence is marked with an amber rule and a current-item note.

6. **`CMP-06 // TYPEWRITER_REPORT` (Typewriter report)**
   - A textarea-backed draft; "File report" types the text onto lined paper character by character (instant under reduced motion), stamps it with the filing time and reports the time in a live status line.

7. **`CMP-07 // WITNESS_TRANSCRIPTS` (Witness transcripts)**
   - A native select of witnesses; the chosen statement renders as a blockquote with its key phrase marked.

8. **`CMP-08 // STRING_MODE` (String mode)**
   - A pressed-state toggle (off by default): when on, clicking two pins ties a red string between them, the same pin twice cancels, and "Clear strings" removes every tie. The tied strings are listed with their evidence numbers, or an honest empty state.

9. **`CMP-09 // CASE_NOTES` (Case notes)**
   - An editable notes pad kept in page memory, with a live line count in the panel head.

10. **`CMP-10 // ACCUSATION_PANEL` (Accusation panel)**
    - A suspect select and an Accuse button that opens a native `<dialog>` confirm; confirming stamps the header ACCUSED and writes the verdict line, cancelling changes nothing.

---

## Reference Material

There is no reference material for this theme: it was authored from the planned concept row, with no image or media reference on disk.

---

## Files

- `index.html` — the complete single-file case board: markup, the inline SVG string layer and lamp, the noir CSS, the inline case dataset and the inline board script.

---

## Notes

- All state is page memory only: no storage, no history writes and no parent-frame access, so the page is safe inside the catalogue viewer iframe.
- Every name, evidence item, statement, time and alibi is fictional; the bureau and the case are invented.
- The typewriter is simulated: a timer writes the draft onto the paper view, and under `prefers-reduced-motion` the full text appears at once. No sound is played.
- Strings start tied between two pairs so the board reads as a working case; clearing them drops every suspect count to zero, which is the honest empty state.
- The accusation is reversible only by reload - the case stamp is the page's one-way record, as a signed docket would be.
- The 320px layout (stacked panels, a taller board, resized pins) and keyboard semantics are implemented here.
