# Anovia Candles store: rules for AI assistants and contributors

This is the Anovia Candles e-commerce store: Vite + React 19 + TypeScript + Tailwind CSS v4 + Zustand + Firebase + Razorpay.
Live at https://anovia-candles.web.app. It is owned by Yash (`yverma32`), and Nikunj is a collaborator.

## 1. The design is LOCKED. Read `DESIGN.md` before any UI change.

`DESIGN.md` is the source of truth for colours, type, spacing, shapes, motion, components and page composition (the live "Sage & Blush" theme).

- Build new UI **only** from its tokens and recipes. Copy the nearest existing recipe.
- **Never** add hex/rgb colours, arbitrary colour values, new fonts or weights, new keyframes or easings, or animation libraries. Never add dark sections, and never use `gray-*` or other default-palette colours outside DESIGN.md §2.4.
- Buttons are uppercase pills (`<Button>`), cards are `rounded-2xl` with a `border-warm-200` hairline, and inputs are `rounded-lg`.
- Anything listed under DESIGN.md §12 "Known drift" is **not** precedent. When you touch it, move it toward the canonical recipe.
- To change the design itself, open a separate PR titled `design: …` that updates `DESIGN.md` and its Changelog, with before/after screenshots. It needs **both owners'** approval. If a task seems to need a design change, stop and ask. Don't improvise.

## 2. ⚠️ Source sync pending

`main` (commit `7b9ceea`, 25 Feb 2026) holds an **older Noir & Gold** version. The live site was built on 9 Apr 2026 from source that **is not in this repo yet**. It has the sage/peach theme, a logo image, `/admin/categories` and a WhatsApp footer.

- **Do not deploy from the current `src/`.** It would revert the live site to the old dark theme.
- Until Yash pushes the April source, describe UI work against `DESIGN.md`, not against `src/styles/globals.css`.
- After the sync, check that `globals.css` `@theme` matches DESIGN.md §2.1 exactly, then delete this section.

## 3. Workflow

- **Never commit to `main`.** Use a branch per task (`feat/…`, `fix/…`, `docs/…`, `design/…`), push it and open a PR for review.
- **Never run `firebase deploy`** or change Firebase or Razorpay settings without explicit OK from the owners.
- **Don't add dependencies** without asking. `zod`, `axios` and `date-fns` are installed but unused, so prefer what's already there.
- Never commit `.env` or any secret. The Firebase config belongs in `.env` (see `.env.example`). Don't copy it into new scripts.
- Brand claims (wax type, scent counts, customer stats, shipping times) are **not** settled. Confirm them with the owners before writing new copy that repeats them.

## 4. Commands

Requires Node **20.19+** (Vite 7).

```bash
npm install
cp .env.example .env   # fill in Firebase + Razorpay (test) keys
npm run dev            # http://localhost:5173
npm run lint
npm run build          # tsc -b && vite build → dist/
```

**Before you open a PR that touches UI:**
1. Run `npm run lint` and `npm run build`.
2. Look at the change at **390px** and **1440px** wide.
3. Compare it with DESIGN.md: section backgrounds, recipes, hover and motion.

## 5. Codebase gotchas

- **Tailwind v4.** The theme lives in `src/styles/globals.css` (`@theme`), imported once in `src/App.tsx`. `tailwind.config.js` is **ignored** (a dead v3 leftover), and so are `src/index.css` and `src/App.css`. Don't edit them, and don't revive them.
- **Every `h1`–`h6` renders Cormorant Garamond 600** via base CSS. For small sans labels use `<p>`/`<span>`, not `<h3>`.
- `<Button>` merges classes with `clsx` (no tailwind-merge). Overriding a variant needs the v4 important suffix, e.g. `bg-white/70!`.
- Use v4 gradient syntax: `bg-linear-to-br`, not `bg-gradient-to-br`.
- The custom `.animate-*` classes are plain CSS in `@layer utilities`, so `motion-safe:` and similar variants don't apply to them.
- Most of `src/components/common` (`Card`, `Select`, `Badge`, `Alert`, `Skeleton`, `EmptyState`…) is unused and styled with `gray-*`. Retheme a component to the tokens before you use it.
- Prices are formatted with `formatCurrency` in `src/utils/helpers.ts` (`₹1,499.00`). Free-shipping threshold: `FREE_SHIPPING_THRESHOLD` in `src/constants`. Use the constant; don't hard-code "₹1,499".
- Login is at `/auth/login`, not `/login`.
- Admin access = `users/{uid}.role === 'admin'` in Firestore, set by hand in the console.
- Product and logo images are served from Firebase Storage.
