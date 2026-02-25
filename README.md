# Anovia Candles 🕯️

A premium luxury candle e-commerce web application built with React, TypeScript, and Firebase.

**Live:** [https://anovia-candles.web.app](https://anovia-candles.web.app)

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | React 19 + TypeScript 5.9 |
| **Build Tool** | Vite 7.3 |
| **Styling** | Tailwind CSS 4 |
| **State Management** | Zustand (with persist middleware) |
| **Backend / Auth** | Firebase (Auth, Firestore, Storage, Hosting) |
| **Payments** | Razorpay |
| **Routing** | React Router v7 |
| **Validation** | Zod |
| **Icons** | Lucide React |
| **Notifications** | React Hot Toast |

---

## Features

### Storefront
- **Home** — Hero, featured products, categories, newsletter section
- **Shop** — Grid/list views, category filters, sorting, search, pagination
- **Product Detail** — Image gallery, size/variant selection, add to cart, wishlist
- **Cart** — Quantity controls, price summary, free shipping threshold (₹1,499+)
- **Checkout** — Multi-step (address → payment → confirmation), Razorpay integration, auth gate
- **Wishlist** — Add/remove from any page, move to cart, persisted per user
- **Order Confirmation** — Post-purchase summary with order details

### Customer Account
- **My Profile** — Personal info, saved addresses, order stats, change password
- **My Orders** — Order history with status tracking
- **Wishlist** — Dedicated wishlist management page

### Admin Panel (`/admin`)
- **Dashboard** — Revenue, order count, product stats
- **Products** — CRUD with image upload (Firebase Storage)
- **Orders** — Order management with status updates and detail view

### Other Pages
- **About Us / Contact** — Brand story, contact form
- **Customer Service** — FAQ, shipping, returns, payment info

### Auth & Security
- Email/password and Google sign-in (Firebase Auth)
- Protected routes for account pages and admin panel
- Checkout auth gate with redirect flow back after login
- User-specific data persistence (cart/wishlist survive logout/login cycles)

---

## Project Structure

```
src/
├── components/
│   ├── common/          # Reusable UI components
│   └── layouts/         # Header, Footer, AdminLayout
├── constants/           # Routes, config, toast messages
├── context/             # Auth context provider
├── features/            # Feature-specific components
├── hooks/               # Custom hooks (auth, async)
├── pages/
│   ├── admin/           # Dashboard, Products, ProductForm, Orders, OrderDetail
│   ├── account/         # MyProfile, MyOrders
│   ├── auth/            # Login, Signup
│   ├── Home.tsx
│   ├── Shop.tsx
│   ├── ProductDetail.tsx
│   ├── Cart.tsx
│   ├── Checkout.tsx
│   ├── Wishlist.tsx
│   ├── OrderConfirmation.tsx
│   ├── About.tsx
│   └── CustomerService.tsx
├── services/
│   ├── auth/            # Firebase auth service
│   ├── firebase/        # Firebase config & initialization
│   ├── orders/          # Order CRUD
│   ├── payments/        # Razorpay integration
│   └── products/        # Product CRUD
├── store/               # Zustand stores (cart, wishlist)
├── styles/              # Global styles, Tailwind theme
├── types/               # TypeScript type definitions
├── utils/               # Utility functions
├── router.tsx           # Route definitions
└── main.tsx             # App entry point
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+
- Firebase project with Auth, Firestore, Storage enabled

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/anovia-website.git
cd anovia-website

# Install dependencies
npm install
```

### Environment Setup

Create a `.env` file in the project root with your Firebase config:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_RAZORPAY_KEY_ID=your_razorpay_key
```

### Development

```bash
npm run dev
```

### Build & Preview

```bash
npm run build
npm run preview
```

### Lint

```bash
npm run lint
```

### Deploy to Firebase Hosting

```bash
npm run build
firebase deploy --only hosting
```

---

## Design

- **Color Palette:** Deep charcoal noir primary, warm gold accent
- **Typography:** Cormorant Garamond (serif headings) + Inter (sans body)
- **Responsive:** Mobile-first design with Tailwind CSS breakpoints

---

## License

This project is proprietary. All rights reserved.
