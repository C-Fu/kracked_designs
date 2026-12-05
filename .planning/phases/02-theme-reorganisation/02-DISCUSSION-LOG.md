# Phase 2 Discussion Log

**Gathered:** 2026-12-05
**Mode:** Smart discuss (autonomous)

## Areas analysed

| Area | Grey areas | Classification |
|---|---|---|
| Move execution | engine vs hand moves, `git mv` fallback | reversible → decided |
| Rename policy | hash-named files, clip suffix | reversible → decided |
| Ambiguous references | 2 undecided images | reversible → decided (inspect then apply or park) |
| Validator strictness | promote pending codes to errors | costly → proposed (no user prompt was required for a default-on gate) |

## Hard-to-reverse questions

| # | Question | Answer |
|---|---|---|
| 1 | Keep or prune the now-empty `references/wip3out/`? | Keep the directory; it is the only home for the untracked originals |
| 2 | Promote `CHK-03-pending-move` to an error once the move lands? | Yes |

## Decided autonomously

| Area | Question | Decision | Why cheap to undo |
|---|---|---|---|
| Naming | id equals folder name? | yes | two-line edit in `mockups.json` |
| Manifest | order for new entries | append after existing 8 | sort-only field |
| Parking | INDEX.md format | markdown table | human document; machine reader can come later |
| Clipping | references subfolder | always `references/` | one rename |

## Deferred

- Re-encoding `wipEout…25398` (grew under compression).
- Provenance of `teenage_engineering_ui`'s `.avif`.
