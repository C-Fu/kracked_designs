# Phase 26: URL-Synced Components Filter - Research

**Researched:** 2026-12-08
**Domain:** Client-side URL state on a generated static page (stock browser APIs, zero dependencies)
**Confidence:** HIGH

## Summary

The shipped `components.html` filter is one guarded inline IIFE (`COMPONENTS_FILTER_JS`) that owns a
q/theme/status state object, toggles server-rendered rows with `hidden`, and derives the visible count.
Phase 26 makes the query string the only filter state: restore-on-load, push-per-commit, `popstate`-only
re-application, and a writer contract that shares the address bar with the reader's hash session.

Two facts shape the plan:

1. **The reader core is shared by 23 pages.** `READER_CORE_JS` is composed into root `index.html`
   (`render.mjs:139`), `components.html` (`components.mjs:816`) and all 21 `<theme>_ui/variants.html`
   pages (`variants.mjs:170`). Its two history writers (`pushEntry`/`replaceEntry`,
   `reader.mjs:470-476`) currently replace `history.state` wholesale. A global edit therefore changes
   the bytes of 23 reader pages and forces a 22-entry byte-baseline refresh.
2. **The byte baseline pins exactly those artifacts.** `scripts/lib/fixtures/artifact-baseline.json`
   records 24 hashes: `catalogue.json`, `components.json`, `components.html` and the 21
   `variants.html` files; `index.html` is the documented exception and `theme-preview.html` is the only
   "new" artifact (`byte-baseline.test.mjs:97-111`).

**Primary recommendation:** deliver D-05's reader-side merge through a **second export of the same
reader-core source** used **only by `components.html`** (`READER_CORE_JS_MERGED`), so the artifact byte
delta of this phase is exactly `components.html`. The merge exists only because that page has two
history owners; root `index.html`'s reader/viewer coexistence keeps the unmerged core unchanged
(out of CATL-22 scope, noted as a residual). This reconciles 26-CONTEXT's "components.html only
artifact change" integration note with 26-UI-SPEC's D-05 reader-core row without forking behaviour
across the 21 variants pages that have a single history owner.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Query-string grammar on `components.html`: `?q=<text>&theme=<folder>&status=<status>`; empty/default params are omitted so a pristine URL is bare. The fragment (`#readme/...`) is never used for filter state. Parameter order is fixed as above for canonical URLs.
- **D-02:** On load, each param is validated against the page's own allowlists (theme = the generated option values, status = the four literal statuses, q = trimmed text with a length cap); an unknown/malformed value is dropped (that facet unfiltered) rather than erroring. The visible row count is derived from the restored filters, never stored. A fully valid URL restores the exact view.
- **D-03:** Every committed change pushes exactly one entry (`pushState`) with a canonical URL (D-01); text input is debounced (~250 ms of quiet) so a typed word is one entry, selects push immediately, and duplicate URLs are coalesced (no push when the URL is unchanged). Initial canonicalisation on cold load uses `replaceState`.
- **D-04:** `popstate` is the only listener for filter state; the handler re-reads the query string and applies it (idempotent). The reader drawer's own hash session keeps its separate listener concern: both coexist on the page, each acting only on its own part of the URL.
- **D-05:** One URL-writer contract prevents the two history owners from clobbering each other: any write from either side reconstructs the full URL preserving the other part (filter writes keep the current hash; reader writes keep the current query string) and merges `history.state` (`{...history.state, kdFilter}` / `{...history.state, kd}`) instead of replacing it wholesale.
- **D-06:** No localStorage anywhere; the URL is the only filter state. URL writes never reload the page (pushState/replaceState only). With JS disabled the full server-rendered list is intact and the toolbar stays hidden (existing hidden-until-wired pattern).

### Claude's Discretion
- Debounce constant and canonical encoding details (spaces as `+` vs `%20`) within D-01/D-03.
- Exact allowlist construction and validation order within D-02.
- Whether the count text is reused as-is or extended when restoring.
- Test shapes: URL round-trip fixtures, popstate application, malformed-value degradation, reader/filter coexistence (hash preserved across filter writes and vice versa).

### Deferred Ideas (OUT OF SCOPE)
- Storing sort/scroll in the URL (not needed).
- localStorage of recent filters (forbidden).
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CATL-22 | URL-synced filter state on `components.html` (shareable filtered views) | Grammar/allowlist/restore design below; writer contract across the two history owners; byte-delta reconciliation keeps the artifact set to `components.html` |
</phase_requirements>

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Query-string grammar (serialise/parse/validate) | Browser / Client | Static build (Node generator emits the helper source) | The URL is read and written at runtime; the generator only bakes the helper text and the DOM allowlists |
| History writes (`pushState`/`replaceState`) | Browser / Client | — | Only the page can move its own session history; guarded for `file://` |
| `popstate` re-application | Browser / Client | — | Back/Forward is a browser event; the handler must be idempotent and write nothing |
| Reader `history.state` merge | Browser / Client | Static build (reader core source) | The merge happens in the embedded reader script; the generator chooses which core variant each page composes |
| Allowlist source of truth | Static build (server-rendered DOM) | Browser / Client | Theme/status allowlists are the baked `<option>` values already in the page |
| Artifact generation and byte regression | Static build / test tier | — | `node scripts/catalog.mjs generate` + `node --test` are the only writers/checkers |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Browser History API (`pushState`, `replaceState`, `popstate`, `history.state`) | Living Standard | URL state and Back/Forward | The only way to change the address bar without a reload; already used by the reader/viewer |
| `URLSearchParams` | Living Standard | Not used | Its semantics (last-wins, `+`-as-space for names too) do not match the locked contract; the UI-SPEC fixes split-before-decode, first-wins, unknown-ignored |
| `decodeURIComponent` / `encodeURIComponent` | ECMAScript | Percent encoding | Pair with `+`→space mapping on read so both encodings interoperate |
| `Object.assign` | ECMAScript 2015 | `history.state` merge | The UI-SPEC names it; the page already relies on modern DOM APIs (`replaceChildren`, `CustomEvent`) |

### Supporting
| Built-in | Purpose | When to Use |
|----------|---------|-------------|
| `node:test` + `node:assert/strict` | Unit tests for pure helpers and script-text invariants | Every task |
| `node:vm`-free string assertions | The filter script is an inline string; behaviour is proven by pure helpers + UAT | Do not build a fake DOM |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Manual query parser | `URLSearchParams` | Rejected: last-wins, decodes names, `+` handling differs from the locked first-wins/split-before-decode contract |
| Scoped merged reader core | Global `READER_CORE_JS` edit | Global is one implementation but changes 23 reader pages and re-pins 22 baseline hashes for a merge only needed where two owners share entries |
| Pure helpers interpolated by `toString()` | Extract functions from the inline string at test time | Extraction is fragile; `reader.mjs` already ships `parseHash` with `${parseHash.toString()}` (reader.mjs:423, 913) |

**Installation:** none — zero dependencies, stock Node.

## Architecture Patterns

### System Architecture Diagram

```
location.search ──► parseFilterSearch(allowlists) ──► {q, theme, status}
                                                          │
                                                          ▼
                                          assign input/select values
                                                          │
                                                          ▼
                                   shipped apply() ──► rows hidden, count, echo, live (500ms)
                                                          ▲
location.hash (reader) ──► reader route glue ──► drawer   │
                                                          │
user input/select/clear/Esc ──► apply() ──► schedule/push ──┴──► writeUrl()
                                                              pathname + canonical search + hash
                                                              Object.assign({}, history.state, {kdFilter})
popstate ──► cancel timer ──► parse ──► assign ──► apply()      (never writes)
reader writes ──► Object.assign({}, history.state, {kd: ...})  (hash-only URLs keep search)
```

### Pattern 1: Pure helper as the single grammar source, shipped by `toString()`
**What:** `serialiseFilterSearch(state)` and `parseFilterSearch(search, themeValues, statusValues)`
are exported from `components.mjs`, unit-tested directly, and interpolated inside
`COMPONENTS_FILTER_JS` with `${...toString()}` (same pattern as `parseHash` in `reader.mjs`).
**When to use:** Always for this phase — one implementation, two consumers (test + browser).
**Constraint:** the helper source must contain no backtick and no `${` sequence (it is embedded in a
`String.raw` template) and must be self-contained ES5-safe browser code.

### Pattern 2: One writer per owner, merged `history.state`
**What:** the filter writer builds `location.pathname + canonicalSearch + location.hash` and merges
`kdFilter`; the reader core's two writers merge `kd`.
**When to use:** every history write on the page; no other writer is allowed.
**Guard:** both helpers are `try/catch`-wrapped; the visual apply happens first and outside the guard.

### Pattern 3: Restore before unveil
**What:** wiring check → parse/validate → assign + `apply(false)` → canonical `replaceState` if needed
→ attach listeners → `bar.hidden = false`, all in one synchronous task.
**Why:** a filtered URL must never flash the unfiltered list; the shipped hidden-until-wired pattern
already guarantees the no-JS/no-wiring failure branch.

### Anti-Patterns to Avoid
- **Writing history from the `popstate` handler:** creates a write loop and breaks Back. The handler
  only re-reads and applies.
- **Assigning an unvalidated value to `select.value`:** an unknown value silently selects nothing
  (`selectedIndex = -1`), so allowlist first.
- **Using the 500 ms announcement timer for the 250 ms URL debounce (or vice versa):** two independent
  timers with different jobs.
- **Rebuilding the URL from scratch:** always start from `location.pathname` and carry the other
  owner's part verbatim.
- **`location.hash =` / `location.search =` / `location.reload()`:** navigation writes; forbidden.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Percent encoding | A custom encoder | `encodeURIComponent` / guarded `decodeURIComponent` | Correct UTF-8 handling; only the `+` mapping is added by hand |
| History state plumbing | A mega-router owning both parts | Two owners + namespaced state keys (`kd`, `kdFilter`) | The reader/viewer routing is shipped and stable; a merged router would regress it |
| DOM filtering | A second filtering path for restored state | The shipped `apply()` after property assignment | No synthetic events, no duplicate logic, count stays derived |
| Fake DOM test harness | A hand-rolled DOM | Pure helper tests + script-text invariants + browser UAT | Zero deps, and the UI-SPEC's contract is observable in script text and a browser |

## Runtime State Inventory

Not a rename/refactor phase. Still, the history entries are runtime state:

| Category | Items Found | Action Required |
|----------|-------------|-----------------|
| Stored data | none (no localStorage/sessionStorage by D-06) | none |
| Live service config | none | none |
| OS-registered state | none | none |
| Secrets/env vars | none | none |
| Build artifacts | `components.html` (committed generated artifact) + one byte-baseline fixture hash | regenerate and re-pin deliberately |

## Common Pitfalls

### Pitfall 1: Encoding asymmetry
**What goes wrong:** spaces serialise as `%20` but a hand-typed or external URL uses `+`; the query
then does not restore.
**How to avoid:** serialise with `encodeURIComponent`; on read map `+`→space **before** `decodeURIComponent`.
**Warning signs:** `?q=read+me` restores as `read+me`.

### Pitfall 2: Malformed percent escapes throw
`decodeURIComponent('%E0%A4%A')` throws `URIError`. Guard each pair; drop only that parameter.

### Pitfall 3: Split after decode
An encoded `&` or `=` inside `q` must survive. Split on `&`, then at the first `=`, then decode.

### Pitfall 4: Duplicate/unknown params
First occurrence of a known name wins (even if invalid); unknown names and empty pairs are ignored.

### Pitfall 5: No-write-in-popstate
The handler must cancel the pending debounce and never push/replace. Test by slicing the handler body.

### Pitfall 6: Hash clobbering
The filter URL is `location.pathname + canonical + location.hash`; never `location.pathname + canonical`.
Reader writes are hash-only URLs (search preserved) or `pathname + search` on dismiss (search preserved).

### Pitfall 7: State clobbering
`pushState(state, ...)` replaces the entry's state object. Both writers must spread the existing state.

### Pitfall 4b: `history.state` may be `null`
`Object.assign({}, history.state, {...})` is safe; a manual key loop must guard null.

### Pitfall 8: Restore announcement spam
The shipped 500 ms live-region timer fires on every `apply()`. Cold restore passes an `announce=false`
flag (or applies before the announcement path is armed); `popstate` keeps the shipped coalesced announcement.

### Pitfall 9: Canonical replace on cold load
Only write `replaceState` when `location.search` is non-empty and differs from the canonical search;
a bare or already-canonical URL must produce zero history calls (UAT row 2).

### Pitfall 10: `maxlength` and the parser cap drifting
One server-side constant (`FILTER_QUERY_MAX = 200`) feeds both the input attribute and the interpolated
parser; the test pins both.

### Pitfall 11: Shared working tree
Concurrent sessions modify `index.html` and other artifacts. Gates must be scoped (explicit JSON/HTML
paths, focused suites); never assert global `git status` cleanliness or re-record the whole baseline
while foreign work is uncommitted.

## Code Examples

### Canonical serialise (shape, not final code)
```js
// fixed order, empties omitted, encodeURIComponent (%20 spaces, %2B literal plus)
q=read me  → "?q=read%20me"
```

### Read (shape)
```js
// strip "?", split "&", first "=", first occurrence per known name
// decode: decodeURIComponent(raw.replace(/\+/g, " "))
// theme ∈ option values; status ∈ the four literals; q trimmed/collapsed/capped
```

### Guarded write (shape)
```js
function writeUrl(mode) {
  var canonical = serialiseFilterSearch(state());
  if (canonical === location.search) return;
  try {
    var merged = Object.assign({}, history.state, { kdFilter: state() });
    var url = location.pathname + canonical + location.hash;
    if (mode === "push") history.pushState(merged, "", url);
    else history.replaceState(merged, "", url);
  } catch (e) {}
}
```

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Scoping the reader merge to `components.html` satisfies D-05 because only that page has the filter owner | Summary / Plan | D-05 is judged reduced; mitigated because root's second owner is the viewer, not the filter, and its behaviour is unchanged by this phase |
| A2 | Browser UAT can run over a local HTTP server in the executing session | Pitfalls | Rows recorded as unconfirmed backstops, never claimed passed |

**If this table is empty:** All claims in this research were verified or cited — no user confirmation needed.

## Open Questions (RESOLVED)

1. **Does the reader-side merge regenerate every reader page?**
   - What we know: `READER_CORE_JS` is embedded by 23 pages; the byte baseline pins 22 of them plus `components.html`.
   - Resolution: **RESOLVED — no.** One core source is parameterised into `READER_CORE_JS` (default) and `READER_CORE_JS_MERGED`; only `components.html` composes the merged variant. Byte delta is exactly `components.html`.
2. **Where do the grammar helpers live?**
   - RESOLVED: exported pure functions in `components.mjs`, interpolated into the inline script via `toString()` and unit-tested directly.
3. **Spaces as `+` or `%20`?**
   - RESOLVED: write `%20` via `encodeURIComponent`; read accepts both by mapping `+` to space before decoding.
4. **Is the visible count stored in the URL?**
   - RESOLVED: never; `apply()` derives it from visible rows after restoration.
5. **What happens to uncommitted typed text on Back?**
   - RESOLVED: discarded; `popstate` re-reads the URL (the URL is the only state).
6. **How is DOM behaviour tested with zero dependencies?**
   - RESOLVED: pure-helper tables + script-text invariants in `node:test`; the UI-SPEC browser UAT matrix covers the runtime behaviour.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | generators/tests | ✓ | v26.13.1 | — |
| git | baseline/diff gates | ✓ | 2.55.0.windows.5 | — |
| `gsd-sdk` | phase init/verification | ✓ | v0.1.0 | `node ~/.agents/gsd-core/bin/gsd-tools.cjs` |
| Browser (Playwright MCP) | UAT matrix | session-dependent | — | Record rows as unconfirmed backstops |

**Missing dependencies with no fallback:** none.

## Security Domain

### Applicable ASVS Categories
| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | — |
| V3 Session Management | no | no stored session state (URL only) |
| V4 Access Control | no | — |
| V5 Input Validation | yes | allowlist validation against baked DOM options; length cap; guarded decode; no selector/regex construction from URL values |
| V6 Cryptography | no | — |

### Known Threat Patterns for this stack
| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Reflected XSS via URL params | Tampering | Values only reach `input.value` / `select.value` / allowlisted comparisons; never `innerHTML`; echo built with `textContent` |
| Selector/regex injection | Tampering | Allowlist equality, never `querySelector(userValue)` or `new RegExp(userValue)` |
| Malformed-encoding DoS | Denial of Service | Per-pair guarded decode; a bad pair is dropped, the page still filters |
| History spoofing | Spoofing | `history.state` is read only to merge; the URL always decides what is filtered |

## Sources

### Primary (HIGH confidence)
- `.planning/phases/26-url-synced-components-filter/26-CONTEXT.md` (D-01..D-06, integration notes)
- `.planning/phases/26-url-synced-components-filter/26-UI-SPEC.md` (approved 2026-12-08; grammar, allowlist, writer contract, invariants, UAT matrix)
- `scripts/lib/components.mjs:535-652` (`COMPONENTS_FILTER_JS`), `:765-789` (toolbar markup), `:812-817` (reader region)
- `scripts/lib/reader.mjs:408-901` (`READER_CORE_JS`), `:455-494` (writers/dismiss), `:903-929` (`README_ROUTE_JS`)
- `scripts/lib/render.mjs:135-140` (root reader region), `:553-577` (root routing conventions)
- `scripts/lib/variants.mjs:166-171` (variants reader region)
- `scripts/lib/artifacts.mjs:59-74` (26-artifact map)
- `scripts/lib/byte-baseline.test.mjs:58-111` (24 pinned artifacts; index exception; new artifact)
- `.planning/milestones/v1.2-phases/11-components-filter-live-search-on-components-html/11-CONTEXT.md`, `11-UI-SPEC.md` (shipped filter contract)
- `scripts/lib/components.test.mjs:544-573` (current script pins to be succeeded: line 566 forbids all history use)

### Secondary (MEDIUM confidence)
- MDN History API semantics (pushState/replaceState/popstate) as recorded in `.planning/milestones/.../STACK.md` research conventions.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — only platform APIs, no packages.
- Architecture: HIGH — writers and artifact map read directly from source this session.
- Pitfalls: HIGH for encoding/history semantics; MEDIUM for browser UAT availability.

**Research date:** 2026-12-08
**Valid until:** 2027-01-07 (stable platform APIs)
