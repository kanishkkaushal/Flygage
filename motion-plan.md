# Flygage — Motion & Redesign Plan

Route: **4. New look, same brand**
Answers:
- **What may change:** Everything except logo and brand colours (`Flygage` plane mark, `#1e3a5f` navy, `#0ea5e9` sky).
- **Feeling:** Crisp & engineered — like a precision boarding pass and departure board (fast, exact, airy).
- **Ambition:** Dimensional — one subtle interactive 3D object (turning checked suitcase + baggage claim tag) on the landing story.
- **Themes:** Keep light + dark mode toggle and refine both palettes.

---

## 1. The Subject's World

Ten concrete objects and terms from commercial aviation & checked baggage:
1. Printed boarding pass with perforated stub & IATA 3-letter codes (`BOM → BLR`)
2. Split-flap departure board (`6E-345 · 15:40 · ACTIVE`)
3. Hard-shell polycarbonate checked suitcase (molded ribs, aluminum trolley handle, spinner wheels, TSA latch)
4. Looped thermal baggage claim tag (barcode, destination code, weight stamp `12.0 KG`)
5. Stainless-steel check-in scale readout (`3.0 / 15.0 KG`)
6. Departures concourse terrazzo & tinted glass curtain wall light
7. Printed excess baggage fee receipt
8. Brushed anodized aluminum stanchions & check-in counters
9. Tabular monospace flight telemetry (`AI-657`, `QP-1403`)
10. Deep fuselage navy paired with altitude sky

## 2. Brand Lock & Colour Tokens

- **Logo (locked):** Tilted white `Plane` icon inside `#1e3a5f` rounded square + wordmark **Flygage**.
- **Fuselage Navy (locked):** `#1e3a5f` (`#152a45`, `#0f2239`)
- **Altitude Sky (locked):** `#0ea5e9` (`#0284c7` hover, `#38bdf8` dark)
- **Light Mode:**
  - Ground `Boarding Stock`: `#f4f6f9`
  - Surface `Ticket White`: `#ffffff`
  - Hairline `Perforation`: `#d8e0ea`
  - Ink `Manifest Ink`: `#0d1b2a`
  - Muted Ink `Gate Slate`: `#4d6075`
- **Dark Mode:**
  - Ground `Night Apron`: `#08111d`
  - Surface `Cabin Panel`: `#0e1b2c`
  - Hairline `Fuselage Seam`: `#1e3046`
  - Ink `Cabin Chalk`: `#edf2f7`
  - Muted Ink `Instrument Slate`: `#8da2b8`
- **Functional Role Accents (restrained):**
  - `HEAVY Amber`: `#b45309` (light) / `#fbbf24` (dark)
  - `Cleared Green`: `#047857` (light) / `#34d399` (dark)
  - `Alert Red`: `#b91c1c` (light) / `#f87171` (dark)

## 3. Typography

- **Display / Headings / UI:** `Space Grotesk` (400, 500, 600, 700)
- **Body:** `Inter` (400, 500, 600)
- **Telemetry / Codes / Prices / Weights:** `JetBrains Mono` (400, 500, 600), `tabular-nums`

## 4. Motion Concept

- **Idea:** Unused weight moves cleanly down the check-in line: a boarding-pass manifest unfolds, a real checked suitcase turns to show its spare capacity, and the excess allowance splits cleanly from LITE to HEAVY.
- **Signature:** The pinned 3D **Checked Suitcase Walkthrough** (`SuitcaseStage3D` built on `assets/scene.js`). Scroll advances the camera through three quiet shots (*Allowance*, *Spare weight*, *Same flight*) while users can drag horizontally to spin the suitcase, flip the baggage claim tag, and switch focus views via real buttons.
- **Tempo (Crisp & engineered):**
  - `--m-tap: 130ms`
  - `--m-micro: 200ms`
  - `--m-ui: 260ms`
  - `--m-reveal: 600ms`
  - `--m-page: 460ms`
  - `--m-out: cubic-bezier(.16, 1, .3, 1)`
  - `--m-inout: cubic-bezier(.77, 0, .175, 1)`
- **Structure:** **Walkthrough** (asymmetric hero → pinned 3D suitcase walkthrough → dark manifest cover slab → departure-board flight index → interactive weight-split calculator → calm safety accordion & CTA).

## 5. Section Score

| Section | Job | Transition In | What Moves |
|---|---|---|---|
| **Hero (`BoardingPassHero`)** | Instant value clarity + role CTAs | First paint (`opacity: 1`) | Hero headline settles (`data-hero-text`), boarding pass stub drifts softly (`data-drift`) |
| **3D Walkthrough (`#how-it-works`)** | Explain LITE ↔ HEAVY on one physical object | Plain hairline cut | **Signature:** 3D suitcase camera path + pointer sway + drag-to-turn + view buttons |
| **Manifest Slab (`m-cover`)** | Contrast airline excess fees vs P2P allowance | **`m-cover`** dark navy slab sliding over receding stage | Headline masked split (`data-split`), airline-vs-P2P comparison bars |
| **Flight Board Index** | Show real seeded sample routes as a departure board | Plain cut with perforated top rule | Single `data-reveal="group"` row entrance; hover highlights row |
| **Weight Split Calculator** | Let visitors test real numbers interactively | Plain cut | Still section; instant tabular-num slider & readout updates |
| **Safety & CTA** | Zero-liability protocol & closing action | Hairline cut | Native `<details class="m-acc">` accordions; magnetic primary CTA |

## 6. The Six Layers

1. **Section transitions:** `m-cover` dark manifest slab sliding over the 3D walkthrough + crisp boarding-pass perforation edge dividers.
2. **Page transitions:** View Transition navigation (`Motion.go`) keeping the `[data-header]` bar still across routes.
3. **Parallax:** Gentle `data-drift` on the hero boarding-pass stub (halved on mobile) + camera `sway` in the 3D stage.
4. **Scroll animation:** `data-split` masked lines on major headlines (once, 600ms), `data-reveal="group"` once on the flight board rows. Body text sits still.
5. **Cursor:** Quiet `caption` companion (`data-cursor="Turn"` on the 3D stage); native cursor stays; `data-magnetic` on primary hero/closing CTAs.
6. **Micro interactions:** `.m-btn` label roll + `scale: .97` press, `.m-link` redrawing underline, `.m-acc` smooth native accordions, sliding active role tabs, crisp inline field validation, live tabular-num calculator.
7. **The world answers the hand:** 3D checked suitcase leans gently with the pointer, drags horizontally with damped inertia, and clicks/toggles cleanly highlight its thermal claim tag & spare-weight shell band.

## 7. Modular Refactor Targets

- Split monolithic `client/src/components/ui.tsx` into focused modules under `client/src/components/ui/` + `client/src/components/domain/` + `client/src/components/brand/`.
- Keep `client/src/components/ui.tsx` as a thin backwards-compatible barrel export.
- Copy skill kit assets into `client/public/motion-head.js`, `client/src/motion/motion.css`, `client/src/motion/motion.js`, `client/src/motion/scene.js`.
- Remove emoji clutter across public pages, auth, navbar, footer, and dashboards, replacing with clean Lucide icons and crisp monospace tags.
- Add `client/src/components/ui/FormField.tsx` to eliminate duplicated `Field` / `Input` / `Select` components across pages.

## 8. Placeholders / Disclosures

- Sample flight routes on the landing departure board (`6E-345`, `AI-657`, `QP-1403`, `AI-660`) mirror the repository's seeded demo data (`server/src/seed.ts`) and are explicitly marked **DEMO**.
- Airline excess fee benchmarks (`₹350–₹500/kg` range) are illustrative simulation figures clearly labeled as estimates.
