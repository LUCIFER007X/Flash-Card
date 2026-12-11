# Design System: Flash-Card Studio (UI/UX Pro Max)

Generated via `ui-ux-pro-max` (`--design-system --variance 3 --motion 5 --density 5`).

## 1. Visual Direction
- **Style:** Minimalism & Swiss Style (Light + Dark)
- **Keywords:** Clean, geometric, grid-based, high contrast, spacious, essential, zero AI-slop
- **Typography:** `Plus Jakarta Sans` (headings & UI) paired with `Noto Sans Thai`, `Noto Sans JP`, `Noto Sans KR`, `Noto Sans SC`, and `JetBrains Mono` / `SF Mono` for codes & tabular numbers.

## 2. Color System (WCAG AA >= 4.5:1)
### Light Mode (`โหมดสว่าง` — `data-theme="kanso-light"`)
- Canvas: `#F4F8F7`
- Surface / Card: `#FFFFFF`
- Surface Alt: `#EAF2F0`
- Ink Primary: `#0F2926` · Ink Secondary: `#46615E` · Ink Hint: `#5B7572`
- Primary Focus Accent (Teal): `#0D9488` (hover `#0F766E`, soft `rgba(13, 148, 136, 0.10)`)
- Secondary Action Accent (Orange): `#EA580C` (due counters, Hard state, attention badges)
- Hairline Border: `#D8E4E2` · Strong Border: `#B5CBC7`

### Dark Mode (`โหมดมืด` — `data-theme="mono-dark"`)
- Canvas: `#090E0E`
- Surface / Card: `#111818`
- Surface Alt: `#162020`
- Ink Primary: `#ECF4F3` · Ink Secondary: `#9CB3B0` · Ink Hint: `#7D9693`
- Primary Focus Accent (Teal): `#14B8A6` (hover `#2DD4BF`, soft `rgba(20, 184, 166, 0.15)`)
- Secondary Action Accent (Orange): `#FB923C`
- Hairline Border: `#223030` · Strong Border: `#314444`

## 3. UI/UX Pro Max Compliance Checklist
- **Accessibility (Critical):** Contrast >= 4.5:1 in both themes, visible `:focus-visible` ring, `scroll-padding-top` so sticky bars never obscure keyboard focus (WCAG 2.2 AA), SVG icons with `aria-hidden="true"` beside text.
- **Touch & Interaction (Critical):** Comfortable touch targets (`>= 40–44px` on mobile controls), `8px+` spacing, zero layout-shifting press jitter.
- **Safe Areas & Responsive (High):** `env(safe-area-inset-top)` / `env(safe-area-inset-bottom)` on mobile sticky bars and drawers, zero horizontal overflow across `375px`, `390px`, `768px`, `1280px`.
- **Motion (Medium):** GPU-only directional glides (`transform`/`opacity`), sliding pill indicators, full `@media (prefers-reduced-motion: reduce)` fallbacks.
