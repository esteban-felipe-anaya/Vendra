# Vendra — Architecture

Vendra is a production-grade **multi-vendor marketplace with delivery**. Four actors:

| Actor | Surface | Role |
|-------|---------|------|
| **Customer** | web storefront, mobile app | browse, multi-shop cart, checkout, track, review |
| **Shop / merchant** | web merchant portal | catalog & inventory, fulfil orders, earnings |
| **Courier** | mobile courier mode | accept dispatch, deliver, location updates, earnings |
| **Admin** | admin panel | approve shops, moderate, oversee orders, payouts, commission |

## 1. System diagram

```
        ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
        │  web (Next)  │   │ mobile(Flutter)│  │ admin (Next) │
        │ storefront + │   │ customer +    │   │  operator    │
        │  merchant    │   │  courier      │   │              │
        └──────┬───────┘   └──────┬────────┘   └──────┬───────┘
               │  Supabase Auth SDK → sign in → JWT (ES256/RS256, asymmetric)
               │  Authorization: Bearer <jwt>
               ▼            ▼                   ▼
        ┌───────────────────────────────────────────────────┐
        │              Spring Boot API server                │
        │  • OAuth2 Resource Server — verifies JWT via JWKS  │
        │  • Authorizes by role (app_metadata.role)          │
        │  • ALL business logic + money math (server-side)   │
        │  • JDBC with service/secret key (bypasses RLS)     │
        └───────────────────────┬───────────────────────────┘
                                │ JDBC (5432/6543 pooler)
                                ▼
        ┌───────────────────────────────────────────────────┐
        │                     Supabase                       │
        │  PostgreSQL (schema = source of truth, RLS)        │
        │  Auth (identity + JWT)  ·  Storage (image buckets) │
        │  Realtime (order status, courier location, jobs)   │
        └───────────────────────────────────────────────────┘

   Client-direct (NOT through Spring), constrained by RLS:
     • Realtime subscriptions  (live order/courier_location/notification rows)
     • Storage signed uploads / public reads
```

## 2. Ownership boundaries

### Supabase owns
- **PostgreSQL** — the schema is the single source of truth, defined exclusively in
  `backend/supabase/migrations/*.sql`. **No Flyway.** RLS on all tenant tables.
- **Auth** — identity + JWT issuance. Asymmetric signing (ES256/RS256) enabled (default for new
  projects since Oct 2025). HS256 shared-secret accepted as a legacy fallback.
- **Storage** — buckets `products`, `shops`, `avatars` with policies.
- **Realtime** — broadcasts row changes for `sub_orders`, `deliveries`, `courier_locations`,
  `notifications` to subscribed, RLS-authorized clients.

### Spring Boot owns
- The **REST API** every client calls. OpenAPI published at `/docs` (Swagger UI), spec checked into
  `docs/openapi.json`.
- **JPA entities** mapped to the Supabase-owned schema with **`spring.jpa.hibernate.ddl-auto=validate`**
  — Hibernate never alters the schema; a mismatch fails startup (catches drift).
- **Business logic & authorization** — cart splitting, order state machine, dispatch, money math,
  Stripe Connect, payouts, notification fan-out.
- Connects via JDBC using the **service/secret** credentials, so it operates below RLS.

### Spring does NOT
- Mint tokens. It only **verifies** them.
- Own the schema. It validates against Supabase migrations.

## 3. Auth bridge (current, non-deprecated)

1. Client authenticates with Supabase Auth (`@supabase/supabase-js` web/admin, `supabase_flutter`
   mobile) → receives a JWT.
2. Client calls Spring Boot with `Authorization: Bearer <jwt>`.
3. Spring Boot (OAuth2 Resource Server) fetches the project JWKS once
   (`https://<ref>.supabase.co/auth/v1/.well-known/jwks.json`), caches keys, verifies signature +
   `iss`/`aud`/`exp`.
4. A converter reads `sub` (→ user id) and `app_metadata.role` (→ `ROLE_<role>`) into the
   `Authentication`. Method security (`@PreAuthorize`) authorizes; service layer row-scopes to the
   principal's `shop_id` / `courier_id` / `user_id`.

### Roles & identity
`customer | shop | courier | admin`. The **source of truth** is a `profiles` row linked to
`auth.users`. The role is **mirrored into the JWT** `app_metadata.role` by a Supabase trigger on
profile create/update so Spring authorizes straight from the token without a DB round-trip. A user
has one primary role; `shop` users link to a `shops` row, `courier` users to a `couriers` row.

## 4. Money & the order lifecycle

All money is `BigDecimal` / numeric, computed **server-side only** — clients never send totals.

**Checkout** splits a multi-shop cart into one **sub-order per shop** under a parent **order**:
```
order (parent)
 ├── sub_order  (shop A)  subtotal − commission = shop A payout
 ├── sub_order  (shop B)  subtotal − commission = shop B payout
 └── delivery fee (single, to courier)         platform keeps commission
```
Stock is validated and decremented **atomically** at placement.

**State machine** (per sub-order), transitions role-checked:
```
placed → accepted → preparing → ready → courier_assigned → picked_up → on_the_way → delivered
   └────────────────────────► cancelled / rejected (per rules)
```
- shop: `accepted, preparing, ready, rejected`
- courier: `picked_up, on_the_way, delivered` (after claiming an offer)
- customer: `cancelled` (only while `placed`/`accepted`)
- admin: any, for dispute resolution

**Dispatch:** when a sub-order is `ready`, a `delivery` offer is broadcast to **available** couriers;
first to accept wins via an atomic conditional claim. Courier posts `courier_locations` (lat/lng)
periodically → Realtime → customer's live map.

**Payouts:** on `delivered`, Stripe Connect transfers shop payout (subtotal − commission) and the
courier fee from the captured PaymentIntent; a `ledger` entry records every movement. Platform keeps
commission. Run in **Stripe test mode**. (Holding third-party funds has regulatory implications —
keep payout windows prompt; flagged for the operator's legal review.)

## 5. Stripe Connect (Express) flow

1. Shops & couriers onboard as **Express connected accounts** (onboarding link from Spring).
2. Checkout creates a **PaymentIntent** for the parent order total (capture at checkout).
3. On each sub-order `delivered`, Spring creates **Transfers** to the shop's connected account
   (subtotal − commission) and, when the whole order is delivered, the courier fee to the courier's
   account. Application-fee/commission stays with the platform.

## 6. ID convention

String primary keys with readable prefixes via a shared `IdGenerator` (`@PrePersist`):
`usr_`, `shop_`, `prd_`, `var_`, `cat_`, `ord_`, `sub_` (sub-order), `itm_`, `cou_`, `del_`,
`loc_`, `pay_`, `led_`, `ntf_`, `rev_`, `adr_`, `cart_`, `promo_`. `profiles.id` aligns to the
`auth.users` UUID (Supabase-owned); everything else uses prefixed string keys.

## 7. Realtime channels (client-direct, RLS-guarded)

| Channel / table | Subscriber | Purpose |
|-----------------|-----------|---------|
| `sub_orders` (by customer/shop) | customer, shop | live status board |
| `deliveries` | courier (available), assigned courier | dispatch offers + active job |
| `courier_locations` (by order) | customer | live courier position on map |
| `notifications` (by user) | all | toasts / inbox |

Spring writes the rows; Supabase broadcasts. RLS ensures a client only receives its own rows.

## 8. Repos & run order

Monorepo with four submodules (`web/`, `mobile/`, `admin/`, `backend/`). See the root
[`README.md`](../README.md) for env setup and the phased run order. The OpenAPI contract is
authoritative: regenerate `docs/openapi.json` and the typed clients whenever the backend changes.
