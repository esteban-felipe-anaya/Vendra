# Vendra — Web (Storefront + Merchant Portal)

Customer storefront **and** merchant (shop) portal in one Next.js app. Authenticates with Supabase
and calls the real Vendra Spring Boot API — no mock data.

- **Stack:** Next.js 14 (App Router, TS strict) · MUI v6 + MUI X (DataGrid/Charts) ·
  `@supabase/ssr` (auth + Realtime) · TanStack Query · react-hook-form + zod · framer-motion ·
  Stripe Elements · react-leaflet (live map).
- **Typed API client:** generated from `../docs/openapi.json` into `src/lib/api/schema.ts`.

## Setup

```bash
cp .env.example .env.local        # fill Supabase + API base URL + Stripe publishable key
npm install
npm run gen:api                    # regenerate the typed client when the backend contract changes
npm run dev                        # http://localhost:3000
```

`npm run build` is green with TS strict.

## Routes

| Area | Routes |
|------|--------|
| Storefront | `/` · `/products` · `/products/[id]` · `/shops` · `/shops/[slug]` · `/cart` · `/checkout` · `/orders` · `/orders/[id]` (live tracking + courier map) · `/wishlist` · `/account` |
| Merchant (`shop` role) | `/merchant` (dashboard) · `/merchant/products` · `/merchant/orders` (live board) · `/merchant/earnings` · `/merchant/profile` (+ Stripe Connect onboarding) |

## How it talks to the backend

`src/lib/api/client.ts` wraps `openapi-fetch` with the typed `paths` and injects the Supabase JWT on
every request. `src/lib/api/hooks.ts` (+ `storeHooks.ts`, `merchantHooks.ts`) are TanStack Query
hooks — the only data path. Live order status + courier location use Supabase Realtime
(`courier_locations`, `sub_orders`) with a polling fallback. Checkout uses Stripe Elements with the
PaymentIntent client secret returned by `POST /api/v1/checkout`.

Theme is built from the shared design tokens (`src/theme/tokens.ts`, mirroring
`../docs/branding/design-tokens.json`).
