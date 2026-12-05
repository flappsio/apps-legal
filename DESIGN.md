# Crossio & flappsio Web — DESIGN.md

A unified design system for `flappsio.com` (Crossio landing pages, guides, legal docs, and the interactive Crosshair Editor), distilled from three high-craft references in `awesome-design-md`:

- **Linear** — precision dark-mode craft, flat surface elevation tiers, `1px` hairline borders, tight display typography, zero visual noise.
- **Supabase** — dark-mode-native emerald/mint accent discipline where the signature green is reserved strictly for primary actions, active states, and precision highlights.
- **Raycast** — sleek tool chrome, crisp interactive demos, tactile micro-controls, and calm contrast around live canvases.

---

## 1. Visual Theme & Atmosphere

- **Brand Mood:** Tactical precision, calm focus, and high-craft utility — never gaudy "RGB gamer" clutter.
- **Default Mode:** Dark-first (`[data-theme="dark"]`, `#12131A` obsidian canvas with `#69F0AE` tactical mint).
- **Light Mode:** Editorial crispness (`[data-theme="light"]`, `#E7E6E5` warm stone canvas with `#FFFFFF` elevated cards and `#5E17EB` flappsio purple).
- **Two Surfaces, One System:**
  - **Marketing & Guides (`/` , `/crossio`, `/crossio/guides`, `/crossio/faq`):** Spacious editorial rhythm, strong visual hierarchy, interactive live crosshair demos, clear single primary CTA per section.
  - **Operate Mode (`/crossio/editor`):** Application chrome, zero marketing footer, persistent live canvas, minimal precision sliders, Canva-style mobile bottom dock.

---

## 2. Semantic Color Tokens

All UI components MUST consume CSS custom properties from `src/index.css` (`hsl(var(--...))`). Never hardcode raw hex colors for UI chrome (only crosshair canvas presets and preview backgrounds may use raw hex).

| Role | CSS Token | Dark Mode (Default) | Light Mode | Usage |
| --- | --- | --- | --- | --- |
| **Canvas (Tier 0)** | `--background` | `#12131A` (`236 18% 9%`) | `#E7E6E5` (`40 5% 91%`) | Page background, recessed wells |
| **Surface (Tier 1)** | `--card` | `#20222E` (`233 18% 15%`) | `#FFFFFF` (`0 0% 100%`) | Cards, panels, dialogs, header |
| **Control (Tier 2)** | `--secondary` | `#252836` (`234 15% 18%`) | `#F2F1F0` (`40 6% 95%`) | Secondary buttons, pills, inputs |
| **Hover / Active Fill** | `--muted` | `hsl(233 10% 25%)` | `hsl(233 8% 88%)` | Secondary hover states (high-contrast text preserved) |
| **Hairline Border** | `--border` | `hsl(234 15% 20%)` | `hsl(233 10% 84%)` | `1px` borders separating surface tiers |
| **Primary Accent** | `--primary` | `#69F0AE` (`150 81% 68%`) | `#5E17EB` (`260 84% 51%`) | Primary CTAs, active tabs, sliders, focus rings |
| **Primary Text** | `--primary-foreground` | `#12131A` | `#FFFFFF` | Text/icons on `--primary` backgrounds |
| **Foreground** | `--foreground` | `#F2F1F0` | `#1A1B23` | Headings, body copy, active icons |
| **Muted Text** | `--muted-foreground` | `#9E9EAF` | `hsl(234 9% 45%)` | Descriptions, metadata, captions |
| **Destructive** | `--destructive` | `hsl(0 84% 60%)` | `hsl(0 84% 60%)` | Delete actions, error states |

### Contrast & Accent Discipline
- **Never use `--accent` as a hover fill behind `--foreground` text** (in light mode `--accent` is purple `#5E17EB` and dark text on purple fails WCAG AA). Secondary hover MUST use `hsl(var(--muted))` with `--foreground` text.
- **Accent Budget:** At most **one** solid `--primary` CTA per viewport section or dialog. All other buttons in the same group stay secondary (`--secondary` + `1px` `--border`) or ghost.
- **No Heavy Neon Shadows:** Replace diffuse multi-layer glow clouds with `1px` crisp borders and subtle `var(--brand-glow)` only on primary CTAs.

---

## 3. Typography

- **UI & Display:** `Plus Jakarta Sans` (`font-sans`)
- **Coordinates, px/%, shortcuts, technical specs:** `JetBrains Mono` (`font-mono`) with `font-variant-numeric: tabular-nums`.

| Scale | Size | Weight | Tracking | Line Height | Usage |
| --- | --- | --- | --- | --- | --- |
| **Hero H1** | `clamp(2rem, 5vw, 3.5rem)` | `800` | `-0.03em` | `1.08` | Landing hero headline |
| **Section H2** | `clamp(1.5rem, 3vw, 2.25rem)` | `700` | `-0.025em` | `1.18` | Major section titles |
| **Card / Dialog H3** | `1.125rem` – `1.25rem` | `700` | `-0.015em` | `1.3` | Feature cards, modal headers |
| **Body** | `0.9375rem` – `1rem` | `400` | `0` | `1.65` | Readable prose (max `65ch`) |
| **Editor Controls** | `0.75rem` – `0.8125rem` | `500`–`600` | `0` | `1.35` | Inspector labels, toolbar buttons |
| **Eyebrow / Badge** | `0.75rem` | `600` | `0.06em` | `1.2` | Uppercase or compact pill labels |

---

## 4. Elevation, Borders & Radius

Follow Linear/Raycast's **surface-ladder model** instead of heavy box-shadows:
- **Level 0 → Level 1 → Level 2** separation is achieved via subtle luminance steps + `1px solid hsl(var(--border))`.
- Shadows are reserved strictly for **floating layers** (dropdown menus, popovers, bottom sheets, modals, floating color strips).
- **Border Radius:**
  - Inputs, compact buttons: `10px`
  - Cards, panels, QR containers: `14px`–`16px`
  - Bottom sheets (mobile): `20px 20px 0 0`
  - Badges, floating pills, swatches, mobile FABs: `999px`

---

## 5. Component Rules

### Buttons
- Minimum touch target: `40px` height (`44px` on primary mobile CTAs).
- `white-space: nowrap` on compact inline buttons so labels never awkwardly wrap onto two lines.
- Clear visual hierarchy:
  1. **Primary:** `bg-primary text-primary-foreground font-bold`, subtle `var(--brand-glow)`.
  2. **Secondary:** `bg-secondary text-foreground border border-border`, hover → `bg-muted border-primary/50`.
  3. **Ghost / Link:** Transparent background, `text-muted-foreground`, hover → `text-foreground` or `text-primary`.

### Sliders & Numeric Inputs (Editor)
- Minimal precision track (`4px` height, `999px` radius) with `16px` circular bordered thumb (`2.5px` `--primary` border, `--card` fill) inside a `28px` touch hit area.
- Pair numeric sliders with tabular-nums value inputs; never show chunky `48px` decorative tracks inside dense inspector panels.

### Cards & Dialogs
- Group related controls into clear bordered sub-cards (`padding: 16px`, `gap: 14px`) instead of stacking 5+ flat full-width buttons vertically.
- Dialogs: `max-width: 560px`, `max-height: 85dvh`, backdrop blur `4px`, `Esc` and close button always available.

### Navigation & Mobile Ergonomics
- **Landing / Content Pages:** Single sticky translucent header (`backdrop-blur`), clean max-width `1200px` container, generous vertical section spacing (`py-16 md:py-24`).
- **Editor (`/crossio/editor`):**
  - Desktop (`>= 900px`): Compact header + file toolbar, left rail & library, persistent center canvas, right inspector.
  - Mobile (`< 900px`): Single `54px` top bar (`Home`, `Undo`, `Redo` | `⋯`, `Lang/Theme`, circular `Export`), full-height canvas by default, floating selection pill, Canva-style bottom dock (`Renk`, `Düzenle`, `Konum`, `Efektler`, `Şekiller`, `Katmanlar`, `Tasarımlar`) with right-anchored circular `✓` Done button.

---

## 6. Motion & Accessibility

- **Purposeful Motion Only:** Quick state transitions (`120–200ms ease-out`). No ornamental entrance animations inside the editor; subtle scroll reveals on marketing pages only.
- **Reduced Motion:** Always respect `@media (prefers-reduced-motion: reduce)`.
- **Keyboard & Focus:** Visible `2px solid hsl(var(--primary))` focus ring (`outline-offset: 2–3px`) on every interactive element.
- **Selection:** Never rely on color alone — pair with borders, checkmarks, or `aria-pressed="true"`.
- **Canvas Purity:** Preview backgrounds, grid lines, and selection boxes MUST never leak into exported PNGs or App Link payloads.

---

## 7. Do / Don't

- **Do:** Keep dark mode calm, technical, and high-contrast; let the user's crosshair artwork be the brightest visual focal point.
- **Do:** Use bilingual parity (TR + EN) with concise labels that don't overflow buttons in Turkish.
- **Don't:** Stack multiple full-width purple/green primary buttons in the same dialog or section.
- **Don't:** Add full-screen blocking walls or hard redirects on mobile web (hurts SEO and traps users); use dismissible banners instead.
- **Don't:** Render duplicate headers/footers on route fallbacks (`404`).
