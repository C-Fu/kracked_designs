# The Daily Ledger Newsroom

A single-page newsroom desk: a masthead with the Late City Edition, a live T-minus countdown to the copy deadline and a press status line; a wire feed whose items carry desk names and priority chips and can be promoted into the story queue; a story queue of Draft / Filed / Edited stories that selects one into the editor; a headline composer with a 90-character budget, three generated alternatives and a set action; a miniature front page whose lead, secondary and brief slots take the current headline, with an honest placeholder while empty and a selected photo caption on the lead; a story editor with a live word count and a save-to-queue action; a photo desk of illustrated prints with captions and credit lines; a copy-edit lint over the current story text that flags long sentences, passive-voice hints, doubled words and a headline/body mismatch, each with a line number and a jump-to-text action; a deadline board of checkable milestones; and a press-ready preflight with a three-check list and a send-to-press confirm that stamps the edition. Every control is a real HTML control with keyboard semantics, the edition is fictional, and all state lives in page memory.

---

## Original Prompt

> "Generate a newspaper newsroom desk as one self-contained HTML page: a wire feed, a story queue, a headline composer, a front-page layout preview with assignable slots, a story editor with word count, a photo desk, a copy-edit style lint, a deadline board and a send-to-press confirm, on newsprint white with headline-red and editorial-blue accents, with clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is a working city room rendered on newsprint: a warm paper ground with faint ruled lines, panels like pasted-up pages with sharp corners and hard offset shadows, and heavy double rules under every section head. Headline red is the front-office voice - the masthead name, the lead slot label, the primary press action, the blocking lint marks and the printed stamp - while editorial blue carries the desk's working hand: selected stories, photo selection, suggestions, deadline times and warning-level lint. Georgia keeps the editorial voice for headlines and prose; Courier Prime is the mechanical voice for slugs, statuses, timestamps and every label. The miniature front page is the visual anchor: a bordered dummy with its own masthead, a lead block, two column slots and slots that say plainly when they are empty. Meaning is never carried by colour alone: the preflight uses ✓ / ✗ marks with words, lint findings name their kind, and slots print an explicit placeholder. All state lives in page memory: the page never reaches outside its own document.

### Colour Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#f4f1e8` | Newsprint: page ground and inset wells. |
| `surface` | `#fbf9f2` | Fresh sheet: every panel, masthead and slot. |
| `border` | `#57534a` | Press-black rule: panel outlines, control borders and column rules. |
| `text` | `#16150f` | Printer's ink: headings, prose, values and selected rows. |
| `textMuted` | `#4c4a40` | Gray ink: metadata, credits, placeholders and secondary copy. |
| `accent` | `#b02418` | Headline red: masthead, slot labels, blocking lint, primary action and the press stamp. |
| `accentAlt` | `#1f4e79` | Editorial blue: selection, suggestions, deadline times, warnings and photo focus. |
| `radius` | `0px` | Sharp paste-up corners. |
| `fontSans` | `Georgia, "Times New Roman", serif` | Editorial voice: headlines, story text and body copy. |
| `fontMono` | `"Courier Prime", Consolas, monospace` | Mechanical voice: slugs, statuses, timestamps, credits and labels. |

In-page non-token colours: a deeper paper `#e9e4d6` for panel shadows, a well `#f7f4ea` for inputs and panel heads, a bright sheet `#fffdf6` for the front-page dummy and photo prints, red and blue alphas for selection and status fills, a stamp alpha for the printed mark, plus rule and shadow alphas. These are local CSS details, not theme tokens.

### Type

Two families: Georgia (with Times New Roman and a generic serif fallback) carries the editorial voice - the masthead, panel headings, wire headlines, story text, slot headlines and the front-page name - while Courier Prime at 400/700 carries the mechanical voice: story ids, slugs, statuses, priorities, timestamps, the countdown, credits, lint line numbers and every micro-label. Sizes run 8-10px for credits and stamps, 11-13px for data and metadata, 14-16px for story and panel titles and 34px for the masthead; nothing is smaller than 8px.

### Density & Materials

Enterprise density with a newsroom's operational clutter discipline: a twelve-column grid of desks, a wire list and queue that scroll rather than grow, a miniature front page that keeps its proportions, and a masthead that wraps cleanly down to 320px, where every panel stacks full width, the front-page columns collapse to one and the photo grid becomes a single column. The materials are newsprint, paste-up dummy sheets, glossy photo prints, red proofing pencil and press ink. The theme's effect vector is `box { style: hard, corner: sharp }` and `grain { noise: 0.05, vignette: 0.06 }`; the page's own hover and status transitions are disabled under `prefers-reduced-motion`.

---

## Visual & Material Translation

| Newsroom element | Visual attribute | UI translation |
| :--- | :--- | :--- |
| Wire machine | A ribbon of teletype slips, priority tags | The wire feed: desk names, priority chips and a promote action that moves an item to the queue. |
| Story spike / queue | Slips stacked in a basket, each with a status | The story queue: Draft / Filed / Edited rows that select a story into the editor. |
| Front page dummy | A ruled sheet with headline blocks and column widths | The miniature front page: lead, secondary and brief slots that take the current headline. |
| Copy desk | Blue pencil marks in the margin | The copy-edit lint: findings with line numbers and a jump-to-text action. |
| Photo desk | Glossy prints with captions and credit lines | The photo grid: illustrated prints whose captions attach to the lead slot preview. |
| Headline board | A strip of competing headlines for the same story | The composer: a budgeted input and three generated alternatives. |
| Deadline clock | A wall clock and a run list | The countdown line and the deadline board's checkable milestones. |
| Press room | The run sheet and a printed stamp | The press-ready preflight and the send-to-press confirm that stamps the edition. |

This is a design study, not a reproduction: the newsroom vocabulary is used for atmosphere, no real-world accuracy is claimed and every story, photo, credit and deadline is fictional.

---

## Key Features & Isolated UI Components

Every major region carries an explicit hook and a matching accessible name, so the page can be parsed section by section:

1. **`CMP-01 // NEWSROOM_HEADER` (Newsroom header)**
   - The masthead with the edition name and number, a live T-minus countdown to the copy deadline and the press status (idle, or printed with the time).

2. **`CMP-02 // WIRE_FEED` (Wire feed)**
   - Incoming items with desk names and priority chips (Urgent / Normal / Low); Promote moves an item into the story queue as a Draft, and an honest empty state appears when the wire runs dry.

3. **`CMP-03 // STORY_QUEUE` (Story queue)**
   - Stories with their id, slug and status chip (Draft / Filed / Edited); clicking a row selects that story into the composer, editor and lint.

4. **`CMP-04 // HEADLINE_COMPOSER` (Headline composer)**
   - A headline input with a 90-character budget, three suggested alternatives generated from the story's slug words, and a "Set headline" action that writes the headline back to the story.

5. **`CMP-05 // FRONT_PAGE` (Front page)**
   - A miniature front page with lead, secondary and brief slots; clicking a slot assigns the current headline, an unassigned slot shows an honest placeholder, and the selected photo caption rides on the lead slot.

6. **`CMP-06 // STORY_EDITOR` (Story editor)**
   - A textarea for the selected story with a live word count, a status line and a "Save to queue" action that marks the story Edited.

7. **`CMP-07 // PHOTO_DESK` (Photo desk)**
   - Four illustrated prints with captions and credit lines; selecting one attaches its caption to the lead slot preview, and selecting it again detaches it.

8. **`CMP-08 // COPY_EDIT` (Copy edit)**
   - A lint list over the current story text: long sentences, passive-voice hints, doubled words and a headline/body mismatch. Blocking findings are marked, each finding shows its line number, and clicking one selects the offending text in the editor.

9. **`CMP-09 // DEADLINE_BOARD` (Deadline board)**
   - Milestones (copy due, layout locked, press run, distribution) with times and checkboxes; done rows strike through.

10. **`CMP-10 // PRESS_READY` (Press ready)**
    - A preflight checklist (headline set, lead assigned, no blocking lint) with ✓ / ✗ marks; "Send to press" is enabled only when all three pass, and confirming stamps the front page and records the edition as printed.

---

## Reference Material

There is no reference material for this theme: it was authored from the planned concept row, with no image or media reference on disk.

---

## Files

- `index.html` — the complete single-file newsroom: markup, inline SVG photo prints, the newsprint CSS, the inline wire and story dataset and the inline desk script.

---

## Notes

- All state is page memory only: no storage, no history writes and no parent-frame access, so the page is safe inside the catalogue viewer iframe.
- Every wire item, story, photo, caption, credit and deadline is fictional; the newspaper and the edition are invented.
- The countdown is real arithmetic against the wall clock, rolling to the next day once the copy deadline has passed; it is a mockup timer, not a scheduler.
- The lint is a heuristic, not a grammar checker: it flags sentence length, common passive constructions, repeated words and a headline that shares no significant word with the body, and it says so by naming each rule.
- Promoted wire items enter the queue as drafts with placeholder wire copy, so the queue grows honestly rather than pretending a full story exists.
- The press run is one-way once confirmed - the edition stamp is the page's record, as a printed page would be - and the preflight is honest: the button stays disabled until the checks pass.
- The 320px layout (stacked panels, single-column front page and photo grid) and keyboard semantics are implemented here.
