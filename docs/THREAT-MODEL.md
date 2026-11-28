# Keshilo Nuts — Threat model (v1)

Scope: storefront, customer accounts, admin panel, checkout (WhatsApp now, Razorpay later), Supabase database & storage.
This lists the main risks and what the code does about them. It is not a guarantee of security.

## Assets
Customer personal data (name, phone, address, email) · order records · prices & stock · admin access · Supabase service-role key · Razorpay secrets.

## Trust boundaries
Browser (untrusted) → Next.js server (trusted, holds secrets) → Supabase (Postgres with RLS, Storage) / Razorpay / Instagram API.

| # | Threat | Mitigation in this codebase | Residual risk / owner action |
|---|---|---|---|
| 1 | Customer edits price, discount or stock in the browser | `/api/checkout` ignores client prices; `buildLines()` reloads price & stock by SKU; coupon discount computed in SQL (`claim_coupon`); shipping computed on server | — |
| 2 | Duplicate order from double-tap / retry | Idempotency key per attempt (unique column); existing order returned | — |
| 3 | Coupon used beyond its limit (race) | `claim_coupon` locks the row (`for update`) and increments atomically; released if order creation fails | — |
| 4 | Stock deducted twice / never restored | `stock_deducted` flag + `deduct_order_stock` / `restore_order_stock` run once; every change logged in `inventory_transactions` | Admin must mark WhatsApp orders Confirmed |
| 5 | Fake Razorpay success (browser redirect) | Signature verified with HMAC + timing-safe compare; webhook verifies raw body; `mark_order_paid` is idempotent; webhook events de-duplicated | Set webhook secret; test before live |
| 6 | Non-admin reaches admin pages/actions | `app/admin/layout.tsx` checks role; **every** server action calls `requireAdmin()` (server-side role check from `profiles`) | Keep admin list small; enable 2FA on email |
| 7 | Customer makes themself admin (privilege escalation) | RLS policy blocks changing own `role`; no UI to change roles; role set only via SQL | — |
| 8 | IDOR: customer reads another customer’s order/address | Account pages use the user’s own session (RLS: `user_id = auth.uid()`); addresses RLS `for all` own rows | — |
| 9 | Order-number guessing on Track page | Needs order no. **and** matching phone; same error for both cases; rate limited (10 / 10 min / IP) | Phone numbers are not secret; only status + items shown, no address |
| 10 | Spam / brute force on public endpoints | DB-backed rate limits on checkout, coupon, track, review, newsletter | Add Vercel firewall / bot protection if abused |
| 11 | Malicious file upload (HTML/SVG/script, huge files) | Admin-only; MIME allow-list + magic-byte check + 5 MB cap; random file names; bucket allows only image types | — |
| 12 | XSS via product text, reviews, captions | React escapes output; no `dangerouslySetInnerHTML` except JSON-LD with `<` escaped; reviews shown only after approval | — |
| 13 | Open redirect / unsafe links | Login `next` param must be a same-site path; banner links must start with `/`; tracking links must be `https://`; Instagram permalinks must be instagram.com | — |
| 14 | Secret leakage | Service-role key, Razorpay secret, Instagram token only in server env (`server-only` modules); `.env*` git-ignored | Never paste keys in chats or screenshots |
| 15 | Direct database access with the public anon key | RLS on every table; back-office tables admin-only; sensitive SQL functions revoked from `anon`/`authenticated` | Re-run schema after changes |
| 16 | Clickjacking / sniffing / injected scripts | Content-Security-Policy (own scripts + Razorpay only; data only to Supabase/Razorpay), `X-Frame-Options: DENY`, `nosniff`, HSTS, Referrer-Policy, Permissions-Policy | CSP still allows inline scripts (Next.js needs them) |
| 17 | Fake reviews / false claims | Reviews require approval; admin-added reviews need a “real customer” confirmation and are marked; no invented prices, ratings, licences or health claims in code | Owner responsibility |
| 18 | Vulnerable dependencies | Updated: Next 15.5.29, zod 4.6.7, supabase-js 2.119, postcss 8.5.34 | Next.js still bundles an older PostCSS that only processes our own CSS at build time; fixed only in Next 16. Run `npm audit` before each deploy |
| 19 | Oversized / malformed requests | JSON bodies capped (16 KB checkout/coupon, 4 KB verify, 1 MB webhook) before parsing; zod limits on every field | — |

## Tests run (local)
- SQL: schema runs twice cleanly; coupon limit; stock deduct once / restore once; rate limit; constraint rejects invalid category and MRP < price; anon cannot read orders/coupons/logs or call `set_order_status`.
- API: invalid body → 400; unpriced/unknown SKU → 409; bad phone → field error; bad Razorpay signature (verify + webhook) → 400; checkout rate limit → 429.
- UI: cart → checkout → WhatsApp success flow; no horizontal overflow at 360/390/430/768/1024/1440 px.

## Not yet tested (needs a live Supabase project)
Admin panel screens against a real database, login/sign-up emails, image upload to Storage, RLS with real JWTs, Razorpay test payments.
