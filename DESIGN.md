# Anovia Design System: "Sage & Blush" (LOCKED)

> **Status: LOCKED on 2026-10-12.** This file is the single source of truth for how the Anovia store looks and moves.
> Any change to colours, fonts, motion, shapes or section rhythm needs explicit approval from **both owners (Yash + Nikunj)** and a line in the [Changelog](#14-changelog).

**Where this was captured from:** the **live site**, https://anovia-candles.web.app (Firebase Hosting, deployed 9 Apr 2026, bundle `index-DFUIuXgl.css` / `index-D4sVhO-P.js`). It was read from the compiled CSS/JS, computed styles and screenshots.

> ⚠️ **Source sync pending.** `src/` on `main` (commit `7b9ceea`, 25 Feb 2026) is an **older "Noir & Gold" version**: charcoal `#0d0d12`, gold `#d4a534`, dark hero and footer. The April source that produced the live site has not been pushed yet.
> Until it is, `src/styles/globals.css` and many component classes **do not match this document. This document wins.** Do not deploy from the current `src/`: it would revert the live site to the old dark theme.

---

## 0. The lock: rules for every change

1. **Compose, don't invent.** New UI is built only from the tokens (§2–§5) and recipes (§7) below. Copy the nearest existing recipe.
2. **No new colours.** No new hex/rgb values and no arbitrary colours like `bg-[#...]`. Default Tailwind palette colours are allowed **only** for the semantic uses in §2.4.
3. **No new fonts, weights or type roles.** Use the roles in §3.
4. **No new motion.** Only the keyframes, durations and hover recipes in §6. Don't add an animation library (Framer Motion, GSAP, AOS…).
5. **Keep the shape language:** pills for actions, `rounded-2xl` for cards, `rounded-lg` for inputs (§5).
6. **Keep the section rhythm:** light only, cream ↔ pale sage/blush. **No dark sections** (§8).
7. **Changing the lock itself:** do it in its own PR titled `design:`. Update this file and the Changelog in the **same** PR, with before/after screenshots.
8. **Drift (§12) is not precedent.** When you touch a drifted spot, move it **toward** the canonical recipe. Never copy the drift.

---

## 1. Brand feel

The look is soft, airy and boutique: a pastel sage-and-blush palette on warm cream. The editorial elegance comes from a **Cormorant Garamond serif display** paired with **widely tracked Inter capitals**. There is no dark anchor anywhere; the site stays light and gentle.

The type carries the "handcrafted luxury". Motion is quiet: things fade, soften and glow, they never bounce. Actions are rounded **pills**, and content sits on white cards with a thin sand hairline.

---

## 2. Colour

### 2.1 Tokens (Tailwind v4 `@theme`, exact live values)

```css
@theme {
  /* primary: SAGE (text, dark UI, footer) */
  --color-primary-50:  #f6f8f5;
  --color-primary-100: #eef1eb;
  --color-primary-200: #dce3d7;
  --color-primary-300: #c1cfb9;
  --color-primary-400: #9fb496;
  --color-primary-500: #829a78;
  --color-primary-600: #6a8160;
  --color-primary-700: #566a4f;
  --color-primary-800: #475642;
  --color-primary-900: #3b4738;
  --color-primary-950: #2a332a;

  /* accent: BLUSH / TERRACOTTA (CTAs, eyebrows, highlights) */
  --color-accent-50:  #fef8f6;
  --color-accent-100: #fdede9;
  --color-accent-200: #fcddd6;
  --color-accent-300: #f7c4b8;
  --color-accent-400: #f0a593;
  --color-accent-500: #e68e7a;
  --color-accent-600: #d17a66;
  --color-accent-700: #b36553;
  --color-accent-800: #945444;
  /* accent-900 does not exist. Don't use it. */

  /* warm: CREAM / SAND (page and section backgrounds, card hairlines) */
  --color-warm-50:  #fbf5eb;
  --color-warm-100: #f5ead7;
  --color-warm-200: #eddcc0;
  --color-warm-300: #e2ccaa;
  --color-warm-400: #d5b98e;

  --font-sans:  'Inter', system-ui, sans-serif;
  --font-serif: 'Cormorant Garamond', Georgia, serif;
}
```

### 2.2 Colour roles

| Role | Token / class |
|---|---|
| Page background (`body`) | `warm-50` `#fbf5eb` |
| Alternate section backgrounds | `bg-warm-100` · `bg-primary-50` · `bg-accent-50` |
| Card / tile surface | `bg-white` + `border border-warm-200` |
| Headings | `text-primary-900` (hero h1 uses `text-primary-800`) |
| Body text | `primary-900` (inherited from `body`) |
| Secondary / muted copy | `text-primary-500` |
| Faint / meta / strikethrough | `text-primary-400` |
| Eyebrow labels | `text-accent-600` (hero: `text-accent-500`) |
| Nav + text links | `text-primary-600` → `hover:text-accent-600` |
| **Primary CTA** (Button `accent`) | `bg-accent-500 text-white` → `hover:bg-accent-400` |
| **Commit CTA** (PDP Add to Cart, checkout steps) | `bg-primary-900 text-white` → `hover:bg-primary-800` |
| Card quick-add | `bg-primary-700 text-white` → `hover:bg-accent-500` |
| Input border / fill | `border-primary-200` · `bg-warm-50` (or `bg-white` on white cards) |
| Focus | `focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400` |
| Dividers | `border-primary-100` (in cards) · `border-warm-200` (on cream) |
| Discount / promo badge | `bg-accent-100 text-accent-700` |
| Star rating fill | `fill-accent-500 text-accent-500` |
| Icon tint disc | `bg-accent-100 text-accent-600` (+ `border-accent-200`) |
| Text selection | `accent-200` background, `primary-900` text |
| Scrollbar | 6px, track `warm-50`, thumb `primary-200`, radius 99px |

### 2.3 Signature gradients

| Name | Classes |
|---|---|
| Hero | `bg-linear-to-br from-primary-200 via-warm-200 to-accent-100` |
| Hero glow orbs | `absolute w-96 h-96 rounded-full bg-accent-300/30 blur-3xl` + `w-80 h-80 bg-primary-300/30 blur-3xl` |
| Hero bottom fade | `absolute bottom-0 inset-x-0 h-24 bg-linear-to-t from-warm-50 to-transparent` |
| Inner-page banner | `bg-linear-to-br from-primary-100 via-warm-100 to-accent-50 border-b border-primary-100` |
| Auth page wash | `min-h-screen bg-linear-to-br from-primary-100 via-warm-50 to-accent-50` |
| Gift / feature band | `bg-linear-to-br from-primary-300/60 via-primary-200 to-accent-200/40 text-primary-800` |
| Newsletter card | `bg-linear-to-br from-primary-200 to-accent-100 rounded-3xl border border-primary-200/50` |
| Footer | `bg-linear-to-b from-primary-200 to-primary-300/60 text-primary-700` |
| `.text-gradient` (headline accent word) | `linear-gradient(135deg, #d17a66, #f0a593, #d17a66)` clipped to text |
| `.elegant-divider` | 60×1px, `linear-gradient(90deg, transparent, accent-500, transparent)` |

Use the `bg-linear-to-*` syntax (Tailwind v4). Don't add new `bg-gradient-to-*`.

### 2.4 Allowed default-palette colours (semantic only)

| Meaning | Classes |
|---|---|
| Success / savings / in stock | `text-green-600 bg-green-50` (+ `border-green-100`) |
| Final "Pay ₹X" button (checkout only) | `bg-green-600 hover:bg-green-700 text-white rounded-full` |
| Error / destructive / remove hover | `text-red-500`, `hover:bg-red-50`, Button `danger` = `bg-red-500` |
| Wishlist count bubble | `bg-red-500 text-white` |
| Order status pills (account + admin only) | yellow/amber = pending, blue = processing, purple = shipped, green = delivered, red = cancelled |

Nothing else from the default palette. In particular, no `gray-*` (use `primary-*`).

### 2.5 Contrast: a known trade-off

The soft palette is part of the brand, but several pairs fail WCAG AA:

| Pair | Ratio |
|---|---|
| White on `accent-500` (main CTA) | 2.47:1 |
| `accent-500` eyebrow on `warm-50` | 2.27:1 |
| `primary-500` copy on `warm-50` | 2.83:1 |
| `primary-900` on `warm-50` | 9.03:1 ✅ |

Rules:
- Body copy that must be read stays `primary-900`/`800`.
- Never put text smaller than `text-sm` in `primary-400` or `accent-500`.
- Fixing CTA contrast is a deliberate `design:` change, not a drive-by fix.

---

## 3. Typography

**Fonts** come from Google Fonts in `index.html`. Keep this URL exactly:

```
https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Inter:wght@300;400;500;600;700&display=swap
```

**Base rules (in CSS):**
- `body`: Inter, 16px/24px, `letter-spacing: 0.01em`, antialiased.
- `h1–h6`: **Cormorant Garamond 600, `letter-spacing: -0.01em`**.

> ⚠️ Every `h1`–`h6` renders in serif, whatever its classes say. For a small sans label (footer column titles, filter titles, USP titles), use `<p>` or `<span>`, **not** `<h3>`. Otherwise you get thin 12–14px serif text (see drift §12).

| Role | Classes |
|---|---|
| Hero H1 | `font-serif text-5xl md:text-6xl lg:text-7xl font-bold text-primary-800 leading-[1.1] mb-8`, with the second line wrapped in `<span class="text-gradient">` |
| Page title (inner banner) | `font-serif text-4xl md:text-5xl font-bold text-primary-900 mb-4` |
| Section H2 | `font-serif text-3xl md:text-5xl font-bold text-primary-900 mb-4` |
| Card / block title | `font-serif text-xl font-semibold text-primary-900` |
| Empty-state / panel heading | `font-serif text-2xl font-bold text-primary-900` |
| **Eyebrow** (above every H2) | `text-xs uppercase tracking-[0.3em] text-accent-600 mb-3` (hero: `text-accent-500 mb-6 font-medium`) |
| Nav link | `text-sm uppercase tracking-[0.15em] text-primary-600 hover:text-accent-600 transition-colors duration-300` |
| Small caps label (footer cols, filter groups) | `text-xs uppercase tracking-[0.2em] text-accent-600 font-semibold mb-4` / `mb-6` |
| Product category line | `text-[10px] font-semibold text-accent-600 uppercase tracking-[0.2em] mb-2` |
| Lead paragraph | `text-lg text-primary-500 leading-relaxed` |
| Body / secondary copy | `text-sm text-primary-500` |
| Meta / caption | `text-xs text-primary-400` |
| Price | `text-xl font-bold text-primary-900` (Inter, never serif) |
| Struck price | `text-sm text-primary-400 line-through` |
| Wordmark "Anovia" | `font-serif text-2xl font-bold tracking-wide` (header `text-primary-700`) |
| Buttons | Inter 500, **UPPERCASE**, `tracking-wide`/`tracking-wider` |

**Casing:**
- Headings are in Title Case.
- Eyebrows, nav, buttons and small labels are UPPERCASE via CSS. Write them in Title Case in JSX and let `uppercase` do the work.

---

## 4. Layout & spacing

| Thing | Rule |
|---|---|
| Container | `.container-custom` = `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` (1280px). Narrow pages: `container-custom max-w-4xl` |
| Section padding | `py-20 md:py-24`. Feature band: `py-24 md:py-28`. USP strip: `py-16` |
| Section header block | `text-center mb-14` → eyebrow → H2 → `<div class="elegant-divider mt-4">` |
| Product grids | `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6` (or `gap-8`) |
| Category grid | `grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5` |
| USP / stats grid | `grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12` (stats: `gap-4 lg:gap-6`) |
| Testimonials | `grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12` |
| Hero | 2 columns at `md`; text left-aligned on desktop, centred on mobile (`text-center md:text-left`) |
| Breakpoints | Home, Header and Footer switch at `md:`. Inner pages use `sm:` and `lg:` |
| Header height | `h-18` (72px) + 1px border, `sticky top-0 z-40` |

Spacing is generous and even. Don't tighten section padding or add dense bands.

---

## 5. Shape, borders & depth

| Element | Radius |
|---|---|
| Buttons, badges, chips, count bubbles, search/newsletter input | `rounded-full` (pill) |
| Cards, tiles, product images, PDP gallery, auth card | `rounded-2xl` (16px) |
| Newsletter card | `rounded-3xl` (24px) |
| Form inputs, selects, textareas, mobile-menu items | `rounded-lg` (8px) |
| Small icon boxes (`w-10 h-10`) | `rounded-xl` / `rounded-lg` |

| Depth | Rule |
|---|---|
| Cards at rest | **Flat**: border only, no shadow |
| Product card hover | `hover:shadow-xl hover:shadow-primary-900/5` |
| Tile hover | `hover:border-accent-400/50 hover:shadow-lg hover:shadow-accent-500/5` |
| Testimonial card | `bg-white/70 backdrop-blur-sm border border-primary-100 shadow-lg shadow-primary-200/20` |
| CTA shadow | `shadow-sm hover:shadow-md`. Commit CTA: `shadow-lg shadow-primary-900/20` |
| Header | `bg-warm-100/90 backdrop-blur-md border-b border-warm-300/50 shadow-sm` |
| Logo disc | `rounded-full bg-white p-1 shadow-sm` |

---

## 6. Motion

**Personality:** quiet. Elements fade, slide a few pixels, zoom images gently, and glow. There is no bounce, no spring, no scroll-jacking and no parallax.

### 6.1 Keyframes (CSS, `@layer utilities`)

| Class | Animation | Used on |
|---|---|---|
| `animate-fadeIn` | opacity 0→1, **0.5s ease-out** | Hero text column, page entrances |
| `animate-slideUp` | opacity 0→1 + translateY(16px→0), **0.5s ease-out** | Hero medallion |
| `animate-slideDown` | opacity 0→1 + translateY(−10px→0), **0.3s ease-out** | Mobile menu, dropdowns |
| `animate-slideLeft` | opacity 0→1 + translateX(10px→0), **0.3s ease-out** | Mobile filter drawer |
| `animate-glow` | opacity 0.4↔0.8, **3s ease-in-out infinite** | Hero ring (`border-accent-300/30`) |
| `animate-shimmer` | background-position sweep, 3s infinite | Defined, currently unused |
| `animate-pulse` | Tailwind built-in | Skeletons (`bg-warm-100`) |
| `animate-spin` | Tailwind built-in | Button / loading spinners |

### 6.2 Transitions

| Use | Classes |
|---|---|
| Default for chrome, CTAs and tiles | `transition-all duration-300` |
| Text / link colour | `transition-colors duration-300` |
| Product card container | `transition-all duration-500` |
| Product image zoom | `group-hover:scale-105 transition-transform duration-700` |
| Button press | `active:scale-[0.97]` |

Easing is Tailwind's default `cubic-bezier(0.4, 0, 0.2, 1)`. Don't add custom easings.

### 6.3 Signature hover recipes

- **Product card:**
  - the image zooms `1.05` over 700ms
  - the card gains a soft tinted shadow
  - the title turns `accent-700`
  - the "Add to Cart" pill fades in and rises 8px: `opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300`
  - **The card itself does not lift.**
- **CTA:** the background lightens one step (`accent-500 → accent-400`) and the shadow goes sm → md. No lift.
- **Tile:** the border turns peach, a soft peach shadow appears, and the icon disc goes `accent-100 → accent-200`. No movement.
- **Header:** sticky and static. Nothing changes on scroll.

### 6.4 Not used, so don't add without a `design:` PR

- scroll-reveal / IntersectionObserver
- exit animations
- carousels
- parallax
- page transitions
- motion libraries

*(Known gap: there is no `prefers-reduced-motion` handling yet. Adding it is welcome, as long as it only reduces motion.)*

---

## 7. Components & recipes

### 7.1 `Button` (`src/components/common/Button.tsx`)

Base classes:
```
inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-300
active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed uppercase
```

| Variant | Classes (live) |
|---|---|
| `accent` (**default CTA**) | `bg-accent-500 text-white hover:bg-accent-400 shadow-sm hover:shadow-md` |
| `primary` | `bg-primary-700 text-white hover:bg-primary-600 shadow-sm hover:shadow-md` |
| `secondary` | `bg-warm-100 text-primary-800 border border-primary-200 hover:bg-warm-200 hover:border-primary-300` |
| `ghost` | `bg-transparent text-primary-600 hover:bg-primary-50` |
| `danger` | `bg-red-500 text-white hover:bg-red-600` |

| Size | Classes |
|---|---|
| `sm` | `px-4 py-1.5 text-sm` |
| `md` | `px-6 py-2.5 text-sm tracking-wide` |
| `lg` | `px-8 py-3.5 text-base tracking-wide` |

- Hero secondary ("Explore Scents"): `<Button variant="secondary">` overridden to `bg-white/70! border-primary-200! text-primary-700! hover:bg-white!`.
- **Commit CTA** (hand-rolled, PDP and checkout): `inline-flex items-center gap-2 px-8 py-3 bg-primary-900 hover:bg-primary-800 text-white rounded-full font-semibold text-sm uppercase tracking-wider transition-all shadow-lg shadow-primary-900/20`.
- New buttons use `<Button>`. Don't hand-roll a new button style.

### 7.2 Form fields

```
w-full px-4 py-3 rounded-lg border border-primary-200 bg-warm-50 text-sm text-primary-900
placeholder-primary-400 focus:outline-none focus:ring-2 focus:ring-accent-400/30
focus:border-accent-400 transition-all
```

- On white cards, use `bg-white` and `px-3 py-2.5`.
- Labels: `block text-sm font-medium text-primary-700 mb-1.5`.
- Pill inputs (newsletter, search) use `rounded-full px-5 py-3.5 bg-white border-primary-200 focus:ring-accent-300/50`.

### 7.3 Product card (canonical = Home "Featured Collection")

```
wrapper   group bg-white rounded-2xl border border-warm-200 overflow-hidden
          hover:shadow-xl hover:shadow-primary-900/5 transition-all duration-500
image box relative overflow-hidden bg-warm-100 h-64
image     w-full h-full object-cover group-hover:scale-105 transition-transform duration-700
badge     absolute top-3 left-3 bg-accent-100 text-accent-700 text-xs font-semibold px-3 py-1 rounded-full tracking-wide
quick-add absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 translate-y-2
          group-hover:translate-y-0 transition-all duration-300
          → pill: inline-flex items-center gap-2 bg-primary-700 text-white px-5 py-2.5 rounded-full shadow-lg
                  text-xs font-semibold uppercase tracking-wider hover:bg-accent-500 hover:text-white transition-colors
body      p-5
category  text-[10px] font-semibold text-accent-600 uppercase tracking-[0.2em] mb-2
title     font-serif text-xl font-semibold text-primary-900 mb-1 group-hover:text-accent-700 transition-colors
stars     fill-accent-500 text-accent-500 (size 14)
price     text-xl font-bold text-primary-900  +  text-sm text-primary-400 line-through
```

- Hide the badge when the discount is 0%.
- Show at most **one** category on the card.

### 7.4 Other recipes

| Pattern | Classes |
|---|---|
| Category tile | `group flex flex-col items-center p-6 bg-white rounded-2xl border border-warm-200 hover:border-accent-400/50 hover:shadow-lg hover:shadow-accent-500/5 transition-all duration-300`. Icon disc `w-14 h-14 rounded-full bg-accent-100 text-accent-600 group-hover:bg-accent-200` |
| USP icon ring | `inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent-100 border border-accent-200 text-accent-600 mb-4 group-hover:bg-accent-200 transition-all duration-300` |
| Stat tile (feature band) | `border border-primary-300/60 bg-white/50 rounded-2xl p-7 text-center hover:border-accent-300 hover:bg-white/80 transition-all duration-300` |
| Testimonial card | `bg-white/70 backdrop-blur-sm border border-primary-100 rounded-2xl p-8 shadow-lg shadow-primary-200/20` |
| Info card | `bg-white rounded-2xl p-8 border border-warm-200 hover:shadow-lg hover:shadow-primary-900/5 transition-all duration-300` |
| Empty state | Icon chip `w-20 h-20 mx-auto mb-5 rounded-full bg-primary-100 flex items-center justify-center` → `font-serif text-2xl font-bold text-primary-900 mb-2` → `text-sm text-primary-500` → Button |
| Tabs (PDP) | `px-6 py-3 text-sm font-semibold uppercase tracking-wider border-b-2 -mb-[2px]`. Active: `text-accent-600 border-accent-500`. Idle: `text-primary-400 border-transparent hover:text-primary-600 hover:border-primary-300` |
| Count bubble (cart) | `absolute -top-1 -right-1 bg-accent-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center` |
| Skeleton | `bg-warm-100 rounded animate-pulse` (image: `h-64 bg-warm-100 rounded-t-xl animate-pulse`) |
| Small icon box | `w-10 h-10 rounded-xl bg-accent-50 text-accent-600 flex items-center justify-center` |

### 7.5 Header (`components/layouts/Header.tsx`)

- **Bar:** `sticky top-0 z-40 bg-warm-100/90 backdrop-blur-md border-b border-warm-300/50 shadow-sm`. Inner: `container-custom flex items-center justify-between h-18`.
- **Logo:** `h-10 w-10 rounded-full bg-white p-1 shadow-sm` disc with the logo image, plus the "Anovia" wordmark (`hidden sm:inline`).
- **Nav:** the nav-link role (§3). Right side: wishlist, cart (accent count bubble), and `Sign In` (ghost sm) / `Sign Up` (accent sm).
- **Mobile menu:** `bg-white/98 backdrop-blur-md border-t border-primary-100 animate-slideDown`. Items: `block py-3 px-4 text-sm uppercase tracking-[0.15em] text-primary-600 hover:text-accent-600 hover:bg-primary-100/60 rounded-lg transition-all`.

### 7.6 Footer (`components/layouts/Footer.tsx`)

- `bg-linear-to-b from-primary-200 to-primary-300/60 text-primary-700`.
- 4 columns: brand, links, help, Get in Touch.
- Column titles use the small-caps label role.
- Links: `text-primary-500 hover:text-accent-500 transition-colors duration-300`.
- Bottom line: `text-xs text-primary-400`.
- Socials: Instagram + WhatsApp.

### 7.7 Toasts

Current setup: `react-hot-toast` `<Toaster position="top-right">`, 4000ms, white background, `#000` text, 8px radius. This is **off-brand** (see §12), and it is the only place pure black is allowed until it's themed.

---

## 8. Page compositions

### Home (top → bottom)

| # | Section | Background |
|---|---|---|
| 1 | **Hero.** Left: eyebrow "Handcrafted Luxury", H1 "Illuminate Your / *Moments*" (gradient), lead copy, `Shop Collection` (accent lg) + `Explore Scents` (secondary), a tracked trust line. Right: a logo medallion (`w-32 h-32 md:w-40 md:h-40 rounded-full bg-white border border-accent-200/40 shadow-xl shadow-accent-200/10 p-4`) inside a glowing ring, then "Anovia" + "LUXURY CANDLES" | Hero gradient + glow orbs + bottom fade to `warm-50` |
| 2 | USP strip: 4 icon rings | `bg-warm-100` |
| 3 | Shop by Category: 6 tiles | `bg-primary-50` |
| 4 | Featured Collection: 6 product cards (3×2) | `bg-warm-100` |
| 5 | Gift band + 4 stat tiles | Gift/feature gradient |
| 6 | Testimonials: 3 cards | `bg-accent-50` |
| 7 | Newsletter: a rounded card inside the section | `bg-warm-100` → newsletter-card gradient |
| — | Footer | Footer gradient |

**Rule:** sections alternate cream ↔ pale sage/blush, with two gradient feature bands (hero and gift). **Never add a dark section.**

### Inner-page templates

- **Storefront** (Shop, About, Customer Service, Wishlist): inner-page banner gradient with eyebrow + page title, then cream body and white `rounded-2xl` cards.
- **Utility** (Cart, Checkout, PDP, Account, Order Confirmation): cream body and white `rounded-2xl border-warm-200` / `border-primary-100` cards. Commit CTAs are `primary-900` pills.
- **Auth** (`/auth/login`, `/auth/signup`): auth-page wash, a centred white `rounded-2xl` card, a full-width accent pill and a cream "Continue with Google" pill.
- **Admin** (`/admin/*`): same tokens and serif titles, white `rounded-xl` cards. Admin may use `rounded-lg` sentence-case buttons (the only place pills aren't required).
- **404:** serif "404", "Page not found", a sage "Go Home" pill.

---

## 9. Iconography

- **lucide-react only.** Size icons with the `size` prop (`14`, `16`, `18`; `20–24` for feature icons), not with `w-/h-` classes. Use the default stroke width.
- Icons inherit text colour. Feature icons sit in an accent tint disc (§7.4).
- `Flame` is the signature brand icon.
- Each category should map to its own icon. Don't reuse the fallback `Flame` for every tile (drift §12).

---

## 10. Imagery & logo

- **Products:** fill an `h-64` `bg-warm-100` box with `object-cover`. On the PDP: `aspect-square rounded-2xl bg-primary-50 border border-primary-100`.
- **Hero:** no photography. The visual is the typographic lockup + the logo medallion. Keep it that way unless a `design:` PR changes it.
- **Logo:** the round logo image always sits in a white disc (header 40px, hero 128–160px, footer). The favicon is the same logo.
- Product and logo images live in **Firebase Storage**.
- Every `<img>` needs a meaningful `alt` (product name).

---

## 11. Voice & copy

- **Storefront voice:** warm, sensory, boutique ("Illuminate", "Stay in the Glow", "Gift with Intention"). Use short two-beat headlines, with the second beat often in `.text-gradient`.
- **About voice:** personal and small-business ("Born from a Small Kitchen, Built with Heart").
- **India-first:** ₹ via `formatCurrency` (`₹1,499.00`), GST, PIN code, "Pan-India".
- **Brand claims are NOT locked.** Wax type ("soy wax" vs beeswax), scent counts and customer stats must be confirmed by the owners before you write new copy that repeats them.

---

## 12. Known drift: live today, not part of the lock

These exist on the live site. **Don't copy them.** When you touch one, move it to the canonical recipe.

| # | Drift | Canonical |
|---|---|---|
| 1 | Discount badge in 3 styles: peach (Home), `bg-primary-950 text-accent-400` (Shop), `bg-red-500` (PDP) | Peach `bg-accent-100 text-accent-700` (§7.3) |
| 2 | Leftover dark noir classes (`bg-primary-950`) on Shop filter chips, view toggles and badges | Sage/peach equivalents. `primary-950` is for text only |
| 3 | About CTAs are `rounded-lg`, mixed case, `font-semibold` | Uppercase pills (`<Button>`) |
| 4 | `h3` used for small labels renders as 12–14px serif (USP titles, footer columns, related-product titles) | `<p>`/`<span>` with the small-caps or sans role |
| 5 | PDP uses red/green default palette for badges and chips | Only the semantic uses in §2.4 |
| 6 | Toasts are white/black | To be themed in a `design:` PR (e.g. `primary-900` text, `rounded-2xl`, `border-warm-200`) |
| 7 | "-0%" / "Save ₹0" badges | Hide the badge when the discount is 0 |
| 8 | Every category tile shows the fallback `Flame` icon | One icon per category |
| 9 | Card category line lists up to 4 categories and wraps | One category |
| 10 | Image zoom runs at 300/500/700ms on different pages | 700ms |
| 11 | Testimonial quotes use Inter italic, which isn't loaded (faux italic) | Non-italic, or load Inter italic in a `design:` PR |
| 12 | Old brown `#a67f66` in the boot spinner and profile banner (repo code) | `accent-500` / `primary-*` |
| 13 | Common components (`Card`, `Badge`, `Alert`, `Select`, `Skeleton`, `EmptyState`) use `gray-*` | Retheme to tokens before using them |

---

## 13. Housekeeping facts (so nobody "fixes" the wrong thing)

- **Tailwind v4:** the theme lives in **`src/styles/globals.css`** (`@import "tailwindcss"` + `@theme`), imported once in `App.tsx`.
- **`tailwind.config.js` is dead.** Tailwind v4 ignores it, and its Poppins/Playfair/rose-brown palette is not the design. Its `forms` plugin and `prose` classes do nothing.
- **`src/index.css` and `src/App.css` are dead** Vite starter files.
- Custom `.animate-*` classes are plain CSS inside `@layer utilities`. Variants like `motion-safe:` won't apply to them unless they are moved to `@utility`.
- On touch devices, Tailwind v4 only applies `hover:` with a pointer. The card quick-add pill is invisible on mobile (it stays tappable through the card link).

---

## 14. Changelog

| Date | Change | Approved by |
|---|---|---|
| 2026-10-12 | Locked the live "Sage & Blush" design (deploy of 2026-04-09) as the source of truth. Repo `src/` still has the old Noir & Gold source; sync pending. | Nikunj |
