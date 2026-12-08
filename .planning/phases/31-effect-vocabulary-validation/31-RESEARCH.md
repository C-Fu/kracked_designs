# Phase 31: Effect Vocabulary & Validation - Research

**Researched:** 2026-12-09
**Domain:** Theme-engine schema extension - pure frozen data, named-failure validation and deterministic resolution (zero rendering, zero page wiring)
**Confidence:** HIGH (every claim below is read or measured from this repo at HEAD `0da0520`; no external library or browser surface is involved)

## Summary

Phase 31 ships the effect *contract* and nothing that consumes it. `themes.json` gains the
ability to carry an optional `effects` sibling per theme, `themes.mjs` gains the frozen
vocabulary (`EFFECT_SPEC`, `EFFECT_PATHS`, `EFFECT_VARS`, `EFFECT_FLAG_VARS`,
`EFFECT_DEFAULTS`, `EFFECT_CAPS`), the validator/resolver trio (`validateEffects`,
`resolveEffects`, `isNeutralEffects`) and the reserved pause contract
(`data-reduce-effects` + its selector), and `validate.mjs` reserves the
`THEME-05-invalid-effect` bucket after `THEME-04`. No renderer, no CSS, no data: all 26
artifacts must stay byte-identical, which is exactly what proves the vocabulary inert.

Measured baseline (this working tree, HEAD `0da0520`, 2026-12-09):

| Signal | Command | Value |
|---|---|---|
| Artifact gate | `node scripts/catalog.mjs generate --check` | exit 0, **26 artifacts up to date** |
| Project rules | `node scripts/catalog.mjs validate --strict` | exit 0, **0 errors, 0 warnings** (22 entries, 25 pages, 22 folders, 21 themes checked) |
| Test suite | `node --test "scripts/lib/*.test.mjs"` | **515 tests, 513 pass, 2 skipped, 0 fail** |
| `themes.test.mjs` alone | `node --test scripts/lib/themes.test.mjs` | 35 tests, 35 pass, 0 fail |
| `validate.test.mjs` alone | `node --test scripts/lib/validate.test.mjs` | 41 tests, 41 pass, 0 fail |
| Working tree | `git status --porcelain` | only `?? .playwright-mcp/` (browser-tooling scratch, untracked - not this phase's) |
| Engine size | `scripts/lib/themes.mjs` | 732 lines, pure leaf (`node:fs/promises`, `node:path` only) |

Host note: on this machine (Node v24.19.0) the README's `node --test scripts/lib/` form exits 1
with `MODULE_NOT_FOUND` for the directory; the quoted glob
`node --test "scripts/lib/*.test.mjs"` runs the same 515 tests. Every plan uses the glob form.

**Primary recommendation:** two plans, two waves.

- **31-01 - Engine vocabulary, named-failure validation, deterministic resolution.**
  `themes.mjs` + `themes.test.mjs`. Extends `validateTheme`'s exact-set with the optional
  `effects` sibling and adds the exhaustive `EFFECT_PATHS`-driven tables plus
  double-resolve/shuffled-key/CRLF-BOM determinism fixtures.
- **31-02 - `THEME-05` pipeline reservation and the byte-inert proof.**
  `validate.mjs` + `validate.test.mjs`, then the full gate
  (`validate --strict`, `generate --check`, suite, `git status` artifact cleanliness).
  Wave 2 because its ordering test needs 31-01's engine error to exist.

No new dependencies, no new page, no mockup edits, no `themes.json` edit, no baseline re-record.

## User Constraints (from 31-CONTEXT.md)

### Locked decisions (D-01..D-06)

- **D-01:** Every numeric strength defaults to `0` (no visual output); every enum defaults to
  its most neutral value (box `style: "soft"`, `corner: "sharp"`, motion `kind: "pulse"`).
  `effects: {}` is fully neutral and emits nothing.
- **D-02:** Partial `effects` objects are valid: absent fields resolve to a complete
  deterministic shape. No all-or-nothing requirement.
- **D-03:** One new stable code `THEME-05-invalid-effect`, appended after `THEME-04`
  (fixed order preserved). The message names theme + dotted path + reason
  (`gundam_ui.effects.crt.scanlines: expected a number in [0,1], got 1.5`); enum failures
  list the allowed values.
- **D-04:** Failures are `ThemeError` instances with `{ code, path, reason }` fields
  (structural matching in tests and validate); the message is the human form of the fields.
- **D-05:** The pause contract is reserved now: the engine exports the attribute name
  (`data-reduce-effects`) and the selector that will honour it. The visible control and
  script wiring land in Phase 32/35.
- **D-06:** Table-driven `node:test` tables: one row per enum value (valid) and per invalid
  type/range/injection canary, determinism fixtures (double render, shuffled keys,
  CRLF/BOM), plus one generated exhaustive table iterating `EFFECT_PATHS` so a new field
  cannot be added without a test row.

Discretion: exact shared-formatter reuse, internal `EFFECT_*` representation, extra
injection canaries, where the reserved selector constant lives.

### Inherited hard constraints

- Zero npm dependencies, stock Node only; `themes.mjs` stays a pure leaf (node builtins only,
  no writes on import).
- Milestone locks: compact enum set (box `hard|soft|bevel` + `sharp|rounded`; CRT
  scanlines/glow/bloom; grain noise/vignette; motion `flicker|roll|pulse` + intensity),
  `--kdfx-` namespace, complete per-theme blocks (later phases), safety caps.
- Reject, never clamp. Determinism is a contract (fixed key order, CRLF/BOM normalisation,
  no Date/locale).
- Non-destructive: no mockup HTML, no `themes.json` edit, no artifact regeneration in this
  phase.

## Standard Stack

No new dependency. The phase reuses exactly what the engine already exports:

| Existing asset | Where | Reused for |
|---|---|---|
| `ThemeError` class | `themes.mjs:220-233` | Extended (backward compatibly) with `path` + `reason` detail fields |
| `isPlainObject` | `themes.mjs:235-237` (module-private) | Family/field object checks - stays private, no new export |
| `round2` | `themes.mjs:368` | The single 2-decimal formatter for strength acceptance and resolution |
| `validateTheme` exact-set block | `themes.mjs:269-288` | Gains the optional `effects` sibling key |
| `node:test` + `node:assert/strict` | every `*.test.mjs` | The tables and determinism fixtures |
| `loadThemes` BOM normalisation | `themes.mjs:645-656` | CRLF/BOM determinism fixture loads through the real loader |

Banned by the milestone and not used: any npm validator (ajv/zod), any CSS preprocessor, any
renderer or browser surface.

## The Effect Contract (schema as data)

Exactly the CONTEXT/milestone lock - 4 families, 9 fields, 0 or 1 sub-objects:

| Path | Kind | Allowed values | Neutral default | Cap (engine data) | Base variable | Flag variables |
|---|---|---|---|---|---|---|
| `box.style` | enum | `hard`, `soft`, `bevel` | `soft` | - | `--kdfx-box-style` | `--kdfx-box-style-{hard,soft,bevel}` |
| `box.corner` | enum | `sharp`, `rounded` | `sharp` | - | `--kdfx-box-corner` | `--kdfx-box-corner-{sharp,rounded}` |
| `crt.scanlines` | strength | finite, [0,1], 2 decimals | `0` | `{ alpha: 0.15 }` | `--kdfx-crt-scanlines` | - |
| `crt.glow` | strength | " | `0` | `{ blurPx: 10 }` | `--kdfx-crt-glow` | - |
| `crt.bloom` | strength | " | `0` | `{ alpha: 0.10 }` | `--kdfx-crt-bloom` | - |
| `grain.noise` | strength | " | `0` | `{ alpha: 0.08 }` | `--kdfx-grain-noise` | - |
| `grain.vignette` | strength | " | `0` | `{ alpha: 0.25 }` | `--kdfx-grain-vignette` | - |
| `motion.kind` | enum | `flicker`, `roll`, `pulse` | `pulse` | - | `--kdfx-motion-kind` | `--kdfx-motion-kind-{flicker,roll,pulse}` |
| `motion.intensity` | strength | " | `0` | `{ opacitySwing: 0.05, maxHz: 0.5 }` | `--kdfx-motion-intensity` | - |

`EFFECT_PATHS` is the single derived flatten in literal order:
`['box.style', 'box.corner', 'crt.scanlines', 'crt.glow', 'crt.bloom', 'grain.noise', 'grain.vignette', 'motion.kind', 'motion.intensity']`.
`EFFECT_DEFAULTS` is the derived complete neutral shape:

```json
{ "box": { "style": "soft", "corner": "sharp" },
  "crt": { "scanlines": 0, "glow": 0, "bloom": 0 },
  "grain": { "noise": 0, "vignette": 0 },
  "motion": { "kind": "pulse", "intensity": 0 } }
```

The cap numbers are the five already locked by ROADMAP Phase 32 success criterion 2
(scanline alpha <= .15, grain <= .08, vignette <= .25, glow blur <= 10px, motion opacity
swing <= .05 at <= .5 Hz). `crt.bloom` has no roadmap number; `{ alpha: 0.10 }` is the
engine-owned provisional cap, arbitrated by the Phase 35 composited-contrast test like every
other cap.

## Architecture Patterns

### Pattern 1: GRAMMAR-as-data, one canonical flatten

`EFFECT_SPEC` is the only literal home of families, fields, kinds, enum lists, defaults and
caps. `EFFECT_PATHS`, `EFFECT_VARS`, `EFFECT_FLAG_VARS`, `EFFECT_DEFAULTS` and `EFFECT_CAPS`
are all derived from it at module load. Every consumer (validator, resolver, tests, and later
the CSS renderer, strip rows and preview sections) iterates `EFFECT_PATHS` - never
`Object.keys()` of an authored object. Adding a field to `EFFECT_SPEC` automatically extends
the validator, the resolver, the defaults, the caps coverage and (via the coverage assertion)
forces a test row.

### Pattern 2: Exact-set at every level, reject before resolve

`validateEffects` checks, in this fixed order: `effects` is a plain object -> unknown families
(sorted, first named) -> each known family in `EFFECT_SPEC` order (plain object -> unknown
fields sorted -> each field in spec order, enum allowlist or strength grammar). `resolveEffects`
validates first (except for `undefined`, which is the neutral shape) and only then merges, by
iterating `EFFECT_PATHS` and reading authored values through `hasOwnProperty`. It never uses
`{ ...DEFAULTS, ...authored }` or `Object.assign`, so authored key order and prototype keys can
never reach the resolved shape.

### Pattern 3: Engine-owned constants, never the authored string

Enum values are accepted only by exact membership in a frozen allowlist, and every downstream
name (`--kdfx-*` base and flag variables) is derived from `EFFECT_SPEC`, not interpolated from
input. A strength is a number; enums are emitted from the frozen list. No authored string is
ever a variable name, selector fragment or CSS fragment.

### Pattern 4: `ThemeError` carries structure; the message is its human form

Existing fields (`theme`, `token`) are preserved; `path` and `reason` are added from the detail
argument (null when absent). Effect failures use one engine code,
`EFFECT_ERROR_CODE = 'theme-invalid-effect'`, with `path` = `effects.<family>.<field>` and
`reason` = the clause after the colon. `message` = `${themeKey}.${path}: ${reason}`, exactly
D-03's example shape. `validate.mjs` classifies on that code - never on message text.

### Pattern 5: Pause contract is data now, CSS later

`REDUCE_EFFECTS_ATTRIBUTE = 'data-reduce-effects'` and
`REDUCE_EFFECTS_SELECTOR = ':root[data-reduce-effects="true"]'` are exported and pinned by a
test. Nothing emits CSS for them this phase (that is Phase 32/35); the selector string is the
one later phases will honour and the later CSS-scan test will assert against.

## Architectural Responsibility Map

| Capability | Owner tier | File | Why |
|---|---|---|---|
| Effect vocabulary, validation, resolution, pause contract | Pure engine leaf | `scripts/lib/themes.mjs` | The engine owns the design vocabulary and is the only module with no disk/write side effects |
| Classification of an engine effect failure into the named finding family | Finding pipeline | `scripts/lib/validate.mjs` | Existing THEME-01..04 bucketing lives here; fixed order is a published contract |
| Proof: exhaustive tables, determinism, inertness | Test evidence | `scripts/lib/themes.test.mjs`, `scripts/lib/validate.test.mjs` | Every claim is a runnable assertion |
| Authored effect values | Data | `themes.json` | Out of scope this phase - authoring is Phase 34 |

## Validation Rules (decision record)

- **Strength policy - reject, never round or clamp.** Accept only `typeof raw === 'number'`,
  `Number.isFinite(raw)`, `!Object.is(raw, -0)`, `0 <= raw <= 1` and `raw === round2(raw)`.
  The last clause means accepted values are exactly the 101 canonical hundredths of [0,1]
  (measured this session: `round2` is a fixed-point filter over the whole grid - no grid value
  is rejected). `0.30000000000000004`, `0.555`, `1e-7`, `NaN`, `Infinity`, `-1`, `1.01`,
  `"0.5"`, `true`, `null`, `[0.5]` and `-0` are all rejected with a reason, never rewritten.
- **Enum policy.** Must be a string and exactly one of the frozen values (case-sensitive);
  the failure lists the allowed values.
- **Shape policy.** `effects` and every present family must be plain objects (arrays, null,
  strings, numbers rejected). Unknown family/field names are rejected by name; the sorted
  first key is reported so the error is independent of input key order.
- **Prototype canaries.** `__proto__`, `constructor` and `prototype` are not in the schema, so
  exact-set rejects them by name. Fixtures must be built through `JSON.parse` (an object
  literal `{ __proto__: ... }` sets the prototype instead of creating an own key).
- **Identity of error under reordering.** Two runs over shuffled key orders must produce the
  same first error (sorted unknown keys + spec-ordered known traversal).

## Determinism

- Resolution iterates `EFFECT_PATHS` in literal order, so resolved key order is fixed by the
  schema, not by input.
- `round2` is the only numeric formatter; no `toFixed`, no locale, no `String(number)` in any
  emitted name.
- Fixtures: double resolve deep-equal and `JSON.stringify`-equal; reversed family/field key
  order equal; `themes.json` written LF vs CRLF vs BOM+CRLF loaded through `loadThemes` and
  resolved equal (the existing `themes.test.mjs:802-836` pattern).
- Frozen tables are deep-frozen (shallow `Object.freeze` on the top level only is the classic
  hole); tests assert `Object.isFrozen` at every nested level.

## Inertness and the Byte Gate

Nothing in this phase changes `themes.json`, any renderer, any artifact or the baseline:

- `generate --check` must stay 26/26 and `byte-baseline.test.mjs` must pass **unmodified**
  (no re-record, no `KD_RECORD_BASELINE`).
- `validate --strict` stays 0/0: no shipped theme has `effects`, so no `THEME-05` finding can
  fire from real data. The bucket is proven with a synthetic `collectThemeFindings` fixture.
- `themes.data.test.mjs:167` (exact theme entry keys `[...TOKEN_KEYS]`) stays valid precisely
  because no `effects` key is authored.
- `themes.test.mjs:721` (exactly 10 `--kd-` declarations per block) stays valid because the
  effect namespace is `--kdfx-`.

## Test Strategy (the tables)

New tests in `themes.test.mjs` (baseline 35):

1. Vocabulary: group/field sets, `EFFECT_PATHS` literal pin and flatten property, base and
   flag variable names (`--kdfx-` prefix, unique, none equal a `--kd-*` var), defaults literal,
   caps coverage of every strength path and no caps on enum paths, deep frozenness.
2. Pause contract: attribute literal, selector contains it and starts `:root[`.
3. Accept table: `{}`; one family at a time; full object; each enum value; strengths at
   0/1/0.5/0.01/0.99; `validateTheme` with tokens + effects passes while a missing token still
   fails with `effects` present.
4. Reject table: non-objects, unknown families/fields, `__proto__`/`constructor`/`prototype`
   (JSON.parse fixtures), arrays, per-field wrong types, out-of-range, non-finite, >2 decimals,
   `-0`, and the injection canaries `</style>`, `;`, `}`, `url(`, `"`, `'`, `\` on every field -
   each asserting `ThemeError`, `code === 'theme-invalid-effect'`, the exact `path`, a non-empty
   `reason`, and that the message contains theme + path + reason.
5. `resolveEffects`/`isNeutralEffects`: completeness per single authored field, resolved key
   order, fresh result (mutation cannot touch defaults), never mutates input, neutrality table,
   double-shuffle determinism, CRLF/BOM through `loadThemes`.
6. Generated exhaustive table: a per-path fixture map whose keys must deep-equal
   `EFFECT_PATHS`, then iterate `EFFECT_PATHS` (so a new field fails the coverage assertion
   until a row exists).

New tests in `validate.test.mjs` (baseline 41): extend the fixed-order test with one theme
carrying a valid token set plus a bad effect, asserting a single
`THEME-05-invalid-effect` finding and `last(THEME-04) < first(THEME-05)`; and a
never-throws assertion for a malformed `effects` value.

## Pitfalls

1. **Exact-set regression.** Forgetting to allow `effects` in the extra-key filter breaks every
   future effects author and the existing token-set message. Test tokens+effects passes.
2. **Spread-merge determinism.** `{ ...DEFAULTS, ...authored }` preserves authored order; the
   shuffled-key test must assert resolved key order equals `EFFECT_PATHS`, not just deep equality.
3. **`__proto__` literal trap.** `{ __proto__: {} }` in source sets the prototype; canaries must
   come from `JSON.parse('{"__proto__": ...}')` to be own keys.
4. **Naive numeric checks.** `-0`, `1e-7` and `0.30000000000000004` pass `typeof/finite/range`
   checks; each needs an explicit reject row.
5. **`round2` misuse.** Never compare using `toFixed` strings; the shared formatter is the
   contract (`round2` is already exported and used by contrast).
6. **Bucket order.** Appending `THEME-05` before `THEME-04` or mixing effect errors into
   `THEME-01` violates D-03; the ordering test is the pin.
7. **Total-count pins.** The suite is 515 today; new tests raise it. Plans assert `fail=0`
   (and `pass >= 515`), never an exact total.
8. **Runner form.** Use `node --test "scripts/lib/*.test.mjs"`; the directory form fails on
   this host.
9. **Shallow freeze.** Nested enum lists/caps/default groups must be frozen too.
10. **Authoring creep.** Adding any `effects` to `themes.json` this phase moves 24 HTML
    artifacts and breaks `themes.data.test.mjs:167` - it is Phase 34's event, not this one.

## Assumptions Log

- **A1 (research):** no subagent-spawning tool exists in this runtime, so the researcher,
  planner and checker roles are executed inline in one context; this runtime note is recorded
  honestly (the Phase 27/30 precedent).
- **A2 (research):** the suite baseline is 515 tests (513 pass, 2 host skips) at HEAD
  `0da0520`, measured this session with the quoted-glob invocation.
- **A3 (research):** the schema is exactly the CONTEXT/milestone lock - 4 families, 9 fields,
  no `box.shadow`, no `grain.size`, vignette under `grain`.
- **A4 (research):** cap numbers come from ROADMAP Phase 32 criterion 2; bloom `0.10` is
  provisional engine data arbitrated later.
- **A5 (research):** `:root[data-reduce-effects="true"]` is the reserved selector form (the
  control will set the value `true` and remove it to restore); the attribute name is locked.
- **A6 (research):** the THEME-05 bucket is implemented now (D-03) with synthetic test data;
  real effect data only exists from Phase 34, which is what CONTEXT means by "wired" later.

## Open Questions (RESOLVED)

1. **Strength precision: reject >2 decimals or round them?** RESOLVED: reject
   (`raw === round2(raw)`) - "canonicalised by `round2`" is satisfied because every accepted
   value is a fixed point of the shared formatter, and STACK.md's reject list explicitly names
   `0.30000000000000004`.
2. **Is `-0` a valid strength?** RESOLVED: no - rejected by name (`-0`), matching PITFALLS C6's
   numeric arrivals list.
3. **One flat `EFFECT_VARS` or separate flag map?** RESOLVED: `EFFECT_VARS` = path -> base
   variable; `EFFECT_FLAG_VARS` = enum path -> value -> flag variable. Keeps iteration
   unambiguous (an enum value can never collide with a field name).
4. **Where do caps live?** RESOLVED: as `cap` metadata on each strength spec entry;
   `EFFECT_CAPS` is the derived path-keyed flatten, so there is one source of truth.
5. **What exactly is reserved for the pause control?** RESOLVED: two exports -
   `REDUCE_EFFECTS_ATTRIBUTE` and `REDUCE_EFFECTS_SELECTOR` - pinned by test, consumed in
   Phase 32/35.
6. **Does `THEME-05` land now?** RESOLVED: the bucket + ordering test land now (D-03); real
   data arrives in Phase 34.

## Sources

- `.planning/ROADMAP.md` Phase 31 (goal + success criteria 1-5) and Phase 32 criterion 2
  (cap numbers) - HIGH
- `.planning/REQUIREMENTS.md` EFFECT-01 - HIGH
- `.planning/phases/31-effect-vocabulary-validation/31-CONTEXT.md` (D-01..D-06) and
  `31-DISCUSSION-LOG.md` - HIGH
- `.planning/research/SUMMARY.md`, `ARCHITECTURE.md` (Patterns 1-3, 5), `STACK.md`
  (validation contract), `PITFALLS.md` (C6, C7, C9) - HIGH for mechanics, MEDIUM for
  aesthetic caps
- `scripts/lib/themes.mjs` (ThemeError :220, isPlainObject :235, validateTheme :269,
  round2 :368, loadThemes :637, renderThemeCss :707) - read this session
- `scripts/lib/themes.test.mjs` (10-`--kd-` pin :721, determinism :773-836) - read this session
- `scripts/lib/validate.mjs` (collectThemeFindings :507-562) and `scripts/lib/validate.test.mjs`
  (THEME-01..04 buckets/order) - read this session
- `scripts/lib/themes.data.test.mjs:167` (exact entry keys) and `scripts/lib/byte-baseline.test.mjs`
  - read this session
- Measured this session: `generate --check` 26/26, `validate --strict` 0/0,
  `node --test "scripts/lib/*.test.mjs"` 515 (513 pass, 2 skips), per-file suites 35/41,
  `round2` fixed-point grid check, `-0` JSON round-trip - HIGH
