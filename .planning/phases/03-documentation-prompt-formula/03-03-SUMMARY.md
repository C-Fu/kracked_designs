# Phase 3, Plan 03 — The 21 folder READMEs

**Status:** Complete

## What was written

| Group | Count | How |
|---|---|---|
| New READMEs | 16 | Generated from a spec file by a single deterministic emitter, so all 16 share one structure. |
| Extended READMEs | 5 | `first_order_ui`, `gundam_ui`, `harry_potter_moodboard_ui`, `metro_ui`, `shoes_ui` — sections appended, author prose untouched. |
| Seed | 1 | `abstract_brutalist_ui` deliberately has none; the validator exempts it. |

## Structure, enforced by the gate

Every README carries all seven house sections. `DOCS-01` fails the build if one is
missing, which is how the worklist was produced in the first place.

## Prompt honesty, verified two ways

| Kind | Count | Marker present |
|---|---|---|
| Reconstructed | 16 | yes, all |
| Verbatim | 5 | none, correctly |

The validator enforces this by comparing each README against
`prompt_reconstructed` in `mockups.json`, in both directions. A separate check
confirmed that all 5 verbatim prompts are quoted character-for-character in their
READMEs.

## What the documentation pass found

Reading each mockup to describe it turned up several things the roadmap did not
know:

- **`yumeroom_ui` ships two different pages.** `index.html` is a stripped,
  illustration-free component canvas; `full-mockup.html` is the illustrated bedroom.
  They are not variants of one page, and the README separates them.
- **`financial_audit_ui`'s references are not audit screenshots.** They are pages of
  a "SYNTHETIC LOGISTICS SL24" brand system, used for their black-and-orange graphic
  language. The README says so.
- **Several mockups have decorative controls presented as functional.** The
  `financial_audit_ui` savings counter accrues independently of the seat count;
  `telemetry_rack_ui`'s export button downloads nothing; `imperial_ui`'s gauges
  fluctuate at random and never settle. Each README's Notes section records this,
  because a reuser who builds on a decorative control will be surprised.
- **`irix_ui` calls a non-existent Web Audio method** (`exponentialRampToTimeConstant`),
  so its chirps play at flat pitch. Documented, not fixed: mockup HTML is immutable.

## Gate state

```
readmes checked: 21
reconstructed: 16, verbatim: 5, mislabelled: 0
reference paths: 40
validate --strict: exit 0, 0 errors, 0 warnings
node --test scripts/lib/: 56 passing
```
