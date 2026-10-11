# Anovia Candles 🕯️

The e-commerce store for **Anovia Candles**: handcrafted decorative candles, sold Pan-India.

**Live:** https://anovia-candles.web.app (Firebase Hosting)

> **Design is locked.** The look and feel (the "Sage & Blush" theme) is documented in **[DESIGN.md](DESIGN.md)**. Any UI change must follow it.
> Contributors and AI assistants: read **[CLAUDE.md](CLAUDE.md)** first.

> ⚠️ **Source sync pending.** `main` currently holds an older "Noir & Gold" version of the code (25 Feb 2026). The live site was deployed on 9 Apr 2026 from newer source that hasn't been pushed yet. **Don't deploy from `main` until it's synced.** See CLAUDE.md §2.

---

## Tech stack

| Layer | Technology |
|---|---|
| Framework | React 19 + TypeScript 5.9 |
| Build tool | Vite 7 |
| Styling | Tailwind CSS 4 (theme in `src/styles/globals.css`) |
| Routing | React Router 7 |
| State | Zustand 5 (cart and wishlist persisted to localStorage) |
| Backend | Firebase 12: Auth (email + Google), Firestore, Storage, Hosting |
| Payments | Razorpay Checkout (currently **test mode**) |
| Icons / toasts | lucide-react · react-hot-toast |
| Fonts | Cormorant Garamond (headings) + Inter (body), via Google Fonts |

`zod`, `axios` and `date-fns` are installed but not used yet.

---

## Features

### Storefront
- **Home:** gradient hero, USP strip, shop by category, featured collection, gift band with stats, testimonials, newsletter.
- **Shop:** category filters, price ranges, sorting, search, grid/list view, pagination.
- **Product detail:** image gallery, ratings, quantity, add to cart, wishlist, Description · Product Details · Shipping & Returns tabs, "You May Also Like".
- **Cart:** quantity controls, price summary with 18% GST + shipping, and a free-shipping threshold (₹1,499+).
- **Checkout:** sign-in gate → **Shipping → Review → Payment** (Razorpay) → order confirmation.
- **Wishlist**, **About** (brand story, timeline, contact form), **Customer Service** (FAQ, shipping, returns, payments), **404**.

### Customer account
- **My Profile** (details, saved addresses, order stats, change password), **My Orders** (history and status), **Wishlist**.
- Cart, wishlist and saved addresses are kept per user on the same device across logout/login.

### Admin (`/admin`, for users with `role: 'admin'`)
- **Dashboard:** revenue, orders, product stats.
- **Products:** create, edit and delete, with image upload to Firebase Storage.
- **Orders:** list and detail, with order and payment status updates.
- *(Live build also has **Categories** management at `/admin/categories`. Its source isn't in the repo yet.)*

### Routes

| Path | Page |
|---|---|
| `/` · `/shop` · `/product/:id` | Home · Shop · Product detail |
| `/cart` · `/checkout` · `/order-confirmation/:id` | Cart · Checkout · Confirmation |
| `/about` · `/customer-service` | About · Customer service |
| `/auth/login` · `/auth/signup` | Sign in · Sign up |
| `/account/profile` · `/account/orders` · `/account/orders/:id` · `/account/wishlist` | Account |
| `/admin/dashboard` · `/admin/products` · `/admin/products/create` · `/admin/products/:id/edit` · `/admin/orders` · `/admin/orders/:id` | Admin |
| `/seed` | Dev-only product seeder (writes to Firestore) |

---

## Project structure

```
src/
├── components/
│   ├── common/        # Button, Card, Input + small UI helpers (Utils.tsx)
│   └── layouts/       # Header, Footer, MainLayout (+ AdminLayout), ProtectedRoute
├── constants/         # Routes, shipping/tax config, categories, contact info
├── hooks/             # Auth listener, per-user cart/wishlist persistence
├── pages/
│   ├── account/       # MyProfile, MyOrders
│   ├── admin/         # Dashboard, Products, ProductForm, Orders, OrderDetail
│   ├── auth/          # Login, Signup
│   └── Home, Shop, ProductDetail, Cart, Checkout, OrderConfirmation,
│       Wishlist, About, CustomerService, NotFound, SeedProducts
├── services/          # firebase/config, auth, products, orders, payments
├── store/             # Zustand: authStore, cartStore, wishlistStore
├── styles/
│   └── globals.css    # ← Tailwind v4 theme + base styles + animations (the only CSS in use)
├── types/             # Shared types + Razorpay typings
├── utils/helpers.ts   # formatCurrency (₹), misc helpers
├── router.tsx         # Routes + <Toaster>
└── main.tsx
scripts/seed-products.mjs   # Node seeder for sample products
```

Not used (leftovers): `tailwind.config.js`, `src/index.css`, `src/App.css`, `src/assets/react.svg`, `public/index.html` (Firebase placeholder).

---

## Getting started

**Prerequisites:** Node.js **20.19+**, npm, and access to the `anovia-candles` Firebase project (ask Yash).

```bash
git clone https://github.com/yverma32/Anovia-Website.git
cd Anovia-Website
npm install
cp .env.example .env    # then fill in the values below
npm run dev             # http://localhost:5173
```

### Environment variables (`.env`)

| Variable | Where to get it |
|---|---|
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` | Firebase Console → Project settings → Your apps |
| `VITE_RAZORPAY_KEY_ID` | Razorpay Dashboard (use the `rzp_test_` key for development) |
| `VITE_APP_URL` | Site URL (currently unused) |

### Useful scripts

```bash
npm run lint      # ESLint
npm run build     # type-check + production build → dist/
npm run preview   # serve the build locally
```

### Data setup
- **Sample products:** open `/seed` in dev, or run `node scripts/seed-products.mjs`.
- **Make an admin:** in the Firestore console, set `users/{uid}.role` to `"admin"`.

### Deploy (owners only)

```bash
npm run build
firebase deploy --only hosting
```

Only deploy with the owners' OK, and only from code that matches DESIGN.md.

---

## Workflow

- One branch per task (`feat/…`, `fix/…`, `docs/…`), then a PR into `main`. No direct commits to `main`.
- Design changes go in their own `design: …` PR that updates DESIGN.md (see its §0).

---

## Known issues / roadmap

- **Product images, logo and favicon don't load on the live site.** Firebase Storage returns HTTP 402; check the Firebase billing plan.
- **Source sync:** push the April 2026 source that's live, so `main` matches the deployed site.
- **Payments:** move to server-side Razorpay order creation + signature verification (Cloud Function) before going live with real money.
- Firestore / Storage security rules aren't versioned in the repo. Add `firestore.rules` and `storage.rules`.
- Placeholder contact details on About / Footer; shipping fees and times differ between pages.
- No per-page SEO titles, sitemap or analytics yet.
- Design drift to clean up: see DESIGN.md §12.

---

## License

Proprietary. All rights reserved.
