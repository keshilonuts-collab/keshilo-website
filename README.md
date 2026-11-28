# Keshilo Nuts — Online Store + Admin Panel

Next.js 15 · TypeScript · Tailwind · Supabase (database, login, image storage) · Razorpay (later) · Vercel.

**Ordering today: WhatsApp.** The customer fills the cart and address, the order is saved, and WhatsApp opens
with the full order typed out. You confirm on WhatsApp and collect payment.
**Later:** Admin → Settings → switch to *Online payment (Razorpay)* once the Razorpay keys are added.
Cash on delivery is never offered.

---

## 1. Run on your computer

```bash
npm install
npm run dev
```
Open http://localhost:3000

- With no keys, the shop shows the 6 packs with **“Price coming soon”** (real prices are never invented).
- To preview the full cart → checkout → WhatsApp flow with **sample** prices, create `.env.local` with
  `DEMO_PRICES=1` and restart. A yellow “Demo mode” strip is shown. Remove it before going live.

## 2. Supabase (needed for the admin panel)

1. Create a free project at https://supabase.com (region: Mumbai).
2. **SQL Editor → Create a new snippet** (not a logs query) → paste `supabase/schema.sql` → **Run**. Then the same with `supabase/seed.sql`. (If you ran an older schema.sql, also run `supabase/grants.sql`.)
3. **Project Settings → API** → copy URL, `anon` key and `service_role` key into `.env.local`
   (copy `.env.example` to `.env.local`). Never share the service_role key.
4. **Authentication → URL Configuration**: Site URL = `https://keshilonuts.in`; add `/account` and
   `/account/reset` on that domain (and `http://localhost:3000/...`) to Redirect URLs.
5. Sign up on the website with the owner’s email, then make it admin (SQL Editor):
   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'keshilonuts@gmail.com');
   ```
6. Open **/admin**.

## Upgrade 002 — combos, gift bag, blog, bulk orders (run once)

If your Supabase database was set up before this upgrade, open **SQL Editor → Create a new snippet**, paste
`supabase/migrations/002_store_upgrade.sql` and **Run**. It only adds things (nothing is deleted) and is safe to re-run.
New admin sections: **Bulk enquiries**, **Blog**; Settings → **Gift bag at checkout**; Products → **Homepage rows**,
**Shop by need**, **New badge**, and two new categories **Combos** and **Gifting**.

## 3. Admin panel (/admin)

| Section | What you can do |
| --- | --- |
| Overview | Today’s orders, 30-day sales, orders to handle, low stock, missing prices / FSSAI warnings |
| Orders | Search & filter, open an order, change status, add courier + tracking, internal notes, message customer on WhatsApp |
| Products | Create / edit / hide products, description, ingredients, nutrition, allergens, featured & bestseller, upload photos |
| Inventory | Price, MRP, stock and on/off for every pack size on one screen; add/remove stock with a reason; stock history |
| Customers | Registered and guest customers, order count and spend |
| Coupons | % or flat ₹ codes with minimum order, max discount, usage limit, end date |
| Banners | Homepage banners (desktop + mobile image). With none, the default Keshilo hero shows |
| Instagram | Add reels/posts by hand, feature / hide, link products for “Shop the Look”; import from Instagram when connected |
| Reviews | Approve / hide customer reviews (nothing shows until approved); add real reviews received elsewhere |
| Settings | **WhatsApp ↔ Razorpay switch**, WhatsApp number, delivery fee & free-delivery limit, legal name, FSSAI, GSTIN, address, announcement bar, newsletter |
| Activity log | Every admin change, who did it and when |

**Stock rule:** WhatsApp orders don’t reduce stock until you mark them **Confirmed** (or Paid/Packed/Shipped/Delivered).
Marking **Cancelled/Refunded** puts the stock back. Each happens only once. Razorpay orders deduct stock automatically after payment.

## 4. Before launch — owner must fill in (in the admin panel)

- Real **prices, MRP and stock** for all 18 pack sizes (Inventory).
- **FSSAI licence, legal name, address, GSTIN** (Settings). Empty fields stay hidden.
- Ingredients / nutrition / allergens exactly as printed on the pack (Products).
- Real product photos (current photos are samples; pouch images are marked “Packaging mockup”).
- Read and approve the policy pages (`app/policies/[slug]/page.tsx` — marked DRAFT).
- About page text (`app/about/page.tsx`).

## 5. Razorpay (later)

1. Sign up at https://razorpay.com, complete KYC. The live site + policy pages are needed for activation.
2. Test mode keys → Vercel env `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`.
3. Webhook `https://keshilonuts.in/api/razorpay/webhook`, events `payment.captured`, `payment.failed`, `order.paid`,
   secret → `RAZORPAY_WEBHOOK_SECRET`.
4. Admin → Settings → choose **Online payment (Razorpay)**. Test, then repeat with live keys.

## 6. Instagram (optional)

Needs an Instagram **Business/Creator** account and a Meta app with the Instagram Graph API. Put the long-lived
token in `INSTAGRAM_ACCESS_TOKEN` (server only), then Admin → Instagram → **Refresh from Instagram**.
Without it, add posts by hand. Likes/views are never shown.

## 7. Deploy on Vercel + domain

1. Push this folder to a GitHub repo → https://vercel.com → Add New → Project → import.
2. Add the env variables from `.env.local` (not `DEMO_PRICES`) and set `NEXT_PUBLIC_SITE_URL=https://keshilonuts.in`.
3. Vercel → Settings → Domains → add `keshilonuts.in` and copy the DNS records into the domain registrar.

## Security notes

See `docs/THREAT-MODEL.md`. Short version: prices/stock/discounts are always recalculated on the server;
admin actions re-check the admin role on the server; Row Level Security is on for every table; uploads are
type-, signature- and size-checked; public endpoints are rate limited; secrets stay in server env variables.
No system is 100% secure — keep Supabase and Vercel accounts protected with strong passwords and 2FA.
