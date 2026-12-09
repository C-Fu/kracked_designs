# Phase 31: Effect Vocabulary & Validation - Context

**Gathered:** 2026-12-09
**Status:** Ready for planning

<domain>
## Phase Boundary

`themes.json` themes can carry an optional `effects` object that the engine validates with the same named-failure discipline as tokens, resolving absent fields to neutral defaults without changing a single artifact byte. A theme without `effects` validates exactly as today; every family/field accepts exactly its closed enum allowlist or a finite numeric strength in [0,1] canonicalised to 2 decimals by one shared formatter; out-of-range/non-finite/wrong-type values are rejected with a named error (never clamped). Unknown families/fields, `__proto__` and injection canaries (`</style>`, `;`, `}`, `url(`, quotes, backslash) fail by name before any output exists; enums map to engine-owned constant fragments, never the authored string. Double render, shuffled key order and CRLF/BOM inputs resolve identically, with exhaustive unit tables. `validate --strict` and `generate --check` are green with all 26 artifacts byte-identical: the vocabulary stays inert until data or CSS consumes it.

Requirement in scope: EFFECT-01 (.planning/REQUIREMENTS.md). No UI hint (vocabulary only; no visible surface). Milestone locks still binding: compact enum set (box style hard|soft|bevel + corner sharp|rounded; CRT scanlines/glow/bloom; grain noise/vignette; motion kind flicker|roll|pulse + intensity), `--kdfx-` namespace, complete per-theme blocks, safety caps.

</domain>

<decisions>
## Implementation Decisions

### Neutral defaults
- **D-01:** Every numeric strength defaults to `0` (no visual output); every enum defaults to its most neutral value (box `style: "soft"`, `corner: "sharp"`, motion `kind: "pulse"`). A theme declaring `effects: {}` is fully neutral and emits nothing.
- **D-02:** Partial `effects` objects are valid: absent fields resolve to defaults, producing a complete deterministic resolved shape (success criterion 1's literal reading). No all-or-nothing requirement.

### Error contract
- **D-03:** One new stable code `THEME-05-invalid-effect`, appended after `THEME-04` (fixed order preserved). Message names theme + dotted path + reason (e.g. `gundam_ui.effects.crt.scanlines: expected a number in [0,1], got 1.5`); enum failures list the allowed values.
- **D-04:** Failures are `ThemeError` instances with `{ code, path, reason }` fields (structural matching in tests and validate), the message being the human form of the same fields.

### Pause hook reservation
- **D-05:** The pause-control contract is reserved now: the engine exports the attribute name (`data-reduce-effects`) and the selector that will honour it, while the visible control and script wiring land in Phase 32/35. Vocabulary complete early; no dead UI in this phase.

### Test shape
- **D-06:** Table-driven `node:test` tables: one row per enum value (valid) and per invalid type/range/injection canary, plus determinism fixtures (double render, shuffled keys, CRLF/BOM), plus one generated exhaustive table iterating `EFFECT_PATHS` so a new field cannot be added without a test row.

### OpenCode's Discretion
- Exact shared 2-decimal formatter reuse (`round2`) and canonicalisation details.
- Exact `EFFECT_SPEC`/`EFFECT_PATHS`/`EFFECT_DEFAULTS` internal representation within D-01/D-02 (architecture research already sketched names).
- Injection-canary fixture list beyond the required set.
- Where the reserved selector constant lives and how the CSS-scan test will assert it in later phases.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap, requirements & research (this milestone)
- `.planning/ROADMAP.md` § Phase 31 — goal, success criteria 1–5, cross-cutting constraints
- `.planning/REQUIREMENTS.md` — EFFECT-01 text
- `.planning/research/SUMMARY.md` + `STACK.md` + `ARCHITECTURE.md` + `PITFALLS.md` — v2.1 research: GRAMMAR-as-data extension (`EFFECT_SPEC`, `EFFECT_PATHS`, `EFFECT_VARS`, `EFFECT_DEFAULTS`, `EFFECT_CAPS`), reject-never-clamp, `--kdfx-` naming rationale, injection surface
- `.planning/PROJECT.md` / `.planning/STATE.md` — constraints, gate, tooling notes

### Codebase
- `scripts/lib/themes.mjs` (+ `themes.test.mjs`) — the engine gaining `EFFECT_*` vocabulary; `validateTheme`'s exact-set must allow the optional `effects` sibling key; existing `ThemeError`, `round2`, GRAMMAR-as-data patterns
- `scripts/lib/validate.mjs` (+ tests) — the THEME-01..04 finding pipeline where THEME-05 will surface (Phase 35 wires it; this phase keeps the code available)
- `scripts/lib/manifest.mjs` / `mockups.json` / `themes.json` — input shapes
- `scripts/lib/fixtures/artifact-baseline.json` / `byte-baseline.test.mjs` — the byte gate proving ∅ artifact delta

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `TOKEN_SPEC`/`GRAMMAR`-as-data + `validateTheme`/`ThemeError` in `themes.mjs`: the exact pattern to extend for effects (architecture research: one derived `EFFECT_PATHS` flatten).
- `round2`: shared 2-decimal formatter.
- `themes.test.mjs` exact-count pins (e.g. exactly 10 `--kd-` declarations per block) that constrain naming (`--kdfx-`).

### Established Patterns
- Reject, never clamp; named failures with structural fields.
- Determinism: fixed key order, CRLF/BOM normalisation, no Date/locale.
- Successor invariants replace retired pins same-change.

### Integration Points
- `themes.json` per-theme objects gain the optional `effects` key; the engine resolves defaults.
- No renderer consumes it yet: all 26 artifacts must stay byte-identical (the inert proof).

</code_context>

<specifics>
## Specific Ideas

- The vocabulary is a contract before it is a feature: `EFFECT_PATHS` is the single enumeration both validation and (later) CSS emission and preview rows derive from, so the schema cannot drift between the three consumers.

</specifics>

<deferred>
## Deferred Ideas

- Visible pause control and CSS honoring `data-reduce-effects` — Phases 32/35.
- Real CRT curvature (EFFECT-07, v2).

</deferred>

---

*Phase: 31-Effect Vocabulary & Validation*
*Context gathered: 2026-12-09*
