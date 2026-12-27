# DESIGN.md

## Design Read
Reading this as: editorial data visualization dashboard for students, lecturers, and general readers analyzing structured open datasets, in a dark-first obsidian editorial report style with light toggle, dial **ENERGY 1 / RHYTHM 2 / MOTION 1**.

- **ENERGY 1 (Calm):** Typography, borders, and data contrast lead the interface. No decorative gradients, no glow, no glassmorphism, no background grid patterns.
- **RHYTHM 2 (Balanced with deliberate breaks):** Top navigation bar (section links paired directly with the icon-only theme switch), editorial masthead and inline filter bar (region and year selectors), followed by a full-attention Lead Band (Line Chart + 3-row ruled summary ledger), then an asymmetric 60/40 Analytical Band (Horizontal Bar Chart + Pie Chart), closing with a verifiable data table and concise source attribution footer.
- **MOTION 1 (Functional only):** Hover, active, focus, and theme-switch thumb slide feedback plus Chart.js data updates when filters change. All transitions halt under `prefers-reduced-motion: reduce`.

## Palette (WCAG AA Verified via contrast-check.py)

### Dark Mode (Default)
- Page surface (`--bg-page`): `#141412` (warm obsidian charcoal)
- Panel surface (`--bg-panel`): `#1E1D1A` with `1px solid #38352E` border
- Primary ink (`--text-primary`): `#F2EFE9` (16.07:1 on obsidian)
- Secondary ink (`--text-secondary`): `#B8B2A6` (8.75:1 on obsidian, 7.99:1 on panel)
- Core 1 (`--core-1`): `#3CC5AA` (8.57:1 on obsidian, 7.83:1 on panel; 7.02:1 thumb on `#282622` switch track, 8.57:1 `#141412` active moon icon on thumb)
- Core 2 (`--core-2`): `#9CA8B8`
- Deliberate accent (`--accent`): `#F08A4B` (6.78:1 on panel, 7.41:1 dark ink on accent)
- Control border (`--border-control`): `#8F8A7E` (4.90:1 on panel, 5.36:1 on obsidian)

### Light Mode (Toggle via Icon Switch)
- Page surface (`--bg-page`): `#F6F4EE` (warm archival paper to avoid sterile white glare)
- Panel surface (`--bg-panel`): `#FFFFFF` with `1px solid #D6D1C4` border
- Primary ink (`--text-primary`): `#1C1B18` (15.66:1 on paper)
- Secondary ink (`--text-secondary`): `#524E46` (7.53:1 on paper, 8.28:1 on panel; 6.88:1 inactive moon icon on `#EDEAE0` switch track)
- Core 1 (`--core-1`): `#0F6B5B` forest teal (5.83:1 on paper, 6.41:1 on panel; 5.33:1 thumb on `#EDEAE0` switch track, 6.41:1 white active sun icon on thumb)
- Core 2 (`--core-2`): `#4A5568` coal slate (distinct neutral comparison series)
- Deliberate accent (`--accent`): `#B84A1A` solar terracotta (4.73:1 on paper, 5.21:1 on panel; reserved for focus rings and active entity highlight)
- Control border (`--border-control`): `#767066` (4.46:1 on paper, 4.91:1 on panel; satisfies WCAG 1.4.11)

### Categorical Data Palette (Pie Chart, all >= 5.0:1 vs card surface)
- Dark: `#8D99A8`, `#B4C0CE`, `#4FA8D5`, `#B893C0`, `#3CC5AA`, `#F08A4B`, `#C59B76`, `#93B864`
- Light: `#3D454F`, `#607082`, `#1E6082`, `#6B4E71`, `#0F6B5B`, `#B84A1A`, `#876445`, `#557233`

## Typography (R-06)
- **Headings:** `Source Serif 4`, Georgia, serif. Selected to give the dashboard the authority and scannability of a print data publication rather than a generic SaaS template.
- **Body, controls, and numeric values:** `IBM Plex Sans`, system-ui, sans-serif with `font-variant-numeric: tabular-nums` so TWh values, percentages, and table columns align cleanly.

## Radii, Elevation, and Motif
- **Radii:** `4px` for form controls, buttons, and the icon theme switch track (`88x44px` touch target), `8px` for analytical panels. No uniform pill shapes.
- **Elevation:** Flat ground plane with `1px` structural borders throughout.
- **Identity motif:** Crisp top horizontal editorial rule (`3px solid var(--text-primary)` paired with a `1px` sub-rule) and ruled typographic numeric readouts rather than nested boxed stat cards.
