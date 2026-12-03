# farm-connect

A demo web marketplace connecting rural producers in the Dordogne, France
directly with local buyers and visitors — real-time stock, Stripe checkout,
a Google Maps producer map, and a "must-try local specialties" discovery
page for travelers.

Built with Next.js 16 (App Router), Tailwind CSS v4, and Supabase
(Postgres + Auth + Realtime). Payments use Stripe in test mode; the
producer map uses the Google Maps JavaScript API.

## 1. Prerequisites

- Node.js **20.9+** (24 LTS recommended)

  **This machine's global Node is v16.14.1, which is too old for Next.js 16
  or the Supabase client.** Rather than touch your system install, this
  project was built and tested against a portable Node 24 already
  downloaded to `C:\Users\HP\.tools\node24` (no admin rights needed). To use
  it in a new terminal, either run:

  ```powershell
  $env:PATH = "C:\Users\HP\.tools\node24;" + $env:PATH
  ```

  before any `npm`/`npx` command in that session, or install Node 20.9+/24
  properly (e.g. via [nodejs.org](https://nodejs.org) with admin rights, or
  [nvm-windows](https://github.com/coreybutler/nvm-windows)) and use that
  instead.
- A free [Supabase](https://supabase.com) account (required)
- A free [Stripe](https://stripe.com) account, test mode (optional — checkout
  won't work without it, but browsing/cart/dashboard will)
- A [Google Cloud](https://console.cloud.google.com) project with billing
  enabled, for a Maps JavaScript API key (optional — `/map` falls back to a
  plain list view without it)

## 2. Install dependencies

```bash
npm install
```

## 3. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com/dashboard).
2. In **Project Settings → API**, copy the **Project URL**, **anon public**
   key, and **service_role** key.
3. In **Authentication → Providers → Email**, turn **Confirm email OFF**
   for this demo — otherwise new accounts need to click an email link
   before their first session (and before their profile can be created)
   works.
4. Open the **SQL Editor**, paste the contents of
   [`supabase/schema.sql`](supabase/schema.sql), and run it. This creates
   all tables, Row Level Security policies, the inventory functions, the
   auto-profile-creation trigger, the `product-photos` Storage bucket, and
   enables Realtime on `products` and `order_items`.
5. Copy `.env.local.example` to `.env.local` and fill in the three
   Supabase values.
6. Seed demo data (8 producers, ~24 products, a demo buyer account):

   ```bash
   npm run seed
   ```

   Demo logins (password `farmconnect-demo` for all): any producer email
   in [`scripts/seed.ts`](scripts/seed.ts) (e.g. `noyerdore@example.com`)
   for the farmer dashboard, or `buyer@example.com` for the buyer
   experience.

7. **If you set up your project before this step existed**, open the SQL
   Editor again and run
   [`supabase/migrations/002_phase2.sql`](supabase/migrations/002_phase2.sql)
   once. It adds: automatic profile creation on signup (a Postgres trigger
   — fixes accounts sometimes ending up with no profile row), a `town`
   column on producers, the inventory audit-log table (`stock_movements`)
   and its `adjust_stock`/`increment_stock` functions, and the
   `product-photos` Storage bucket for farmer photo uploads. A brand-new
   project only needs `schema.sql` (this is already folded in).

## 4. Set up Google Maps (optional)

1. In the [Google Cloud Console](https://console.cloud.google.com/google/maps-apis/credentials),
   create a project (or use an existing one) and enable **billing** —
   required even to stay within the free tier.
2. Enable the **Maps JavaScript API**.
3. Create an API key and restrict it to that API for safety.
4. Add it to `.env.local` as `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`.

Without this key, `/map` shows a plain list of producers instead of an
interactive map.

## 5. Set up Stripe (optional)

1. Get your **test mode** keys from the
   [Stripe Dashboard](https://dashboard.stripe.com/test/apikeys) and add
   `STRIPE_SECRET_KEY` and `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` to
   `.env.local`.
2. For webhooks to work locally, install the
   [Stripe CLI](https://docs.stripe.com/stripe-cli) and run:

   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```

   Copy the `whsec_...` value it prints into `STRIPE_WEBHOOK_SECRET` in
   `.env.local`, then restart `npm run dev`.

   **Without this running, checkout will redirect to Stripe and "succeed"
   but the order will stay stuck on "Confirming your order..."** — the
   webhook is what marks the order paid and decrements stock. This is a
   common local-dev trap, not a bug.
3. Test payments with card number `4242 4242 4242 4242`, any future
   expiry, any CVC.

## 6. Set up Resend for order emails (optional)

1. Create a free account at [resend.com](https://resend.com) and get an API
   key from **API Keys**.
2. Add `RESEND_API_KEY` to `.env.local`.
3. Set `RESEND_FROM_EMAIL` to a sender address on a domain you've verified
   in Resend (Resend's sandbox mode otherwise only lets you send to your
   own account email — fine for testing, not for real buyers/farmers).

Without these, order-confirmation, new-order, and cancellation emails are
skipped with a console log instead of failing — checkout and cancellation
still work.

## 7. Run it

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

## Notes on this being a demo/prototype

- **Images** are freely-licensed stock photos pulled from Wikimedia
  Commons into `public/images/` (see `ATTRIBUTION.json` in that folder)
  — swap them for real product/farm photos before any real launch.
- **Farmer onboarding** places a pin using a type-to-search list of ~55
  real Dordogne communes (with a free-text fallback) rather than a
  geocoding API, to avoid requiring a second Google API key just for
  signup.
- **Stock isn't reserved at checkout start**, only decremented once
  Stripe confirms payment — a last-unit race between two buyers checking
  out at the same instant is possible. Acceptable for a demo; would need
  a reservation/hold system for production.
- **Order cancellation is whole-order only.** If a cart contained products
  from multiple producers, cancelling refunds and restocks everything —
  there's no per-producer partial refund yet.
- **Not built yet, flagged as future work**: an admin/moderation panel,
  product reviews, multi-language support, analytics, and an automated
  test suite / CI pipeline.
- **Node version**: this project's dependencies (notably the latest
  `@supabase/supabase-js`) expect Node 22+; Next.js 16 itself requires
  20.9+. If `npm install` warns about engines, upgrade Node rather than
  ignoring it.
