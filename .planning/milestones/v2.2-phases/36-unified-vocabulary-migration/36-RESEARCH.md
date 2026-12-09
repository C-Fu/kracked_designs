# Phase 36 Research: Unified Vocabulary Migration

**Researched:** 2026-12-09 · **Sources:** milestone research (SUMMARY/STACK/ARCHITECTURE/PITFALLS v2.2, commits d7d28cb/68c75fa/177b3b6/023a656), direct code inspection.

## Inventory (measured in `scripts/lib/*.mjs`, tests excluded)

| Legacy name | Uses | Declared in |
|---|---|---|
| `--bg` | 10 | render, reader, components, variants `:root` |
| `--panel` | 12 | same |
| `--line` | 40 | same |
| `--text` | 14 | same |
| `--dim` | 43 | same |
| `--accent` | 10 | same |
| `--accent-2` | 30 | same |
| `--radius` | 12 | same |
| `--mono` | 10 | same |
| `--sans` | 5 | same |

Per file: components 37, reader 55, render 57, variants 37 → **186 total**, matching research.

Four `:root` sites: `render.mjs:158`, `reader.mjs:28`, `components.mjs:477`, `variants.mjs:23`. Each page composes at least two of them (page CSS + reader CSS), so every declaration is emitted twice per page.

## Non-`var()` consumers to audit
- Inline `style="--c: #hex"` swatches and `--cell-color` table tints (data values - stay).
- Toast `cssText` literal colours in root `CLIENT_JS`.
- Editor `setProperty` (token values from data - stays by construction).
- `color-mix(...)` operands (must become tokens).
- Attribute-only properties (e.g. `bgcolor`-style) - grep for `#0e1013`, `#b8ff66`, `#0a0c0e`, `rgba(6,8,10`, `color-scheme:dark`.

## Decisions carried from milestone research
- No alias layer; one atomic rename per step with per-step commits.
- Links → `--kd-accent`; focus → `--kd-accent-alt`; status badges neutral outlined.
- `--dim` splits by role: `color:` → `--kd-text-muted`; `border-color:`/strokes → `--kd-border`.
- Reader `:root` palette deleted; inherits page block.
- Four literal exceptions only: `--c`/`--cell-color`, backdrop scrim, viewer stage, iframe white base.
- Radius/fonts themed on chrome+reader; viewer stage 12px and fullscreen 0 stay.
- `html{color-scheme:dark}` deleted (engine owns per-theme `color-scheme`).
- Baseline test excluded from interim gates while expected red; single final re-record in Phase 38.

## Risks
- `--accent` semantics flip (badge→links): the ledger is the mitigation.
- Reader CSS emitted last → a reader-side `:root` fallback would override the page theme; inherit instead.
- Light themes expose dark-assumption literals.
- Fixed-count pins (`single :root per page`, variants `data-theme`, reduce/print/forced-colors lists) need successors same-change.

## Test collateral to succeed
`themes.test.mjs` effect counts, `page-effects.test.mjs` single-`:root`/variants pins, `variants.test.mjs` exact hrefs, `components.test.mjs` script counts, `byte-baseline.test.mjs` (excluded until Phase 38).
