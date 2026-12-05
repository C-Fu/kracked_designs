# HomeLAB.my // STUDER A800-MYS Mastering Console

A Malaysian home-lab cost model dressed as a Studer 2-inch tape machine: spinning reels, needle VU meters, a seat fader, channel strips and a patchbay, all driving one live savings calculation.

---

## Original Prompt

> Create an interactive HTML mockup for a STUDER A800 mastering console that doubles as a home-studio cost calculator. Style it like vintage professional rack equipment: dark brushed metal panels, chrome and champagne accents, VU-style metres, engraved monospaced labels and fine 1px separators, with the SaaS-versus-self-hosted cost model reading as console telemetry rather than as a spreadsheet.

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

Built from the prompt alone; unlike its sibling HOMELAB pages there is no archived reference image for this theme.

---

## Design Language & System

The page is a piece of studio hardware that happens to do bookkeeping. It opens with an engraved header carrying a transport jewel lamp, a channel quorum counter, a TNB electricity meter and an 8% digital-SST exemption, then hands over to a full tape deck: two reels labelled SUPPLY: RECURRING SAAS SPEND and TAKE-UP: SOVEREIGN ASSET ACCRUAL, a head block marked REC/PLAY and SOVEREIGN, and PLAY / STOP / 30 IPS BOOST solenoid buttons. The metaphor is literal, not decorative - the left reel is cloud spend, the right reel is what you keep.

Next to the deck sit two analog needle VU meters, one reading SaaS leakage and the other sovereign equity, both with a real dB scale and a needle whose rotation is recomputed from the cost model. Below them a seat fader with 01 to 100 SEAT scale markings recalibrates the whole console. The lower half turns the same panel language into four hardware-ledger groups (cloud bill, electricity, net monthly recovery, one-time capex), a grid of channel strips you toggle on and off the bus, and a patchbay of seven self-hosted application nodes with an inspector.

The visual grammar is late-70s professional audio. The chassis is near-black (#11151a, #14171b, #0e1013), every module is a 2px steel border inside a beveled plate, and the accents are functional: rose for cloud drain, emerald for retained equity, amber for capex and warnings. Champagne gold is reserved for the payback milestone, and cream is the engraved lettering. Nothing on the page is a generic rounded card with a soft drop shadow; it is plates with 2-6px radii, inset wells, round lamps and switch caps.

### Colour Tokens

| Token | Hex | Used for |
| :--- | :--- | :--- |
| Chassis Void | `#0e1013` | the deepest wells: the patchbay inspector body and inset meter faces |
| Deck Plate | `#14171b` | the tape-transport plate, VU meter housings and channel-strip container |
| Steel Border | `#2b333d` | the 2px module borders, bevel highlights and hairlines between sections |
| Champagne Engraving | `#fde68a` | the payback milestone panel, capex values and the patchbay header dot - the 'premium metal' accent |
| Signal Emerald | `#34d399` | retained equity, the lit green transport lamp, the net-recovery ledger figure and status dots |
| Overload Rose | `#fb7185` | SaaS leakage values, the red side of the VU scale and displaced-cloud compression labels |
| Engraved Cream | `#f5f5f4` | primary labels, model numbers and the white fill on pressed switches |

### Type

Chivo Mono (300/400/600/800) is the engraved voice and does almost all the work: uppercase 9-12px labels with wide tracking for every module title, ledger caption, unit and readout. Space Grotesk (500/700/800) steps up for the big chassis numbers - the payback headline and section headings - so a figure reads at arm's length. Playfair Display italic (600/800) appears only where the page wants a badge or certificate feel, such as the RECURRING DRAIN caption inside the VU chamber. The strict separation is the point: one face for silkscreen, one for readout, one for brass plate.

### Density & Materials

Density is enterprise and unapologetic: header status chips, a full tape deck, two needle meters, a seat fader, six channel strips, a four-cell ledger, a seven-jack patchbay with inspector, and a spec footer. Each region is a separate bordered plate, and the information density is closer to a mixing console's channel count than to a dashboard.

Materials are drawn from gradients rather than textures: reels use a diagonal three-stop gradient flange with a dark brown tape pack and a machined chrome hub with a centre lock, the VU chamber is a pale cream-to-amber gradient behind a black dB scale, .studio-switch buttons get an inset top edge and a pressed state, and the whole frame has a faint vertical brushed striation. The jewel lamp is a small circle with a coloured glow (lit-green, lit-amber, lit-red) tied to tape transport state.

---

## Visual & Material Translation

| Reference Element | Visual / Material Attribute | UI System Translation |
| :--- | :--- | :--- |
| **Reel-to-reel transport** | Two reels move money between tape and spool | Supply reel and take-up reel are drawn from layered circles; PLAY / STOP / 30 IPS BOOST add .spinning-15ips, .spinning-paused and .spinning-30ips and change the speed readout |
| **Transport solenoid controls** | Buttons that physically clunk when engaged | .studio-switch buttons with a .pressed state, plus a WebAudio solenoid thud (a short low-frequency burst) on every transport press |
| **Tape hum** | A running machine is audible | A WebAudio hum whose gain is raised or muted by transport state (0.015 on play, 0.03 on boost, 0 on stop) and by the MONITOR: ON header switch |
| **Analog needle VU meters** | Cloud spend and retained equity are signal levels | .vu-needle elements rotate between -32 and +32 degrees from the computed figures; the chamber carries a real -20 to +3 dB scale and a red zone |
| **Jewel lamps** | Status is a small coloured bulb on the faceplate | .jewel-lamp with .lit-green, .lit-amber and .lit-red; the transport lamp tracks play, stop and boost |
| **Seat fader** | Licence concurrency is a linear fader | A draggable fader calibrated 01 to 100 SEATS with mouse and touch handlers; it snaps above five seats, updates the readout and plays a pitch-shifted test tone |
| **Channel strips** | Each subscription is a mixer channel you can mute off the bus | Six dynamically rendered channel strips from the saasChannels array; toggleChannel() flips the active flag and recalculates the console |
| **Patchbay** | Self-hosted services are jacks in a patchbay | Seven jacks rendered from the node list; clicking one rewrites the inspector with its port binding, memory load, displaced SaaS service and description |
| **Mastering payback plaque** | Break-even is a gold record achievement | The champagne panel prints months-to-zero-debt (#val-breakeven-banner) and the three-year net (#val-3yr-banner) from capex divided by net monthly recovery |

---

## Key Features & Isolated UI Components

Each row is individually addressable: the identifier names the region of the page, not just a style.

| ID | Component | What it is |
| :--- | :--- | :--- |
| `CMP-01` | **Engraved Header Chassis** | The top plate with the HomeLAB.my / STUDER wordmark, the transport jewel lamp (#lamp-transport), the 23/23 channel quorum, the TNB 65W at RM 24.10/MO electricity chip and the 0% exempt digital-SST chip. |
| `CMP-02` | **Monitor Audio Switch** | #btn-deck-audio, labelled MONITOR: ON with a speaker glyph; it lazily creates the AudioContext and mutes or unmutes the synthesized deck. |
| `CMP-03` | **Tape Transport Deck** | The supply reel, centre head housing (erase / record / playback heads marked REC/PLAY and SOVEREIGN), take-up reel and tension rollers, framed as the Studer 2-inch master transport. |
| `CMP-04` | **Transport Controls** | #btn-transport-play, #btn-transport-pause (labelled STOP) and #btn-transport-ff (30 IPS BOOST), each with a .pressed state and a solenoid thud; the BIAS: CCIR // HIGH-OUTPUT TAPE note sits alongside. |
| `CMP-05` | **VU Meter 01: SaaS Leakage** | A needle chamber scaled -20 to +3 dB with the caption RECURRING DRAIN and the cloud total in #meter-val-saas, needle angle fed by gross cloud spend. |
| `CMP-06` | **VU Meter 02: Sovereign Equity** | The right needle chamber for retained equity, with #meter-val-net showing the net monthly recovery; the needle angle comes from net savings. |
| `CMP-07` | **Seat Fader** | A studio 100mm potentiometer fader (.fader-slot with a .fader-cap and indicator) with 01 / 02 / 05 / 10 / 15 / 50 / 100 SEAT scale markings and a #fader-seat-readout; dragging recalibrates seat-priced line items and retunes the console. |
| `CMP-08` | **Channel Strip Isolation Grid** | #channelStripGrid with six subscription strips; each shows the service, its cost and a /seat or /flat unit, and toggling removes it from the bus. |
| `CMP-09` | **Ledger Balance Strip** | Four cells: cloud bill with 8% SST (#ledger-cloud), TNB electricity, net monthly recovery (#ledger-net) and one-time hardware capex (#ledger-capex). |
| `CMP-10` | **Sovereign Patchbay** | Seven clickable application jacks in #patchbayJacks, plus the #patchbayInspector showing title, port binding, ECC memory load, displaced cloud service and a PDPA residency note. |
| `CMP-11` | **Payback Milestone Plaque** | The champagne panel reading MASTER TAPE HARDWARE PAYBACK with the months-to-zero banner and the 36-month revenue yield in dark gold. |
| `CMP-12` | **Spec Footer** | The engraved footer: MODEL: STUDER-A800-MYS, FREQ RESPONSE 20Hz-20,000Hz, KUALA LUMPUR jurisdiction, and a 100% UNCOMPRESSED SOVEREIGN HARDWARE status line. |

---

## Reference Material

Built from the prompt alone; no external reference images are archived for this theme.

---

## Files

- `index.html` — The whole console: header status chips, tape-deck transport with audio synthesis, two needle VU meters, seat fader, channel strips, ledger, patchbay inspector, payback plaque and the script that derives every figure from the saasChannels array.

---

## Notes

- One of several HomeLAB.my pages in the repository; the brand and the Malaysian ringgit costs also appear in `financial_audit_ui`, but this page is set in its own dark studio-rack language rather than neo-brutalist paper.
- The tape deck is a metaphor with real behaviour: reels actually spin at different speeds, the transport lamp changes colour, and a synthesized solenoid thud and tape hum accompany the state. Nothing is recorded or played back.
- Clicking the reels or the head block does nothing on its own - the only transport control is the button row, and the reels' speed is set from there.
- The 8% SST is applied to raw subscription spend only, while the electricity figure (RM 24.10) is subtracted afterwards; the resulting breakeven is capex divided by the net recovery, so a low seat count mostly speeds up payback by lowering capex.
