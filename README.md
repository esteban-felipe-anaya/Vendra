<div align="center">
  <img src="docs/branding/logo-vendra-mark.svg" width="96" alt="Vendra"/>
  <h1>Vendra</h1>
  <p><strong>A production-grade multi-vendor marketplace with delivery.</strong><br/>
  Customer · Shop/merchant · Courier · Admin — one real, end-to-end integrated system.</p>
</div>

---

Vendra is **not a mockup, not an MVP, not mock data**. Every flow runs against the real Spring Boot
API and a real Supabase Postgres database. See [`docs/architecture.md`](docs/architecture.md) for
the authoritative design.

## Submodule map

| Dir | Repo | Stack | Contents |
|-----|------|-------|----------|
| [`backend/`](backend) | submodule | Spring Boot 3 (Java 21) + Supabase | REST API, `ddl-auto=validate`, Stripe Connect; `supabase/` migrations + seed (schema source of truth) |
| [`web/`](web) | submodule | Next.js (App Router, TS) + MUI v6 | Customer storefront **+** merchant portal |
| [`admin/`](admin) | submodule | Next.js + MUI v6 + MUI X | Platform operator panel |
| [`mobile/`](mobile) | submodule | Flutter + Material 3 | Customer **+** courier app |
| [`docs/`](docs) | (main repo) | — | architecture, OpenAPI contract, branding, runbooks |

Clone everything:

```bash
git clone --recurse-submodules <main-repo-remote> vendra
cd vendra
```
Already cloned without `--recurse-submodules`?  →  `git submodule update --init --recursive`

## Architecture in one paragraph

Clients sign in with **Supabase Auth** and receive a JWT (asymmetric ES256/RS256). They call the
**Spring Boot API** with `Authorization: Bearer <jwt>`; Spring verifies the token against Supabase's
**JWKS** and authorizes by the `app_metadata.role` claim (`customer|shop|courier|admin`). Spring
owns all business logic and money math, talking to **Supabase Postgres over JDBC with the service
key** (bypassing RLS). The schema lives only in **Supabase migrations** (no Flyway); Hibernate runs
`validate`. **Supabase Realtime** broadcasts live order status and courier location to clients;
**Storage** holds product/shop/avatar images; **Stripe Connect (Express, test mode)** splits funds
to shops and couriers on delivery.

## Prerequisites

- Node ≥ 20, npm ≥ 10
- Java 21, Maven ≥ 3.9
- Flutter ≥ 3.27 (Dart ≥ 3.6)
- [Supabase CLI](https://supabase.com/docs/guides/cli) (`npm i -g supabase` or scoop/brew)
- A Supabase project (free tier is fine) + a Stripe account in **test mode**

## Environment setup

Each submodule ships a `.env.example`. Copy and fill:

```bash
cp backend/.env.example backend/.env
cp web/.env.example     web/.env.local
cp admin/.env.example   admin/.env.local
cp mobile/.env.example  mobile/.env            # consumed via --dart-define-from-file
```

Shared values you'll need from the Supabase dashboard (Project Settings → API / Database):
`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, the JWKS URL, and the Postgres
JDBC connection string. From Stripe (test): `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`,
publishable key for clients.

## Run order

```bash
# 1. Supabase — apply schema + seed (schema is the source of truth)
cd backend/supabase
supabase link --project-ref <ref>
supabase db push                 # applies migrations/*.sql
supabase db execute -f seed.sql  # idempotent seed: shops, ~40 products, couriers, 1 in-flight order

# 2. Backend — Spring Boot (validates schema, serves the API, publishes OpenAPI at /docs)
cd ../server
./mvnw spring-boot:run            # http://localhost:8080  ·  Swagger: http://localhost:8080/docs

# 3. Regenerate the typed clients from the contract (when backend changes)
#    backend writes docs/openapi.json → web/admin run openapi-typescript, mobile runs retrofit gen

# 4. Web storefront + merchant portal
cd ../../web && npm install && npm run dev      # http://localhost:3000

# 5. Admin panel
cd ../admin && npm install && npm run dev        # http://localhost:3001

# 6. Mobile (customer + courier)
cd ../mobile && flutter pub get && flutter run --dart-define-from-file=env.json
```

Test logins (seeded, documented in `backend/supabase/seed.sql`): an admin, plus one of each
`customer` / `shop` / `courier`.

## The end-to-end flow (must work, no mocks)

Customer signs up → browses real shops → adds items from **two shops** → checks out (Stripe test) →
order **splits into per-shop sub-orders** → each shop moves its order to *ready* → a courier accepts
the dispatch and appears on the customer's **live map** through *delivered* → **payouts split** to
shops (minus commission) and courier → everyone sees it in history → customer reviews → **admin**
sees the whole transaction. Every step persists in Supabase and is served by Spring Boot.

## Contributing / git

This is a learning/portfolio-grade build. Commits use **Conventional Commits** and describe the
change only. **Before pushing**, set your git identity (this repo intentionally ships without an
author name):

```bash
git config user.name  "Your Name"
git config user.email "you@example.com"
```

The agent that scaffolded this repo did **not** create remotes, commits, or pushes — that's yours.
Once your name is set, run `bash scripts/git-bootstrap.sh` to create a clean initial commit in each
component (it refuses to run with an unset/again identity, so no tool name can leak into history),
then wire the submodules to your remotes per [`docs/runbooks/submodules.md`](docs/runbooks/submodules.md).

## License

MIT (placeholder — adjust before publishing).
