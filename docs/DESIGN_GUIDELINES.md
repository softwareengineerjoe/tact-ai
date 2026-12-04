# Design Guidelines

**Status:** Binding standard. Derived from [MASTER.md](MASTER.md) (sections 18.1, 25, 29) and
implemented alongside [FRONTEND_STANDARDS.md](FRONTEND_STANDARDS.md).

The single source of truth is [MASTER.md](MASTER.md). This document defines the
**visual language** for TACT AI: a clean, minimalist, premium interface inspired
by the Starbucks brand palette and design patterns. Every screen, component, and
page MUST follow these tokens and rules. When anything here conflicts with the
master, the master wins unless an approved ADR changes it.

> Note: This is an *inspired-by* design language for an internal product. Do not
> use Starbucks logos, the siren mark, trademarks, or copyrighted assets. We
> borrow the palette mood, generosity of whitespace, and calm premium feel only.

---

## 1. Design Principles

1. **Calm and premium.** Generous whitespace, restrained color, confident type.
   Green is an accent, not a flood. Most surfaces are white/near-white.
2. **Minimalist, not sparse.** Every element earns its place; remove decoration
   that does not aid comprehension or action.
3. **Content first.** Data, people, and projects are the hero — chrome recedes.
4. **One primary action per view.** Guide the eye to the single most important
   next step; everything else is secondary or tertiary.
5. **Quiet feedback.** Motion and color changes are subtle and purposeful.
6. **Accessible by construction.** WCAG 2.2 AA is a floor, not a goal
   (MASTER section 29). Never signal state with color alone.
7. **Consistent rhythm.** Spacing, radius, and elevation come from the scale —
   no magic numbers.

---

## 2. Brand Palette (Starbucks-inspired)

Colors are expressed as design tokens. Never hardcode hex values in components;
use the semantic Tailwind classes wired to these tokens (see section 9).

### 2.1 Core brand

| Token                 | Hex       | Role                                                    |
| --------------------- | --------- | ------------------------------------------------------- |
| `sidebar` (green-900) | `#0B3D2E` | Flat sidebar surface (white on it 12.2:1)               |
| `sidebar-active`      | `#17624A` | Active nav fill (also marked by a mint bar and weight)  |
| `primary-active`      | `#0E4A34` | Pressed states, avatar text                             |
| `primary` (green-700) | `#00754A` | **Primary brand green**; white on it 5.76:1             |
| `primary-hover`       | `#006241` | Hover for primary (darker, so contrast rises: 7.44:1)   |
| `primary-soft`        | `#D4E9E0` | Avatar fill, selected fills                             |
| `primary-subtle`      | `#E8F3EE` | Selected rows, success wash                             |
| `accent-mint`         | `#8FDDB8` | Accent on dark green only (active nav bar)              |
| `accent-gold`         | `#C6A15B` | Decorative only (2.43:1 on white); rare, never text     |

### 2.2 Neutrals (the workhorse)

| Token           | Hex       | Role                                                       |
| --------------- | --------- | ---------------------------------------------------------- |
| `bg`            | `#FAF8F4` | Flat app background (no gradients)                         |
| `surface`       | `#FFFFFF` | Cards, inputs                                              |
| `surface-muted` | `#F3F1EC` | Table header, skeleton, neutral badge                      |
| `border`        | `#E6E2DA` | Decorative separators and card outlines                    |
| `border-strong` | `#8C8478` | Boundaries of inputs, selects, secondary buttons (>= 3:1)  |
| `fg-subtle`     | `#7A7265` | Placeholders and disabled text only (4.75:1 on white)      |
| `fg-muted`      | `#635B50` | Secondary text (6.68:1 on white)                           |
| `fg-body`       | `#33302B` | Body text                                                  |
| `fg`            | `#1B1A17` | Headings, highest-contrast text                            |
| `overlay`       | `#1B1A17` | Scrim; use at 50% alpha (`bg-overlay/50`), no blur         |

### 2.3 Functional / status

Status must always pair color with an icon and/or label (never color alone).
Each status has a text colour and a `-subtle` fill.

| Token                        | Hex                    | Role                                   |
| ---------------------------- | ---------------------- | -------------------------------------- |
| `success` / `success-subtle` | `#00754A` / `#E8F3EE`  | Healthy / On track / Active            |
| `warning` / `warning-subtle` | `#8A5A00` / `#FBF3E0`  | Attention (text 5.93:1 on white)       |
| `warning-solid`              | `#B8860B`              | Non-text only: dots, bars, icon fills  |
| `danger` / `danger-subtle`   | `#A61E25` / `#FBECEB`  | Critical / destructive                 |
| `info` / `info-subtle`       | `#245F83` / `#E8F1F6`  | Neutral information, staffing          |
| `sidebar-fg-muted`           | `#C5D9D0`              | Inactive nav text/icon on the sidebar (8.26:1) |

Map product concepts directly: Project Health Green -> `success`,
Amber -> `warning`, Red -> `danger` (MASTER FR-014).

### 2.4 Contrast rules

* Body text on `bg`/`surface`: use `fg-body` or `fg` (>= 4.5:1).
* `primary` (green-700) is the minimum green for text/icons on white; use
  `primary-active` for small text on `primary-subtle`.
* White text is only allowed on `primary` or darker.
* Form-control boundaries (inputs, selects, checkboxes, secondary buttons) use
  `border-strong` (>= 3:1, WCAG 1.4.11); `border` is decorative only.
* Amber text uses `warning` (`#8A5A00`), never `warning-solid`.
* Alpha modifiers (`bg-primary/90`, `bg-overlay/50`) work because tokens are RGB
  channels (section 9). Do not put alpha on text unless the result stays
  >= 4.5:1; on the dark sidebar use `sidebar-fg-muted` instead of `text-white/70`.

---

## 3. Typography

* **Font family:** **Inter Variable**, self-hosted via
  `@fontsource-variable/inter` ([ADR 0003](adr/0003-inter-typeface.md)), with
  the system stack as fallback. It is the only typeface; do not add another.
* **Weights:** 400 (body), 500 (labels/buttons), 600 (headings, metric values).
  Do not use 700.
* **Numerals:** `tabular-nums` on every metric, table number, badge count, date.

### Type scale (Tailwind classes; no ad-hoc `text-[Npx]`)

| Class           | Size / Line      | Weight | Use                              |
| --------------- | ---------------- | ------ | -------------------------------- |
| `text-display`  | 40 / 44          | 600    | `/welcome` headline only         |
| `text-h1`       | 24 / 32          | 600    | Page title (one per page)        |
| `text-h2`       | 16 / 24          | 600    | Section heading                  |
| `text-h3`       | 14 / 20          | 600    | Card title                       |
| `text-body-lg`  | 16 / 24          | 400    | Welcome lede, assistant messages |
| `text-body`     | 14 / 20          | 400    | Default UI text                  |
| `text-label`    | 13 / 16          | 500    | Form labels, small buttons       |
| `text-caption`  | 12 / 16          | 500    | Metadata, badges                 |
| `text-overline` | 11 / 16, +0.06em | 600    | Eyebrow, table header (uppercase)|
| `text-metric`   | 28 / 32          | 600    | Stat value                       |

Rules:

* Exactly one `h1` per page (FRONTEND_STANDARDS section 15).
* Line length for reading text: 60-75 characters max.
* Minimum rendered size: 11px (overline), 12px for everything else.
* All-caps only for `text-overline` eyebrows.

---

## 4. Spacing, Radius, Elevation

### Spacing scale (4px base)

`4, 8, 12, 16, 20, 24, 32, 40, 48, 64`. Use Tailwind steps (`1 = 4px`).
Default component padding is `16` (`p-4`); section gaps `24`–`32`.

### Radius

| Token          | Value  | Use                                                    |
| -------------- | ------ | ------------------------------------------------------ |
| `rounded-sm`   | 6px    | Kbd, chips inside cards, checkbox                      |
| `rounded-md`   | 8px    | Buttons, inputs, selects, nav items, menu items        |
| `rounded-lg`   | 12px   | Cards, stat cards, tables, popovers                    |
| `rounded-xl`   | 16px   | Dialogs, drawers' inner hero, welcome photo, tour card |
| `rounded-full` | 9999px | Avatars, status pills, dots                            |

### Elevation (shadows)

Cards at rest are **border only** (no shadow). Shadow means "floating".

| Token       | Use                                      |
| ----------- | ---------------------------------------- |
| `shadow-xs` | Secondary buttons, inputs                |
| `shadow-sm` | Hover on interactive cards               |
| `shadow-md` | Menus, popovers                          |
| `shadow-lg` | Dialogs, drawers, command palette, tour  |

Z-index scale (Tailwind `z-*`): `header` 20, `drawer` 40, `dialog` 50,
`palette` 60, `tour` 70, `toast` 80. Native `<dialog>` uses the top layer.

---

## 5. Layout

* **App shell:** fixed left sidebar (nav) + top bar (search, notifications,
  profile) + scrollable content, matching the wireframe in MASTER section 26.
* **Sidebar:** flat `sidebar` green, 232px labelled at `lg+`, 72px icon rail at
  `md`, 264px off-canvas drawer below `md`. Active item = `sidebar-active` fill +
  3px `accent-mint` bar + semibold. Inactive text `sidebar-fg-muted`.
* **Content max width:** `1120px`, left-aligned inside the content column at
  `lg+` (not centred, to avoid a second empty gutter); full-bleed allowed for
  boards and tables. Page padding 16 / 24 / 32 at `<sm` / `sm` / `lg`.
* **Grid:** 12-column, `24px` gutters. Cards snap to the grid.
* **Density:** comfortable by default; offer a compact table mode for
  data-heavy screens (tickets, people directory).
* **Whitespace:** never fear empty space — it signals premium calm.

---

## 6. Core Components (visual spec)

Components are built on **shadcn/ui + Tailwind** (MASTER 18.1). These are the
visual defaults; behavior/structure lives in
[FRONTEND_STANDARDS.md](FRONTEND_STANDARDS.md).

### Buttons

| Variant     | Look                                                        |
| ----------- | ---------------------------------------------------------- |
| Primary     | `primary` bg, white text; hover `primary-hover`; press `primary-active` |
| Secondary   | `surface` bg, `border-strong` border, `fg` text; hover `surface-muted` |
| Ghost       | Transparent, `fg-body` text; hover `surface-muted`          |
| Danger      | `danger` bg, white text; `danger-ghost` = danger text, subtle hover |
| Link        | `primary` text, underline on hover                          |

* Use the `Button` primitive (`components/ui`). One primary per view. Heights:
  sm 32, md 40 (default), lg 44; at least 44px tall below `md`. Icon-only buttons
  require an `aria-label`.
* Disabled: `surface-muted` bg, `fg-subtle` text, no shadow (not a lighter green).

### Inputs & forms

* White bg, `border-strong` border, `rounded-md`, 40px height.
* Focus: 2px `primary` outline, offset 2; never remove it.
* Error: `danger` border + `role="alert"` helper text (FRONTEND_STANDARDS 11).
* Labels are `label` tokens above the field; required marked with text, not
  color alone.

### Cards & panels

* White surface, `border` border, `rounded-lg`, no resting shadow, `p-5`/`p-6`.
* Card heading `text-h3`; supporting text `fg-muted`.
* Interactive card: `border-strong` + `shadow-sm` on hover. Selected card:
  `primary` border + 1px ring + `primary-subtle` wash.

### Tables

* Header row: `surface-muted` bg, `text-overline`, `fg-muted`.
* Rows: white with `border` top border; hover `surface-muted`.
Numeric columns right-aligned, tabular figures.
* Sticky header on scroll; never color-only status cells.

### Badges / status pills

* Use the `Badge` primitive: pill, `text-caption`, 24px tall, dot or icon + label.
* Tones: neutral, success, warning, danger, info (text colour on its `-subtle`
  fill). Health: On track `success` + check, At risk `warning` + triangle,
  Critical `danger` + triangle. Always include a text label and a dot/icon.

### Navigation

* Sidebar items: `text-body` medium, 40px tall, 12px icon gap; active =
  `sidebar-active` fill + mint bar. Top bar: `surface`, `border` bottom border.

### Dialogs / modals

* Use the shared `Dialog` primitive (native `<dialog>` + `showModal()`; `modal`
  and right-side `drawer` variants): `rounded-xl`, `shadow-lg`, 24px padding,
  ESC to close, focus restored on close (FRONTEND_STANDARDS 15). Scrim:
  `bg-overlay/50`, no blur.

### AI Assistant surfaces

* Full-page and side-panel assistant (MASTER FR-020). Use a calm layout: white
  message surface, user bubbles in `primary-subtle`, assistant text on white.
* Show data-freshness, sources, and warnings as quiet `caption` metadata under
  answers (MASTER 15.7). Action proposals render in a bordered `radius-md` card
  with a clear primary confirm and secondary reject.

---

## 7. Iconography & Imagery

* **Icons:** the in-repo line-icon set (`components/icons`), `1.5px` stroke,
  16px in buttons/badges, 20px in nav and inputs, 24px in state panels. Never
  use emoji or text glyphs (check marks, bullets, arrows) as icons.
* Icons carry `aria-hidden` when decorative; interactive icons have labels.
* **Imagery:** photography is allowed on **pre-login / marketing surfaces only**
  (the `/welcome` hero and the OG share image). Inside the app, data is the
  content: no photos behind or beside tables, KPIs, boards, forms, empty states
  or the assistant. Self-host under `public/images/` with provenance in
  `public/images/CREDITS.md`. No busy backgrounds behind data.
* **Avatars:** circular, initials fallback on `primary-soft`/`primary-active`.

---

## 8. Motion

* Purposeful and subtle. Durations `120–200ms`, ease-out for enters,
  ease-in for exits.
* Hover/press transitions on color and shadow only (`transition-colors`,
  `transition-shadow`). Avoid large translate/scale on data elements.
* No looping decorative animation (float, drift, orbit, sheen) and no
  route-level fade. Allowed: 150ms colour/shadow transitions, 160ms dialog
  enter, skeleton shimmer, typing dots.
* Respect `prefers-reduced-motion`: disable non-essential animation.
* Loading uses calm skeletons (neutral shimmer), not spinners, for content areas.

---

## 9. Design Tokens in Code

Tokens are declared once as CSS variables and mapped into the Tailwind theme so
components only ever use semantic classes (`bg-primary`, `text-muted`,
`border-subtle`). No raw hex in components (FRONTEND_STANDARDS rule set).

Colour tokens are stored as **space-separated RGB channels** so Tailwind alpha
modifiers (`bg-primary/90`, `bg-overlay/50`) generate real CSS. If a token holds
a hex value or Tailwind maps it as plain `var(--x)`, every alpha class silently
emits nothing.

```css
/* apps/web/src/app/theme.css - token source of truth (excerpt) */
:root {
  --color-primary: 0 117 74;
  --color-primary-hover: 0 98 65;
  --color-primary-active: 14 74 52;
  --color-primary-fg: 255 255 255;
  --color-primary-subtle: 232 243 238;
  --color-primary-soft: 212 233 224;
  --color-bg: 250 248 244;
  --color-surface: 255 255 255;
  --color-fg: 27 26 23;
  --color-border: 230 226 218;
  --color-border-strong: 140 132 120;
  /* ...success/warning/danger/info (+ -subtle), sidebar, overlay: see theme.css */
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
}
```

```ts
// tailwind.config.ts - map tokens to semantic utilities
const c = (name: string) => `rgb(var(--color-${name}) / <alpha-value>)`;
export default {
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: c('primary'), hover: c('primary-hover'), fg: c('primary-fg') /* ... */ },
        bg: c('bg'),
        surface: { DEFAULT: c('surface'), muted: c('surface-muted') },
        border: { DEFAULT: c('border'), strong: c('border-strong') },
        /* ... */
      },
      // Unprefixed `border` must use the token, not Tailwind's gray-200.
      borderColor: ({ theme }) => ({ ...theme('colors'), DEFAULT: c('border') }),
    },
  },
} satisfies import('tailwindcss').Config;
```

Rules:

* Components reference semantic classes (`bg-primary`, `text-fg-muted`,
  `border-border`), never hex or raw palette steps. Build UI from the primitives
  in `src/components/ui` (Button, Field, Badge, Card, StatCard, Dialog, Menu,
  Tabs) and `src/components/shared` (PageHeader, state panels).
* After changing `tailwind.config.ts`, restart the Vite dev server: Tailwind
  keeps the old config in memory until then.
* A dark theme may be added later by overriding the same variables under a
  `.dark` scope — no component changes required.
* Any new token requires updating this file first, then the Tailwind map.

---

## 10. Dark & High-Contrast (future-ready)

* Design tokens make theming a variable swap. Dark theme uses `green-900` app
  background, `green-800` surfaces, `cream` text.
* Provide a high-contrast pass that raises all text to `ink` and thickens
  borders to meet AA+ where needed.
* Never ship a theme that fails the contrast rules in section 2.4.

---

## 11. Do / Don't

**Do**

* Lead with whitespace and neutrals; use green to direct attention.
* Keep one clear primary action per screen.
* Pair every status color with an icon/label.
* Use soft shadows + subtle borders for separation.

**Don't**

* Flood screens with green or use green for large backgrounds behind text.
* Use more than one accent color per view (gold is rare/premium only).
* Signal meaning with color alone.
* Introduce new fonts, radii, or shadows outside the scale without an ADR.
* Use Starbucks logos, the siren, or any trademarked/copyrighted assets.

---

## 12. Design Definition of Done

```text
[ ] Uses semantic token classes only (no raw hex / palette steps in components)
[ ] One h1 and one primary action per view
[ ] Spacing, radius, elevation come from the scale
[ ] Status uses color + icon/label (never color alone)
[ ] Text meets WCAG 2.2 AA contrast (section 2.4)
[ ] Focus states visible; motion respects prefers-reduced-motion
[ ] Loading uses skeletons; empty/error states are designed, not default
[ ] No trademarked Starbucks assets used
```
