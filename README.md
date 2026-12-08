# SUBQYU Research — storefront

Full e-commerce site for **subqyu.com**: research peptide catalog with batch COAs, cart and checkout,
customer accounts, order emails, and an admin for products, inventory, lots/COAs, orders and discounts.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · PostgreSQL + Prisma · Resend · Vercel

## What's included

| Area | Details |
|---|---|
| Storefront | Home (brand hero, categories, featured, quality section), shop with search/sort/category filters, product pages with specs, variants, stock and COA lots, cart drawer |
| Checkout | Server re-prices every order, reserves stock atomically, discount codes, standard/express shipping, required RUO + 18+ acknowledgments |
| Payments | **Card** via NMI Collect.js (tokenized, no card data on our server) · **Crypto** via NOWPayments invoices + signed IPN webhook · **Zelle / ACH** with instructions and admin "mark paid". Each method turns on only when its env vars are set |
| Accounts | Register / sign in / password reset, order history, saved address. Guest orders are linked when the customer registers |
| Emails | Order received/confirmed (with payment instructions), payment received, shipped with tracking, cancelled, welcome, password reset, admin new-order alert |
| Admin `/admin` | Dashboard (revenue, awaiting payment, ready to ship, low stock), orders (mark paid, ship + tracking, status, cancel + restock, refund, notes, timeline), products (CRUD, photo upload, variants/prices/stock, lots with COA PDF upload), categories, discount codes, customers (+ make admin), contact messages, newsletter CSV export |
| Compliance | 18+ age gate, RUO banner/footer/product notice, checkout acknowledgments stored on the order, Research Use Policy, Terms, Privacy, Shipping, Refunds, COA lookup by lot, no dosing/medical claims in copy |
| Ops | Daily cron cancels unpaid manual orders after 48h and returns stock |

## Run locally

```bash
cp .env.example .env          # fill DATABASE_URL, DIRECT_URL, AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npx prisma migrate deploy
npm run db:seed               # categories, SAMPLE products, admin user
npm run dev
```
Set at least `ZELLE_RECIPIENT` so one payment method is available. Emails print to the console until `RESEND_API_KEY` is set.

## Deploy (Vercel + Neon)

1. Create a Postgres database on [Neon](https://neon.tech) (or Supabase). Copy the pooled URL to `DATABASE_URL` and the direct URL to `DIRECT_URL`.
2. Import this repo in Vercel. Add every variable from `.env.example`. Add **Vercel Blob** storage to the project (creates `BLOB_READ_WRITE_TOKEN`).
3. Set the build command to `npx prisma migrate deploy && npm run build`.
4. After the first deploy, run `npm run db:seed` once locally against the production `DATABASE_URL` to create categories and your admin user.
5. Point **subqyu.com** at Vercel (Project → Domains). Set `NEXT_PUBLIC_SITE_URL=https://subqyu.com`.
6. Resend: verify the subqyu.com domain (DNS records) so order emails deliver.

> Vercel Hobby allows only daily crons, so unpaid orders are swept once a day. On Pro, change `vercel.json` to `0 * * * *` for hourly.
>
> Note: some hosts and providers have acceptable-use rules for this product category. Check Vercel/Neon/Resend terms for your use, or self-host on a VPS with `npm run build && npm start` if needed.

## Payments setup

Mainstream processors (Stripe, Square, PayPal, Shopify Payments) generally prohibit research peptides, so this store is built around high-risk-friendly options.

- **Card (NMI):** apply with a high-risk merchant provider that issues an NMI gateway (e.g. PaymentCloud, Durango Merchant Services, Easy Pay Direct, Soar Payments). In the NMI merchant portal, create a **private API security key** → `NMI_SECURITY_KEY` and a **public tokenization key** (Collect.js) → `NEXT_PUBLIC_NMI_TOKENIZATION_KEY`. NMI has a sandbox account for testing.
- **Crypto (NOWPayments):** create an account, set your payout wallet, generate an API key → `NOWPAYMENTS_API_KEY`, and set an IPN secret → `NOWPAYMENTS_IPN_SECRET`. The callback URL is set automatically to `https://subqyu.com/api/webhooks/nowpayments`.
- **Zelle / ACH:** fill the `ZELLE_*` / `ACH_*` vars. Orders wait in *Awaiting payment*; confirm receipt in Admin → order → **Mark as paid** (emails the customer).

The payment layer lives in `src/lib/payments/`. Adding another gateway (e.g. Authorize.net) means adding a file there and a branch in `src/app/api/checkout/route.ts`.

## Before launch checklist

- [ ] Replace the **sample catalog** (names, descriptions, prices, stock) in Admin → Products
- [ ] Add a real **lot + COA PDF** for every product (Admin → Products → Lots). None are seeded on purpose
- [ ] Fill `LEGAL_ENTITY_NAME`, `LEGAL_STATE`; **have a lawyer review** `src/lib/legal.ts` (Terms, Privacy, RUO policy)
- [ ] Configure at least one payment method and place a real test order end to end
- [ ] Verify the Resend domain and send yourself each email
- [ ] Change the seeded admin password

## Project layout

```
prisma/schema.prisma        data model     prisma/seed.ts   sample data + admin
src/app/(store)/            storefront pages
src/app/admin/              admin pages + server actions (actions.ts)
src/app/api/                checkout, NOWPayments webhook, cron
src/lib/                    db, auth, orders, pricing, email, payments, uploads, legal copy, config
src/components/             UI (Logo, Vial, cart, header/footer, forms)
```
