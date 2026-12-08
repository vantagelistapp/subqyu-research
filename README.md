# SUBQYU Research — storefront

Full e-commerce site for **subqyu.com**: research peptide catalog with batch COAs, cart and checkout,
customer accounts, order emails, and an admin for products, inventory, lots/COAs, orders and discounts.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · PostgreSQL + Prisma · Resend · Railway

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
| Ops | Unpaid manual orders auto-cancel after 48h and return stock; database setup and admin creation run on startup |

## Put it online with Railway

Everything sets itself up on first start: the database tables, the starter categories and products, and your admin login. You only click through Railway.

1. **Sign in.** Go to [railway.com](https://railway.com) and sign in with GitHub.
2. **Add the site.** Click **New Project → Deploy from GitHub repo** and pick **subqyu-research**. (If asked, allow Railway to see the repo.)
3. **Add a database.** Inside the project click **+ Create → Database → PostgreSQL**.
4. **Add file storage.** Right-click the **subqyu-research** box → **Attach volume** and set the mount path to `/data`. This keeps uploaded product photos and COA PDFs safe between updates.
5. **Fill in settings.** Click the **subqyu-research** box → **Variables → Raw Editor**, paste this, fill in your email and a password, then click **Update Variables**:
   ```
   DATABASE_URL=${{Postgres.DATABASE_URL}}
   UPLOAD_DIR=/data/uploads
   ADMIN_EMAIL=you@example.com
   ADMIN_PASSWORD=choose-a-strong-password
   ZELLE_RECIPIENT=your-zelle-email-or-phone
   ZELLE_NAME=Your Business LLC
   ```
   Add the payment, email and shipping settings from [`.env.example`](.env.example) whenever you have them. Each payment method appears at checkout as soon as its settings are filled in.
6. **Get a web address.** **Settings → Networking → Generate Domain** gives you a `something.up.railway.app` link to test with.
7. **Open the site.** Wait for the deploy to show **Active**, open the link, and sign in at `/account/login` with the admin email and password from step 5. The store admin is at `/admin`.
8. **Use subqyu.com.** **Settings → Networking → Custom Domain**, enter `subqyu.com`, and add the DNS record Railway shows at your domain registrar. Then add the variable `NEXT_PUBLIC_SITE_URL=https://subqyu.com`.

Every time a change is merged on GitHub, Railway updates the live site automatically.

> Unpaid Zelle/ACH/crypto orders are cancelled after 48 hours automatically (checked whenever someone checks out or opens the admin), so no scheduled job is needed.

### Email (Resend)
Create an account at [resend.com](https://resend.com), add the domain `subqyu.com` and copy the DNS records it shows to your registrar, then add `RESEND_API_KEY`, `EMAIL_FROM` and `SUPPORT_EMAIL` in Railway Variables. Until then, emails are only written to the Railway logs.

## Run locally (developers)

```bash
cp .env.example .env          # set DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD, ZELLE_RECIPIENT
npm install
npm run build && npm start    # migrates, seeds, then serves on :3000
# or: npx prisma migrate deploy && npm run db:seed && npm run dev
```

## Payments setup

Mainstream processors (Stripe, Square, PayPal, Shopify Payments) generally prohibit research peptides, so this store is built around high-risk-friendly options.

- **Card (NMI):** apply with a high-risk merchant provider that issues an NMI gateway (e.g. PaymentCloud, Durango Merchant Services, Easy Pay Direct, Soar Payments). In the NMI merchant portal, create a **private API security key** → `NMI_SECURITY_KEY` and a **public tokenization key** (Collect.js) → `NEXT_PUBLIC_NMI_TOKENIZATION_KEY`. NMI has a sandbox account for testing.
- **Crypto (NOWPayments):** create an account, set your payout wallet, generate an API key → `NOWPAYMENTS_API_KEY`, and set an IPN secret → `NOWPAYMENTS_IPN_SECRET`. The callback URL is set automatically to `<your site>/api/webhooks/nowpayments`.
- **Zelle / ACH:** fill the `ZELLE_*` / `ACH_*` vars. Orders wait in *Awaiting payment*; confirm receipt in Admin → order → **Mark as paid** (emails the customer).

The payment layer lives in `src/lib/payments/`. Adding another gateway (e.g. Authorize.net) means adding a file there and a branch in `src/app/api/checkout/route.ts`.

## Before launch checklist

- [ ] Replace the **sample catalog** (names, descriptions, prices, stock) in Admin → Products
- [ ] Add a real **lot + COA PDF** for every product (Admin → Products → Lots). None are seeded on purpose
- [ ] Fill `LEGAL_ENTITY_NAME`, `LEGAL_STATE`; **have a lawyer review** `src/lib/legal.ts` (Terms, Privacy, RUO policy)
- [ ] Configure at least one payment method and place a real test order end to end
- [ ] Verify the Resend domain and send yourself each email
- [ ] Use a strong `ADMIN_PASSWORD`

## Project layout

```
prisma/schema.prisma        data model     prisma/seed.ts   sample data + admin
src/app/(store)/            storefront pages
src/app/admin/              admin pages + server actions (actions.ts)
src/app/api/                checkout, NOWPayments webhook, health, order sweep
src/app/uploads/            serves uploaded photos/COAs from UPLOAD_DIR
src/lib/                    db, auth, orders, pricing, email, payments, uploads, legal copy, config
src/components/             UI (Logo, Vial, cart, header/footer, forms)
```
