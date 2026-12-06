# NEXORA Store — Bilingual Luxury Concept E-Commerce Storefront (v2.0)

> **Full-stack bilingual concept e-commerce platform built with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, and NextAuth.**
> Designed & Developed by **[NasrDev](https://nasrdev.com/)**

[![Next.js](https://img.shields.io/badge/Next.js-15.5-000000?style=flat-square&logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19.1-149ECA?style=flat-square&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Lighthouse](https://img.shields.io/badge/Lighthouse-100%20%7C%20100%20%7C%20100%20%7C%20100-1F5E45?style=flat-square&logo=lighthouse)](https://developer.chrome.com/docs/lighthouse)
[![License: MIT](https://img.shields.io/badge/License-MIT-7D5B34?style=flat-square)](LICENSE)

---

## Overview

**NEXORA Store v2.0** is a concept e-commerce storefront showcasing an editorial design system, full English & Egyptian Arabic (`العامية المصرية`) RTL localization, WCAG AA accessibility, and 100/100/100/100 Lighthouse performance across both Mobile and Desktop.

Powered by Next.js 15's App Router and connected to the RouteMisr eCommerce REST API, NEXORA delivers server-rendered product discovery, instant `Cmd/Ctrl+K` catalog search, persistent cart and wishlist synchronization, full customer account & address management, and dual-mode checkout (Stripe Card & Cash on Delivery).

---

## What's New in v2.0

### Editorial Design System & Zero-Flash Theming
- **Dual Gallery Palette**: Warm Alabaster light mode & Nocturne Obsidian dark mode (zero purple cast) accented with WCAG AA Burnished Brass (`#7D5B34` / `#C9A472`), emerald success, and high-contrast crimson badges.
- **13-Role Centralized Typography Scale**: Curated pairing of `Cormorant Garamond` (editorial display), `Plus Jakarta Sans` (Latin UI), `JetBrains Mono` (tabular pricing & metadata), and `IBM Plex Sans Arabic` (Arabic script with optical size parity).
- **Zero-Flash SSR Theme Hydration**: Cookie-backed SSR theme class (`nexora_theme`) + synchronous `<head>` pre-paint script and `disableTransitionOnChange` eliminate light/dark flashes on load and refresh.
- **Custom Theme-Matched Notifications**: Bespoke Sonner toaster with solid popover surfaces, logical inline-start accent stripes, semantic Lucide icons, and EN/AR typography parity.
- **Lightweight Seasonal Snow Overlay**: Optional, reduced-motion-aware HTML5 `<canvas>` ambient snow effect (`src/config/seasonal.ts` → `SEASONAL_EFFECTS.snow`) deferred `1.2s` after mount with zero Lighthouse impact.

### Full Bilingual English & Egyptian Arabic (RTL) Localization
- **URL-Authoritative Locale Routing**: English at `/` and Egyptian Arabic at `/ar` via Edge Middleware rewrites, synced locale cookies, `lang`/`dir` attributes, and localized `hreflang` metadata.
- **Natural Egyptian Arabic (`العامية المصرية`)**: Complete UI dictionary parity plus localized product titles, descriptions, brand names, subcategories, server/API error messages, EGP currency formatting, and Arabic pluralization (`pickPluralForm`).
- **True BiDi & Logical CSS**: CSS logical properties (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`), mirrored directional arrows/chevrons/half-stars, and isolated `<bdi dir="ltr">` spans for emails, phone numbers, SKUs, and discount percentages (`-37%`).

### Storefront, Account Hub & Checkout Experience
- **Instant Search Modal (`Cmd/Ctrl+K`)**: Bilingual search across products, brands, and departments with keyboard navigation and automatic image fallback.
- **Interactive Catalog & Product Showcase**: Live filtering by department, official brand, price bracket, stock status, and offers; multi-angle image gallery with lightbox zoom and keyboard navigation; tabbed product specifications.
- **Server-Hydrated Auth & Synced Badges**: Server-side `getServerSession` hydration eliminates login-button flashes on refresh, paired with subtle loading spinners on Cart and Wishlist icon badges while syncing.
- **Slide-Out Cart Drawer & Checkout**: Real-time server-authoritative pricing, stock ceilings, saved-address picker with preferred address bookmarking, and Stripe + Cash on Delivery flows.
- **Customer Account Hub**: Dedicated `/account`, `/account/profile`, `/account/addresses`, `/allorders`, `/allorders/[orderId]` receipts, `/wishlist`, and `/changepassword` routes.

---

## Verified Production Lighthouse Scores

Audited with **Lighthouse 13.7.0** against `next start` across Mobile and Desktop:

| Route & Form Factor | Performance | Accessibility | Best Practices | SEO | LCP | TBT | CLS |
|---|---:|---:|---:|---:|---:|---:|---:|
| **Desktop EN** (`/`) | **100** | **100** | **100** | **100** | `0.6 s` | `0 ms` | `0.006` |
| **Mobile EN** (`/`) | **100** | **100** | **100** | **100** | `1.4 s` | `20 ms` | `0.048` |
| **Desktop AR** (`/ar`) | **100** | **100** | **100** | **100** | `0.4 s` | `0 ms` | `0.006` |
| **Mobile AR** (`/ar`) | **100** | **100** | **100** | **100** | `1.4 s` | `30 ms` | `0.003` |
| **Desktop EN/AR** (`/products`) | **100** | **100** | **100** | **100** | `0.4–0.7 s` | `0 ms` | `0.001` |
| **Mobile EN/AR** (`/products`) | **100** | **100** | **100** | **100** | `1.4 s` | `40–50 ms` | `0.001–0.005` |

---

## Architecture

```text
src/
├── actions/          # Next.js Server Actions (account, address, cart, order, password, wishlist)
├── app/
│   ├── (auth)/       # Auth flows (login, register, forgotpassword, verifycode, resetpassword, changepassword)
│   ├── (pages)/      # Storefront & account pages (products, categories, brands, cart, wishlist, account, allorders)
│   ├── api/          # NextAuth handler & catalog search endpoint
│   ├── globals.css   # Design tokens, 13-role typography scale, RTL rules & custom toaster styles
│   └── layout.tsx    # Root server layout (fonts, SSR theme & session hydration, providers)
├── components/
│   ├── account/      # AccountShell, ProfileFormClient, AddressesClient
│   ├── auth/         # Split editorial AuthShell
│   ├── brands/       # BrandCard & searchable BrandsDirectoryClient
│   ├── cart/         # CartDrawer, CartItem, CheckoutDialog (Stripe & COD)
│   ├── categories/   # CategoryCard
│   ├── common/       # Navbar, Footer, SearchModal, LanguageSwitcher, ThemeToggle, LocaleLink, Logo
│   ├── home/         # HeroShowcase, BrandTicker, EditorialDepartments, CuratedEdit, FlagshipCampaign, OffersCarousel, BrandStandards
│   ├── motion/       # Reduced-motion Reveal & SeasonalSnow canvas overlay
│   ├── products/     # ProductCard, ProductCatalogClient, ProductImageGallery, ProductDetailsTabs
│   └── ui/           # Accessible Radix UI + Tailwind primitives
├── config/           # Developer attribution & seasonal effect feature flags
├── i18n/             # Locale routing helpers, EN/AR dictionaries, Egyptian Arabic catalog localization & server message translator
├── lib/              # Auth helpers, RouteMisr HTTP client, env validation, pricing, curation & validators
├── provider/         # AuthProvider, LanguageProvider, ThemeProvider, CartContextProvider, WishlistContextProvider
├── schema/           # Localized Zod schemas for all forms
├── services/         # Catalog & auth API services
└── __tests__/        # Vitest unit & integration test suite (29 tests)
```

---

## Getting Started

### Prerequisites
- **Node.js 20+** and `npm`

### 1. Clone & Install
```bash
git clone https://github.com/nasrdevstudio/Nexora-Store.git
cd Nexora-Store
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

```env
# RouteMisr eCommerce REST API
NEXT_PUBLIC_SITE_URL=https://ecommerce.routemisr.com/api/v1

# NextAuth JWT Signing Secret (REQUIRED in production — generate a 32+ byte secret)
NEXTAUTH_SECRET=replace_with_generated_32_byte_random_secret
AUTH_SECRET=replace_with_generated_32_byte_random_secret

# Canonical App URL
NEXTAUTH_URL=http://localhost:3000
```

### 3. Run Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) (English) or [http://localhost:3000/ar](http://localhost:3000/ar) (Egyptian Arabic).

### 4. Verify Build & Tests
```bash
npm test            # Run 29 Vitest tests
npm run lint        # ESLint
npx tsc --noEmit    # Strict TypeScript check
npm run build       # Production build
```

---

## Deploying to Vercel

1. Import `nasrdevstudio/Nexora-Store` into Vercel.
2. Add the following **Environment Variables** in Vercel Project Settings:
   - `NEXTAUTH_SECRET` *(required — generate with `openssl rand -base64 32`)*
   - `NEXTAUTH_URL` *(your deployed `https://...` URL)*
   - `NEXT_PUBLIC_SITE_URL`=`https://ecommerce.routemisr.com/api/v1`
3. Deploy — Next.js Image Optimization (`AVIF`/`WebP`), security headers (`CSP`, `HSTS`, `X-Frame-Options`), and bilingual `/ar` Edge Middleware work out of the box.

> **Note**: NEXORA Store is a portfolio concept storefront connected to the RouteMisr demo eCommerce API; no real orders or payments are processed.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 15 (App Router, Server Actions, Edge Middleware) |
| **UI & Motion** | React 19, Radix UI Primitives, Embla Carousel, Lucide Icons |
| **Styling** | Tailwind CSS v4 (`@theme inline`, logical RTL utilities, OKLCH palette) |
| **Typography** | `Cormorant Garamond`, `Plus Jakarta Sans`, `JetBrains Mono`, `IBM Plex Sans Arabic` |
| **Language & Testing** | TypeScript 5 (`strict: true`), Vitest 5 |
| **Auth & Forms** | NextAuth.js v4 (HttpOnly JWT sessions), React Hook Form, Zod |
| **Notifications** | Sonner (custom NEXORA light/dark theme) |

---

## Author

**NasrDev** (Nasr Elshamekh)
- **Website**: [nasrdev.com](https://nasrdev.com/)
- **GitHub**: [@nasrdevstudio](https://github.com/nasrdevstudio)

## License

Licensed under the [MIT License](LICENSE).
