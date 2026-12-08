---
phase: 21-reference-comparison-cmp-backfill
plan: 01
subsystem: ui
tags: [references, variants, image-headers, url-encoding, node-test]

requires: []
provides:
  - scripts/lib/references.mjs - IMAGE_EXTS, referenceKind, referenceTypeLabel, referenceUrl, imageSize, parseReferenceIndex, loadReferenceAssets, renderReferenceSection
  - scripts/lib/references.test.mjs - format fixtures, real-corpus sizing, INDEX exact-match, escaping, absence, clip rows and determinism coverage
affects: [21-02 variants wiring, 21-03 byte baseline]

actuals:
  tokens: 4750
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - Pure renderer plus one async loader: renderReferenceSection(entry, assets) is a pure function; loadReferenceAssets is the only disk-touching export.
    - Hand-written image header parser (PNG/JPEG/GIF/WebP/SVG) instead of an image library, keeping the zero-dependency constraint.
    - Per-segment encodeURIComponent (with the sub-delims it leaves bare, ( ) ! ' *, also encoded) then esc() on every interpolated value.

key-files:
  created:
    - scripts/lib/references.mjs
    - scripts/lib/references.test.mjs
  modified: []

key-decisions:
  - "AVIF stays unsized (null) by design - the UI-SPEC allows omitting width/height and CSS still caps at max-width:100%."
  - "The clip aria-label and badge share referenceTypeLabel(), so a non-video clip would say '{EXT} file' rather than falsely claiming 'video'; every real clip is .mp4."

patterns-established:
  - "Header parsing returns null on truncation, never throws, and accepts Buffer or Uint8Array."
  - "Maps are only ever key-looked-up, never iterated, so Map insertion order cannot change rendered bytes."

requirements-completed: [CATL-13]

coverage:
  - id: D1
    description: "Reference section renders real images at intrinsic size (capped by CSS), with lazy/async loading and folder-relative encoded URLs"
    requirement: CATL-13
    verification:
      - kind: unit
        ref: scripts/lib/references.test.mjs#real gundam reference: intrinsic size from the header, encoded folder-relative src, lazy image
        status: pass
    human_judgment: false
  - id: D2
    description: "Every reference shape is covered: formats, clips, INDEX source notes, escaping, absence and determinism"
    requirement: CATL-13
    verification:
      - kind: unit
        ref: scripts/lib/references.test.mjs#imageSize: GIF, WebP (VP8/VP8L/VP8X) and SVG headers, truncated variants return null
        status: pass
      - kind: unit
        ref: scripts/lib/references.test.mjs#real corpus: every non-AVIF image sizes from its header and every reference stays inside its folder
        status: pass
      - kind: unit
        ref: scripts/lib/references.test.mjs#determinism: two renders are byte-identical and Map insertion order never changes bytes
        status: pass
    human_judgment: false

duration: 14min
completed: 2026-12-08
status: complete
---

# Phase 21 Plan 01: Reference Metadata Module Summary

**Zero-dependency reference metadata module - INDEX notes, intrinsic PNG/JPEG/GIF/WebP/SVG sizing, per-segment URL encoding and the approved reference-section markup - pinned by 14 unit tests**

## Performance

- **Duration:** 14 min
- **Started:** 2026-12-08T11:03:00+08:00
- **Completed:** 2026-12-08T11:17:00+08:00
- **Tasks:** 2
- **Files modified:** 2 created

## Accomplishments

- `references.mjs` exposes the full API the variants page needs: classification (`referenceKind`, `referenceTypeLabel`), encoding (`referenceUrl`), header sizing (`imageSize`), INDEX parsing (`parseReferenceIndex`), one loader (`loadReferenceAssets`) and one pure renderer (`renderReferenceSection`).
- `imageSize` reads real headers for PNG, JPEG, GIF, WebP (VP8/VP8L/VP8X) and SVG; truncated or unknown buffers return `null` instead of throwing.
- 14 tests pin the real corpus (every non-AVIF image sizes, every URL stays inside its folder), the three exact INDEX matches, absence for `undefined`/`null`/`[]`, clip rows, hostile-basename escaping and Map-order determinism.

## Task Commits

1. **Task 1: One real image reference end-to-end** - `96c2336` (feat)
2. **Task 2: Every reference shape** - `5b27346` (test)

## Files Created/Modified

- `scripts/lib/references.mjs` - the reference metadata and rendering module (pure render functions + one async loader)
- `scripts/lib/references.test.mjs` - the module's 14-test unit suite

## Decisions Made

- AVIF stays unsized (`null`): the UI-SPEC explicitly allows omitting both attributes, and `max-width:100%` still caps the image. Every other format present in the repo sizes from its header.
- Parentheses are percent-encoded on top of `encodeURIComponent` (which leaves `( ) ! ' *` bare), matching the UI-SPEC's "parentheses become valid URL bytes" and the plan's `%28` acceptance check.
- The clip badge and aria-label both come from `referenceTypeLabel()`, so the accessible name can never claim "video" for a non-video file.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- `renderReferenceSection` and `loadReferenceAssets` are proven API for 21-02's variants wiring.
- No blocker: the module has no disk access in any render function, so `generate --check` can stay byte-deterministic once the data is injected.

---
*Phase: 21-reference-comparison-cmp-backfill*
*Completed: 2026-12-08*
