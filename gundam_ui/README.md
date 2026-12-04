# HOME-SPEC // Personal Household Inventory UI System

A single-page, interactive personal home inventory UI system and component reference modeled after mechanical line-art schematics and exploded-view technical blueprints.

---

## Original Prompt

> "Generate a one page html mockup for a inventory web app for homes, not enterprise. lots of negative space, preserve color, style, and everything else necessary to show UI components. have some interactivity, and clear separation between UI components for AI reference."

---

## Visual & Material Translations (Mecha Blueprint to Home UI)

| Reference Element | Visual / Material Attribute | UI System Translation |
| :--- | :--- | :--- |
| **Negative Space** | Pure white drafting sheet background (`#FFFFFF`) | High-key white canvas (`bg-white`) with generous vertical rhythm (`space-y-20`) and airy container padding so components read as isolated schematic assemblies. |
| **Line Art & Outlines** | Crisp, uniform black ink borders | Consistent `1.5px solid #111318` borders (`border-[1.5px] border-ink`) paired with hard, zero-blur offset drop shadows (`4px 4px 0px #111318`). |
| **Primary Armor Plates** | Cobalt / Armor Blue (`#3B82C4`) | Active room filter tabs, primary action buttons (`+ Log Home Item`), active inspection highlights, and warranty gauge bars. |
| **Warning Trim & Thrusters** | Alert Crimson (`#D63638`) | Maintenance/low-stock KPI callout cards, critical alerts (`RESTOCK AA CELLS`), and missing sub-part highlights. |
| **Caution Vents & Sensors** | Caution Amber (`#F2A922`) | Residence tags (`42 MAPLE ST`), due-soon maintenance badges (`DESCALE DUE SOON`), and schematic focal nodes. |
| **Inner Mechanical Frame** | Cool Chassis Grey (`#F4F6F8` / `#4A5058`) | Input fields, secondary spec strips, inactive stepper controls, and technical metadata labels. |
| **Technical Stencils** | Tabular monospace typography | `JetBrains Mono` for serial numbers, room coordinates, part codes, and component tags (`CMP-01`–`CMP-07`), paired with `Inter` for clean household readability. |

---

## Key Features & Isolated UI Components

Every UI section is wrapped in a semantic container with an explicit `data-component` attribute and header badge for unambiguous AI parsing and frontend reference:

1. **`CMP-01 // TOP_NAV_BAR` (Household Header & Search)**
   - Custom vector house-emblem badge with residence tag (`42 MAPLE ST`).
   - Real-time global search bar filtering across item names, serial codes, rooms, and shelf spots.
   - Primary `+ Log Home Item` trigger button.

2. **`CMP-02 // HOUSEHOLD_KPI_STRIP` (Live Aggregate Readouts)**
   - Four auto-updating telemetry cards tracking total logged items, sum of individual stock pieces, estimated household replacement value (USD), and active maintenance/restock alerts.

3. **`CMP-03 // ROOM_ZONE_FILTER` (Spatial Room Selector)**
   - Interactive room tabs (`ALL ZONES`, `KITCHEN & PANTRY`, `LIVING ROOM`, `GARAGE & TOOLS`, `HOME OFFICE`, `UTILITY CLOSET`) with live item counts.
   - Quick-filter toggle to isolate items needing attention (`NEEDS ATTENTION ONLY`).

4. **`CMP-04 // ITEM_SPEC_CARD_GRID` (Household Item Cards)**
   - Responsive card grid displaying serial codes, room/shelf locations, unit values, sub-part verification counts, and status badges.
   - Interactive `−` / `+` quantity steppers on every card that dynamically recalculate household totals.

5. **`CMP-05 // EXPLODED_ITEM_INSPECTOR` (Sub-Assembly & Care Breakdown)**
   - Clicking any item card loads its exploded schematic overview, warranty lifecycle progress bar, interactive accessories/consumables checklist, and live-editable care/storage notes.

6. **`CMP-06 // QUICK_LOG_MODAL` (Item Entry Dialog)**
   - Interactive modal form allowing users to log new personal household items with room assignment, shelf spot, quantity, estimated value, and condition status directly into the live state.

7. **`CMP-07 // UI_PRIMITIVES_SPEC_SHEET` (Atomic Design Tokens)**
   - Standalone reference block showcasing color swatches with hex values, button variants, stepper controls, and status badges.