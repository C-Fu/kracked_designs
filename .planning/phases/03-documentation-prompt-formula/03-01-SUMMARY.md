# Phase 3, Plan 01 — The docs gate

**Status:** Complete

## What was built

`checkReadmes()` in `scripts/lib/validate.mjs` makes the house format a build
gate instead of an aspiration. For every manifest entry that is not a seed:

| Code | Level | Fires when |
|---|---|---|
| `DOCS-01-missing-readme` | error | the folder has no `README.md` |
| `DOCS-01-missing-section` | error | a README lacks one of the seven house headings |
| `DOCS-01-prompt-mislabeled` | error | `prompt_reconstructed` is true but the marker is absent, **or** false but the marker is present |

The six required headings are matched case-insensitively as real markdown
headings (`Original Prompt`, `Design Language`, `Visual & Material`,
`Key Features` *or* `Isolated UI Components`, `Reference Material`, `Files`).
Seeds are skipped entirely — an unbuilt theme has nothing to document.

## Prompt honesty

The marker is the literal string:

```
⚠️ **Reconstructed prompt**
```

A reconstructed prompt that presents itself as the author's own words is the
worst failure this repo could ship, so it is an error in both directions: lying
about provenance and falsely disclaiming it.

## Why the gate came first

Twenty-one READMEs written by hand or by several agents drift: a renamed
heading, a dropped table, a "Design Language" section that becomes "Design
System". Writing the check before the prose turns "did we document them all"
into one command, and it caught the real state immediately.

## First run on the real tree

```
readmes checked: 5   errors: 35
DOCS-01-missing-readme  ×16
DOCS-01-missing-section ×19
```

That is the worklist for Plans 02–03. The 5 READMEs that exist
(`first_order_ui`, `gundam_ui`, `harry_potter_moodboard_ui`, `metro_ui`,
`shoes_ui`) each miss between one and five sections and are extended rather than
rewritten, so the author's recorded prompts survive byte-for-byte.

## Tests

`node --test scripts/lib/` — 44 passing (38 before, +6). `makeTree()` now
scaffolds a conforming README by default so the existing checks stay focused on
what they assert, and a `houseReadme()` helper lets a test deliberately break one
thing at a time. No pre-existing test was weakened: the two that wrote their own
READMEs now write conforming ones.
