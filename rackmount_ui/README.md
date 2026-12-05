# HomeLAB.my // APPLIANCE-RACK-4U

A single 4U rackmount appliance rendered as a physical front panel, with brushed dark metal, machined screws, a rocker switch, silk-screened legends and a green VFD that a buy-back calculator drives in real time.

---

## Original Prompt

> Generate a one page html mockup for a tactile 4U rackmount appliance front panel, brushed dark metal with status LEDs and toggle banks, photoreal hardware detail with clear separation between UI components for AI reference.

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

The subject is generic 19-inch rack hardware; there is no archived photographic reference for this theme, so the translation below is read from the panel itself.

---

## Design Language & System

The page is not a dashboard wearing hardware colours, it is hardware. A 19-inch rack cabinet frame sits on a scanline-and-vignette backdrop, two rack ears with four hex screws each, and inside it the 4U faceplate exists only as a surface: the panel is built from layered inset and outset box-shadows rather than borders, so every control reads as either milled into the steel or mounted on top of it. The neutrals reuse GitHub's dark-mode slate ramp (#21262D, #30363D, #8B949E), which keeps the hardware colourless so that the one saturated colour, safety orange, reads as a painted switch paddle and the one luminous colour, phosphor green, reads as an emissive display.

The information hierarchy is physical rather than visual. Reading left to right you meet the populated drive bays, then the analogue controls with their master mains switch, then the readouts. The page title is silk-screened, the explanatory copy is engraved small caps in monospace, and the numbers that matter are the only things allowed to glow. A hatch of repeated dark lines across the body and a radial darkening at the edges sell the idea that the whole assembly sits inside a dim server room.

### Colour Tokens

| Token | Hex | Used for |
| :--- | :--- | :--- |
| Rack Void | `#08090A` | Body background beneath the scanline hatch and radial vignette. |
| Panel Steel | `#14171A` | The 4U faceplate itself, darker than the elements it carries. |
| Bay Inset | `#21262D` | Recessed drive bays and inspector wells, the darkest non-void surface. |
| VFD Phosphor | `#00FF66` | Emission monitor digits, seat counter and the live link LEDs. |
| Warning Amber | `#FFAA00` | Second-priority LED for the power tariff readout. |
| Safety Orange | `#FF5722` | Rocker paddle, rotary pointer, selection border and the model plate text. |
| Silk Screen | `#8B949E` | Engraved legends, spec footer, and all secondary monospace copy. |

### Type

Three faces do three jobs. Chakra Petch carries headings, the brand lock-up and the bank labels; its squared terminals and cut corners belong to an instrument panel rather than a website. Share Tech Mono via the .mono utility carries every readout, port tag, metric label and price so that all numbers align on a grid. Space Grotesk is requested alongside them but the visible panel text is set in Chakra Petch and Share Tech Mono, which keeps the page coherent. Legends are set in tiny tracked-out uppercase, which is exactly how a real faceplate is silk-screened.

### Density & Materials

Density is high for a single screen: seven service bays, four routing toggles, a rotary knob, a slider, two LED states, a rocker and a VFD panel within one 4U strip. Separation comes from material contrast, not whitespace, so each bay is a distinct recessed well with its own inner shadow. Gradients are linear top-to-bottom to imitate light falling on a brushed surface, with a 1px white inset highlight on every chamfer; the conic gradient on the rotary knob fakes radial machining marks. Nothing is rounded by more than 4px except the screw heads and the knob, because hardware is mostly square.

---

## Visual & Material Translation

| Reference Element | Visual / Material Attribute | UI System Translation |
| :--- | :--- | :--- |
| **Rack cabinet** | 2px slate border, 60px black drop shadow, an outer frame wider than the faceplate | The max-w-7xl frame with p-2 to p-4 and shadow-[0_20px_60px_rgba(0,0,0,0.95)] so the panel floats like an appliance in a rack bay |
| **Rack ears** | Narrow vertical strips protruding beyond the faceplate | Two absolute-positioned w-4 to w-6 columns with -left-3 and -right-3 offsets, each holding four .hex-screw heads |
| **Machined hex screws** | Brushed steel head with a chamfered hexagonal recess | .hex-screw: a radial-gradient disc, 1px light border, and a clip-path hexagon punched through via ::after |
| **Brushed faceplate** | Top-lit metal with a dark inset at the bottom | .chassis-bevel: linear-gradient(180deg) plus three stacked inset and outset shadows, no border colour of its own |
| **Silk-screen printing** | Small tracked uppercase stencilled directly on steel | text-[10px] to text-xs uppercase tracking-widest in Share Tech Mono beside every control |
| **Recessed drive bay** | A cut-out in the plate with a shadow cast down into it | .bay-inset: near-black fill, 1px border and an inset 6px shadow; used for bays and inspector wells alike |
| **VFD display** | Boxy green inset display with phosphor bleed | .vfd-display: dark green ground, #00FF66 text, 8px text-shadow glow and a 12px inset shadow to black it out around the edges |
| **Selector switch paddle** | Painted orange paddle that physically travels | .rocker and .rocker-paddle: a 44x72 shell whose paddle is 30px tall and moves from top:4px to top:34px while fading to slate in .off |
| **Analogue knob** | Knurled metal wheel with an orange index mark | .rotary-knob: conic-gradient from 180deg for the knurl and a 4x18px .rotary-indicator, rotated by script to 20deg + seats/100 * 240deg |
| **Status lamp** | Point LED with a hot centre | .status-led: 8px disc, 8px glow, inset white specular highlight; .amber and .off variants plus a 1.2s .blink keyframe |

---

## Key Features & Isolated UI Components

Each row is individually addressable: the identifier names the region of the page, not just a style.

| ID | Component | What it is |
| :--- | :--- | :--- |
| `CMP-01` | **Rack Ears & Hex Fasteners** | Two absolute columns outside the faceplate, each with four .hex-screw heads, that make the panel read as bolted into a cabinet. |
| `CMP-02` | **Silk-Screen Header Strip** | Model plate (MODEL: HL-4U-MYS), HOMELAB.MY wordmark with the SERIES 1.5 chip, and a three-lamp telemetry bus for quorum, tariff and data residency. |
| `CMP-03` | **Hot-Swap Service Bays** | #serviceList, seven compact bays rendered from the services array, each with a link LED, name, port tag, the SaaS product it replaces, and a READY stamp. |
| `CMP-04` | **Tenant Capacity Calibrator** | The #knobGraphic rotary wheel, a #seatCountDisplay VFD, and the #seatSlider stepping 5 to 100 seats with Micro, SME and Corp end labels. |
| `CMP-05` | **Bus Routing Toggles** | Four .category-toggle checkboxes, each carrying a data-cost and optionally data-fixed, that add a per-seat or flat monthly charge to the SaaS total. |
| `CMP-06` | **Mains Power Rocker** | #masterPower, the isolation-relay rocker whose .off state also clears or restores every .status-led on the panel. |
| `CMP-07` | **Amortization Monitor** | The VFD panel with CAPEX breakeven months, SaaS bill with 8% SST, hardware opex, net monthly saving and the three-year cumulative return. |
| `CMP-08` | **Hardware Spec Inspector** | The bay well under the monitor showing the selected appliance's name, description, the product it replaces, its port and runtime, plus a TEST TELEMETRY button. |
| `CMP-09` | **Ventilation Footer** | Ventilation, chassis gauge and jurisdiction legend on the left, six tally bars tallied to five dark and one orange. |

---

## Reference Material

Built from the prompt alone; no external reference images are archived for this theme.

---

## Files

- `index.html` — The complete 4U appliance: cabinet, ears, faceplate, three-column chassis bay, VFD monitor, inspector, and the inline script that renders the service list and recalculates the amortization figures.

---

## Notes

- The recorded prompt is reconstructed; it was written from the panel's code and palette rather than taken from an original brief.
- The financial model is real arithmetic, not decoration: 8% SST on the selected SaaS lines, a fixed RM 24 monthly hardware cost for 65 watts, a RM 10,000 capex, and breakeven = capex / net saving. Every displayed figure is rewritten by calculateFinancials whenever the slider or a toggle changes.
- The single viewport carries a whole dashboard on a strip presented as 4U hardware; the rack ears and screws frame the illustration rather than constrain it.
- The panel sells a hardware appliance (1.2mm SECC steel, two 120mm fans, a 10Gbps SFP+ bus, a 65W draw) and the copy is explicit that it is premium on-premise replacement for cloud SaaS; the design is a sales argument as much as a UI showcase.
- The mains rocker moves its paddle and extinguishes every LED on the panel, but it does not disable the calculator or any other control, so the appliance keeps computing while it is switched off.
