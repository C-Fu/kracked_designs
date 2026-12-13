---
phase: "49"
slug: "discovery-contract-tests"
status: approved
shadcn_initialized: false
preset: none
created: "2026-12-13"
---

# Phase 49 — UI Design Contract

> Visual and interaction contract for frontend phases. Generated for the phase's only UI surface: one hero-nav link on the root catalogue page.

---

## Design System

| Property | Value |
|----------|-------|
| Tool | none |
| Preset | not applicable |
| Component library | none (hand-written HTML + CSS in `scripts/lib/render.mjs`) |
| Icon library | none |
| Font | Inherited `--kd-font-mono` from the root page theme tokens |

---

## Spacing Scale

No new spacing tokens. The atlas link is a plain `<a>` inside the existing `.index-nav`, so it inherits the nav's rules unchanged:

| Token | Value | Usage |
|-------|-------|-------|
| nav gap | 0 20px (0 14px under the mobile breakpoint) | Between nav links |
| nav link min-height | 30px (26px under the mobile breakpoint) | Tap target |

Exceptions: the inherited off-grid values are pre-existing `.index-nav` CSS and must not be "fixed" in this phase — 14px mobile gap, 26px mobile tap target, 30px desktop tap target.

---

## Typography

| Role | Size | Weight | Line Height |
|------|------|--------|-------------|
| Nav link (Body) | 11px | inherited from `.index-nav` | inherited |

The nav sets `text-transform: uppercase` and `letter-spacing: .08em`; the link label is written in sentence case in the source and rendered uppercase like every sibling link.

---

## Color

| Role | Value | Usage |
|------|-------|-------|
| Dominant (60%) | Page background from the root theme tokens | Background surfaces |
| Secondary (30%) | `var(--kd-text-muted)` | Resting nav link text |
| Accent (10%) | `var(--kd-accent-alt)` | Nav link hover/focus underline only |
| Destructive | not applicable | No destructive actions |

Accent reserved for: the hover/focus-visible underline of nav links (light mode uses `var(--kd-accent)`); never for resting link text.

---

## Copywriting Contract

| Element | Copy |
|---------|------|
| Nav link label | `Design atlas` |
| Primary CTA | not applicable |
| Empty state heading | not applicable |
| Empty state body | not applicable |
| Error state | not applicable |
| Destructive confirmation | not applicable |

Placement: directly after the `Theme preview` link, before the in-page anchors (`Browse themes`, `Upcoming themes`).

---

## UI Considerations

Applicable state considerations resolved: 3 covered, 1 backstop, 0 unresolved

| Category | Element(s) | Status | Resolution / Reason |
|----------|------------|--------|---------------------|
| hover | hero nav link | ✅ covered | Hover turns the label to `var(--kd-text)` and shows the accent bottom border, exactly like every sibling link |
| focus | hero nav link | ✅ covered | `:focus-visible` shares the hover treatment; the link keeps the native focus outline and a 30px (26px mobile) tap target |
| long-text | nav link label | 🧪 backstop | The label is two short words; the nav wraps (`flex-wrap: wrap`) so a longer label can never overflow the masthead |
| empty | not applicable | — | A static anchor has no empty state |

---

## Registry Safety

| Registry | Blocks Used | Safety Gate |
|----------|-------------|-------------|
| none | none | not applicable |

---

## Checker Sign-Off

- [x] Dimension 1 Copywriting: PASS
- [x] Dimension 2 Visuals: PASS
- [x] Dimension 3 Color: PASS
- [x] Dimension 4 Typography: PASS
- [x] Dimension 5 Spacing: PASS (FLAG: inherited off-grid nav values recorded as exceptions)
- [x] Dimension 6 Registry Safety: PASS
- [x] Dimension 7 Inventory Provenance: n/a (no design system to enumerate)

**Approval:** approved 2026-12-13
