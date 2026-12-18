# Design System — MUTANT MMA DEHRADUN ("The Chalk-Dust Universe")

## 1. Visual World & Aesthetic Direction
- **Concept:** An endless, closed-loop 3D architectural combat sanctum suspended in living magnesium chalk dust beneath Mutant MMA's signature crisp-white hexagonal ceiling light grid.
- **Mood:** Brutalist athletic gallery — *Rick Owens × Lusion × Championship Fight Night*. Pure monochrome restraint warmed only by authentic Tatami Stone (`#B8B2A6`) and real documentary fight photography.

## 2. Color Tokens (Sampled from Real Logo & Rana Plaza Facility)
- `--bg-void`: `#060607` (Deep arena void)
- `--bg-pad`: `#09090B` (Matte black wall-pad surface)
- `--bg-mat`: `#131316` (Outer charcoal grappling mat / elevated drawer surface)
- `--border-hairline`: `rgba(245, 245, 243, 0.11)` (Architectural 1px grid lines)
- `--border-strong`: `rgba(184, 178, 166, 0.32)` (Tatami stone active border)
- `--fg-hex`: `#F5F5F3` (Hex-LED stark white primary display & rim light)
- `--fg-stone`: `#B8B2A6` (Warm tatami canvas stone — subtle warmth & tactile emphasis)
- `--fg-silverback`: `#8A8A8F` (Silverback gorilla metallic grey — secondary prose)
- `--fg-muted`: `#56565C` (Dimmed telemetry & inactive markers)

## 3. Typography & Scale
- **Display Voice:** `'Big Shoulders Display', sans-serif` — tall, architectural, condensed uppercase forms that command negative space without shouting (`clamp(2.75rem, 6.2vw, 5.75rem)`, `line-height: 0.92`, `letter-spacing: 0.02em`, `font-weight: 800`).
- **Body Voice:** `'Plus Jakarta Sans', sans-serif` — refined geometric legibility (`0.95rem–1.05rem`, `line-height: 1.6`, max measure `62ch`).
- **Telemetry & Data Voice:** `'JetBrains Mono', monospace` — used strictly for GPS coordinates (`30.2978° N, 78.0697° E`), fight records (`7-0-0`), elevation (`640M`), pricing numerals, and live countdown clocks (`font-variant-numeric: tabular-nums`).

## 4. Spatial Architecture & Motion Rules
- **Closed-Loop 3D Spline (`0 → 1 → 0`):**
  1. **Chamber 01 (Origin):** Fighter / Silverback Bust in rim-lit micro-particles (`Z = 0`).
  2. **Chamber 02 (Fly Inside):** Camera passes *through* the parting bust into the **Hanging Heavy Bag & Octagon Cage** (`X = 0, Z = -36`).
  3. **Chamber 03 (Bank Left):** Camera banks left to the **4oz MMA Fight Glove** (`X = -32, Z = -70`).
  4. **Chamber 04 (Dive Deeper):** Camera dives deeper down the Hex-Light corridor to the **Championship Belt** + **Frosted Folder Roster Dossier** trigger (`X = 0, Z = -108`).
  5. **Chamber 05 (Sweep Right):** Camera sweeps right to the **Dehradun Topographic Ring** + **Gamified India-to-Dehradun Tactical Map** & Trial/Camp Booking (`X = +32, Z = -70`), before curving seamlessly back into Chamber 01!
- **Living Background:** Continuous 3D ambient chalk-dust drift, overhead volumetric hex-light perspective grid, scroll-velocity warp streaks, and cursor raycast repulsion + fast-swipe strike shockwaves on every 3D particle sculpture.
- **shadcn/ui Compatibility:** Standard `@/components/ui` directory hosting `frosted-folder-lookbook.tsx` and tactical UI primitives.
