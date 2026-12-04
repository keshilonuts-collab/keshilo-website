-- =====================================================================
-- Keshilo Nuts — database schema (v2)
-- Run once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run.
-- Then run supabase/seed.sql to load the 6 starter products (no prices).
-- Safe to re-run: every statement is "if not exists" / "or replace".
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Profiles (one per signed-up user)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Is the signed-in user an admin? Used by RLS policies.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- ---------------------------------------------------------------------
-- Store settings (exactly one row, id = 1). Edited from Admin -> Settings.
-- ---------------------------------------------------------------------
create table if not exists public.store_settings (
  id int primary key default 1 check (id = 1),
  order_mode text not null default 'whatsapp' check (order_mode in ('whatsapp', 'razorpay')),
  whatsapp text not null default '919555661865',
  phone text not null default '+91 95556 61865',
  email text not null default 'keshilonuts@gmail.com',
  instagram text not null default 'keshilonuts',
  shipping_fee_paise int not null default 4900 check (shipping_fee_paise >= 0),
  free_shipping_above_paise int not null default 59900 check (free_shipping_above_paise >= 0),
  legal_name text not null default '',
  address text not null default '',
  fssai text not null default '',
  gstin text not null default '',
  announcement text not null default '',
  newsletter_enabled boolean not null default false,
  updated_at timestamptz not null default now()
);
insert into public.store_settings (id) values (1) on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- Catalogue. Categories are fixed: the 6 Keshilo packs.
-- ---------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(name) between 2 and 120),
  category text not null check (category in ('almonds','cashews','raisins','walnuts','dates','pistachios')),
  short text not null default '',
  description text not null default '',
  image text not null default '',
  images text[] not null default '{}',
  accent text not null default '#173A26',
  ingredients text not null default '',
  nutrition text not null default '',
  allergens text not null default '',
  storage_info text not null default '',
  featured boolean not null default false,
  bestseller boolean not null default false,
  active boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists products_category_idx on public.products (category, sort);

-- price_paise / mrp_paise are NULL until the owner enters a real price.
-- A variant without a price is shown as "Price coming soon" and cannot be bought.
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  sku text not null unique check (length(sku) between 3 and 40),
  label text not null,
  price_paise int check (price_paise is null or price_paise > 0),
  mrp_paise int check (mrp_paise is null or mrp_paise > 0),
  stock int not null default 0 check (stock >= 0),
  active boolean not null default true,
  sort int not null default 0,
  updated_at timestamptz not null default now(),
  check (mrp_paise is null or price_paise is null or mrp_paise >= price_paise)
);
create index if not exists product_variants_product_idx on public.product_variants (product_id, sort);

-- Every stock change (orders, cancellations, manual adjustments).
create table if not exists public.inventory_transactions (
  id bigint generated always as identity primary key,
  variant_id uuid references public.product_variants (id) on delete set null,
  sku text not null,
  delta int not null,
  reason text not null check (reason in ('order', 'order_cancelled', 'manual', 'restock', 'correction')),
  order_id uuid,
  note text not null default '',
  actor uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists inventory_tx_sku_idx on public.inventory_transactions (sku, created_at desc);

-- ---------------------------------------------------------------------
-- Customer addresses
-- ---------------------------------------------------------------------
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  label text not null default 'Home',
  name text not null,
  phone text not null,
  line1 text not null,
  line2 text not null default '',
  city text not null,
  state text not null,
  pincode text not null check (pincode ~ '^[1-9][0-9]{5}$'),
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists addresses_user_idx on public.addresses (user_id);

-- ---------------------------------------------------------------------
-- Coupons
-- ---------------------------------------------------------------------
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9_-]{3,24}$'),
  kind text not null check (kind in ('percent', 'flat')),
  value int not null check (value > 0),             -- percent (1-90) or paise
  min_subtotal_paise int not null default 0 check (min_subtotal_paise >= 0),
  max_discount_paise int check (max_discount_paise is null or max_discount_paise > 0),
  starts_at timestamptz,
  ends_at timestamptz,
  usage_limit int check (usage_limit is null or usage_limit > 0),
  used_count int not null default 0 check (used_count >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  check (kind <> 'percent' or value between 1 and 90)
);

-- Discount a coupon gives on a subtotal, without using it. 0 = not valid.
create or replace function public.coupon_discount(p_code text, p_subtotal int)
returns int language plpgsql stable security definer set search_path = public as $$
declare c public.coupons; d int;
begin
  select * into c from public.coupons where code = upper(trim(p_code));
  if not found or not c.active then return 0; end if;
  if c.starts_at is not null and now() < c.starts_at then return 0; end if;
  if c.ends_at is not null and now() > c.ends_at then return 0; end if;
  if c.usage_limit is not null and c.used_count >= c.usage_limit then return 0; end if;
  if p_subtotal < c.min_subtotal_paise then return 0; end if;
  if c.kind = 'percent' then d := (p_subtotal * c.value) / 100; else d := c.value; end if;
  if c.max_discount_paise is not null then d := least(d, c.max_discount_paise); end if;
  return greatest(0, least(d, p_subtotal));
end $$;

-- Uses one coupon redemption atomically and returns the discount (0 = not valid).
create or replace function public.claim_coupon(p_code text, p_subtotal int)
returns int language plpgsql security definer set search_path = public as $$
declare d int;
begin
  perform 1 from public.coupons where code = upper(trim(p_code)) for update;
  d := public.coupon_discount(p_code, p_subtotal);
  if d > 0 then
    update public.coupons set used_count = used_count + 1 where code = upper(trim(p_code));
  end if;
  return d;
end $$;

create or replace function public.release_coupon(p_code text)
returns void language sql security definer set search_path = public as $$
  update public.coupons set used_count = greatest(0, used_count - 1) where code = upper(trim(p_code));
$$;

-- ---------------------------------------------------------------------
-- Orders
-- ---------------------------------------------------------------------
create sequence if not exists public.order_seq start 1001;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('KN' || nextval('public.order_seq')),
  user_id uuid references auth.users (id) on delete set null,
  idempotency_key text unique,
  payment_method text not null default 'whatsapp' check (payment_method in ('whatsapp', 'razorpay')),
  status text not null default 'placed'
    check (status in ('placed','pending','confirmed','paid','packed','shipped','delivered','cancelled','failed','refunded')),
  customer_name text not null,
  phone text not null,
  email text not null default '',
  address jsonb not null,
  customer_note text not null default '',
  subtotal_paise int not null check (subtotal_paise >= 0),
  discount_paise int not null default 0 check (discount_paise >= 0),
  coupon_code text,
  shipping_paise int not null check (shipping_paise >= 0),
  total_paise int not null check (total_paise >= 0),
  stock_deducted boolean not null default false,
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  courier text not null default '',
  tracking_number text not null default '',
  tracking_url text not null default '',
  admin_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists orders_user_idx on public.orders (user_id, created_at desc);
create index if not exists orders_status_idx on public.orders (status, created_at desc);

-- Snapshot of what was bought (name, weight, SKU and price at the time of order).
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  sku text not null,
  product_slug text not null default '',
  name text not null,
  label text not null,
  price_paise int not null check (price_paise >= 0),
  qty int not null check (qty > 0)
);
create index if not exists order_items_order_idx on public.order_items (order_id);

-- Razorpay webhook events already handled (makes webhooks idempotent).
create table if not exists public.webhook_events (
  id text primary key,
  type text not null,
  received_at timestamptz not null default now()
);

-- Deducts stock for an order exactly once. Returns true if it deducted now.
create or replace function public.deduct_order_stock(p_order_id uuid, p_actor uuid default null)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  update public.orders set stock_deducted = true, updated_at = now()
   where id = p_order_id and not stock_deducted;
  if not found then return false; end if;

  insert into public.inventory_transactions (variant_id, sku, delta, reason, order_id, actor)
  select v.id, oi.sku, -least(oi.qty, v.stock), 'order', p_order_id, p_actor
    from public.order_items oi join public.product_variants v on v.sku = oi.sku
   where oi.order_id = p_order_id;

  update public.product_variants v
     set stock = greatest(0, v.stock - oi.qty), updated_at = now()
    from public.order_items oi
   where oi.order_id = p_order_id and v.sku = oi.sku;
  return true;
end $$;

-- Puts stock back for a cancelled/refunded order exactly once.
create or replace function public.restore_order_stock(p_order_id uuid, p_actor uuid default null)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  update public.orders set stock_deducted = false, updated_at = now()
   where id = p_order_id and stock_deducted;
  if not found then return false; end if;

  update public.product_variants v
     set stock = v.stock + oi.qty, updated_at = now()
    from public.order_items oi
   where oi.order_id = p_order_id and v.sku = oi.sku;

  insert into public.inventory_transactions (variant_id, sku, delta, reason, order_id, actor)
  select v.id, oi.sku, oi.qty, 'order_cancelled', p_order_id, p_actor
    from public.order_items oi join public.product_variants v on v.sku = oi.sku
   where oi.order_id = p_order_id;
  return true;
end $$;

-- Admin status change with stock handling:
--   confirmed / paid / packed / shipped / delivered -> stock deducted (once)
--   cancelled / refunded / failed                   -> stock restored (once)
create or replace function public.set_order_status(p_order_id uuid, p_status text, p_actor uuid default null)
returns public.orders language plpgsql security definer set search_path = public as $$
declare o public.orders;
begin
  update public.orders
     set status = p_status, updated_at = now(),
         paid_at = case when p_status = 'paid' and paid_at is null then now() else paid_at end
   where id = p_order_id
  returning * into o;
  if not found then raise exception 'order not found'; end if;

  if p_status in ('confirmed','paid','packed','shipped','delivered') then
    perform public.deduct_order_stock(p_order_id, p_actor);
  elsif p_status in ('cancelled','refunded','failed') then
    perform public.restore_order_stock(p_order_id, p_actor);
  end if;
  select * into o from public.orders where id = p_order_id;
  return o;
end $$;

-- Razorpay: marks an order paid exactly once and deducts stock in the same transaction.
-- Safe to call many times (checkout callback + webhook).
create or replace function public.mark_order_paid(p_razorpay_order_id text, p_payment_id text)
returns public.orders language plpgsql security definer set search_path = public as $$
declare o public.orders;
begin
  update public.orders
     set status = 'paid', razorpay_payment_id = p_payment_id, paid_at = now(), updated_at = now()
   where razorpay_order_id = p_razorpay_order_id and status in ('pending', 'failed')
  returning * into o;
  if found then perform public.deduct_order_stock(o.id, null); end if;
  select * into o from public.orders where razorpay_order_id = p_razorpay_order_id;
  return o;
end $$;

-- ---------------------------------------------------------------------
-- Reviews (shown only after admin approval)
-- ---------------------------------------------------------------------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  name text not null check (length(name) between 2 and 60),
  rating int not null check (rating between 1 and 5),
  body text not null check (length(body) between 5 and 1000),
  status text not null default 'pending' check (status in ('pending', 'approved', 'hidden')),
  verified_purchase boolean not null default false,
  source text not null default 'website' check (source in ('website', 'admin')),
  created_at timestamptz not null default now()
);
create index if not exists reviews_product_idx on public.reviews (product_id, status, created_at desc);
create unique index if not exists reviews_one_per_user on public.reviews (product_id, user_id) where user_id is not null;

-- ---------------------------------------------------------------------
-- Homepage banners
-- ---------------------------------------------------------------------
create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  title text not null default '',
  subtitle text not null default '',
  cta_label text not null default 'Shop Now',
  cta_href text not null default '/shop' check (cta_href ~ '^/'),
  image_desktop text not null,
  image_mobile text not null default '',
  active boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Instagram reels / posts (from the Graph API or added by hand)
-- ---------------------------------------------------------------------
create table if not exists public.instagram_posts (
  id uuid primary key default gen_random_uuid(),
  ig_id text unique,                     -- set when imported from Instagram
  kind text not null default 'reel' check (kind in ('reel', 'post', 'promo')),
  media_url text not null default '',    -- video or image
  cover_url text not null default '',
  caption text not null default '',
  permalink text not null default '',
  featured boolean not null default false,
  hidden boolean not null default false,
  sort int not null default 0,
  posted_at timestamptz,
  created_at timestamptz not null default now()
);

-- "Shop the look": which products appear with which reel.
create table if not exists public.product_social_links (
  post_id uuid not null references public.instagram_posts (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  primary key (post_id, product_id)
);

-- ---------------------------------------------------------------------
-- Newsletter (only used when enabled in settings)
-- ---------------------------------------------------------------------
create table if not exists public.newsletter_subscribers (
  email text primary key check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Admin activity log
-- ---------------------------------------------------------------------
create table if not exists public.activity_logs (
  id bigint generated always as identity primary key,
  actor uuid references auth.users (id) on delete set null,
  actor_email text not null default '',
  action text not null,
  entity text not null,
  entity_id text not null default '',
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists activity_logs_created_idx on public.activity_logs (created_at desc);

-- ---------------------------------------------------------------------
-- Rate limiting for public endpoints (orders, tracking, reviews)
-- ---------------------------------------------------------------------
create table if not exists public.rate_limits (
  key text primary key,
  window_start timestamptz not null default now(),
  hits int not null default 0
);

-- Returns true if the call is allowed.
create or replace function public.rate_limit_hit(p_key text, p_max int, p_window_seconds int)
returns boolean language plpgsql security definer set search_path = public as $$
declare r public.rate_limits;
begin
  insert into public.rate_limits (key, window_start, hits) values (p_key, now(), 1)
  on conflict (key) do update set
    hits = case when public.rate_limits.window_start < now() - make_interval(secs => p_window_seconds)
                then 1 else public.rate_limits.hits + 1 end,
    window_start = case when public.rate_limits.window_start < now() - make_interval(secs => p_window_seconds)
                then now() else public.rate_limits.window_start end
  returning * into r;
  return r.hits <= p_max;
end $$;

-- Server-only functions: no direct calls from browsers.
revoke all on function public.mark_order_paid(text, text) from public, anon, authenticated;
revoke all on function public.set_order_status(uuid, text, uuid) from public, anon, authenticated;
revoke all on function public.deduct_order_stock(uuid, uuid) from public, anon, authenticated;
revoke all on function public.restore_order_stock(uuid, uuid) from public, anon, authenticated;
revoke all on function public.claim_coupon(text, int) from public, anon, authenticated;
revoke all on function public.release_coupon(text) from public, anon, authenticated;
revoke all on function public.coupon_discount(text, int) from public, anon, authenticated;
revoke all on function public.rate_limit_hit(text, int, int) from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- Row Level Security
-- The website server uses the service-role key for writes (bypasses RLS).
-- These policies protect the data if anyone uses the public anon key directly.
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.store_settings enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.inventory_transactions enable row level security;
alter table public.addresses enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.webhook_events enable row level security;
alter table public.reviews enable row level security;
alter table public.banners enable row level security;
alter table public.instagram_posts enable row level security;
alter table public.product_social_links enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.activity_logs enable row level security;
alter table public.rate_limits enable row level security;

-- Public read: active catalogue, settings, banners, visible reels, approved reviews.
drop policy if exists "read settings" on public.store_settings;
create policy "read settings" on public.store_settings for select using (true);
drop policy if exists "read active products" on public.products;
create policy "read active products" on public.products for select using (active or public.is_admin());
drop policy if exists "read active variants" on public.product_variants;
create policy "read active variants" on public.product_variants for select using (active or public.is_admin());
drop policy if exists "read active banners" on public.banners;
create policy "read active banners" on public.banners for select using (active);
drop policy if exists "read visible posts" on public.instagram_posts;
create policy "read visible posts" on public.instagram_posts for select using (not hidden);
drop policy if exists "read social links" on public.product_social_links;
create policy "read social links" on public.product_social_links for select using (true);
drop policy if exists "read approved reviews" on public.reviews;
create policy "read approved reviews" on public.reviews for select
  using (status = 'approved' or user_id = auth.uid() or public.is_admin());

-- Customers: own profile (cannot change own role), own addresses, own orders.
drop policy if exists "own profile read" on public.profiles;
create policy "own profile read" on public.profiles for select using (auth.uid() = id or public.is_admin());
drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles for update using (auth.uid() = id)
  with check (auth.uid() = id and role = (select p.role from public.profiles p where p.id = auth.uid()));

drop policy if exists "own addresses" on public.addresses;
create policy "own addresses" on public.addresses for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own orders read" on public.orders;
create policy "own orders read" on public.orders for select using (auth.uid() = user_id or public.is_admin());
drop policy if exists "own order items read" on public.order_items;
create policy "own order items read" on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())));

-- Admin-only read for back-office tables.
drop policy if exists "admin read coupons" on public.coupons;
create policy "admin read coupons" on public.coupons for select using (public.is_admin());
drop policy if exists "admin read inventory" on public.inventory_transactions;
create policy "admin read inventory" on public.inventory_transactions for select using (public.is_admin());
drop policy if exists "admin read logs" on public.activity_logs;
create policy "admin read logs" on public.activity_logs for select using (public.is_admin());
drop policy if exists "admin read newsletter" on public.newsletter_subscribers;
create policy "admin read newsletter" on public.newsletter_subscribers for select using (public.is_admin());
-- webhook_events and rate_limits: no policies (server only).

-- ---------------------------------------------------------------------
-- Storage bucket for product / banner / reel images (public read).
-- Uploads go through the admin panel (server checks type and size).
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- Make yourself admin
-- After signing up on the website, run (with your email):
--   update public.profiles set role = 'admin'
--   where id = (select id from auth.users where email = 'keshilonuts@gmail.com');
-- ---------------------------------------------------------------------

-- ---------------------------------------------------------------------
-- API access grants (same as supabase/grants.sql)
-- ---------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;

-- Server (secret key): full access, used only by trusted server code.
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

-- Public storefront reads (RLS: only active / approved / visible rows).
grant select on public.store_settings, public.products, public.product_variants,
  public.banners, public.instagram_posts, public.product_social_links, public.reviews
  to anon, authenticated;

-- Signed-in customers (RLS: only their own rows).
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.addresses to authenticated;
grant select on public.orders, public.order_items to authenticated;

-- Admin-only tables (RLS: is_admin()).
grant select on public.coupons, public.inventory_transactions, public.activity_logs,
  public.newsletter_subscribers to authenticated;

grant execute on function public.is_admin() to anon, authenticated;

-- Future tables/functions created by this role get the same server access.
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;

-- =====================================================================
-- Included from migrations/002_store_upgrade.sql (sections 1-6)
-- =====================================================================
-- 1. Two more categories: combos and gifting
alter table public.products drop constraint if exists products_category_check;
alter table public.products add constraint products_category_check
  check (category in ('almonds','cashews','raisins','walnuts','dates','pistachios','combos','gifting'));

-- 2. Homepage placement for products
alter table public.products add column if not exists collections text[] not null default '{}'; -- crowd_favourites, season_picks, latest_launches
alter table public.products add column if not exists needs text[] not null default '{}';       -- everyday, gifting, vrat, baking
alter table public.products add column if not exists is_new boolean not null default false;

-- 3. Gift bag at checkout
alter table public.store_settings add column if not exists gift_bag_enabled boolean not null default false;
alter table public.store_settings add column if not exists gift_bag_paise int not null default 0 check (gift_bag_paise >= 0);
alter table public.store_settings add column if not exists gift_bag_label text not null default 'Keshilo gift bag';
alter table public.orders add column if not exists gift_bag boolean not null default false;
alter table public.orders add column if not exists gift_bag_paise int not null default 0 check (gift_bag_paise >= 0);
alter table public.orders add column if not exists gift_message text not null default '';

-- 4. Blog
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (length(title) between 3 and 160),
  excerpt text not null default '',
  cover_url text not null default '',
  body text not null default '',
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists blog_posts_published_idx on public.blog_posts (published, published_at desc);

-- 5. Bulk / corporate enquiries
create table if not exists public.bulk_enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 2 and 80),
  company text not null default '',
  phone text not null,
  email text not null default '',
  city text not null default '',
  occasion text not null default '',
  quantity text not null default '',
  message text not null default '',
  status text not null default 'new' check (status in ('new','contacted','quoted','won','closed')),
  admin_note text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists bulk_enquiries_created_idx on public.bulk_enquiries (status, created_at desc);

-- 6. Security: RLS + grants
alter table public.blog_posts enable row level security;
alter table public.bulk_enquiries enable row level security;
drop policy if exists "read published posts" on public.blog_posts;
create policy "read published posts" on public.blog_posts for select using (published or public.is_admin());
drop policy if exists "admin read enquiries" on public.bulk_enquiries;
create policy "admin read enquiries" on public.bulk_enquiries for select using (public.is_admin());

grant all on public.blog_posts, public.bulk_enquiries to service_role;
grant select on public.blog_posts to anon, authenticated;
grant select on public.bulk_enquiries to authenticated;


-- ===== migration 003: website on/off switch =====
-- 003: Website on/off switch. When site_live is false, visitors see offline_image_url
-- (and offline_message) instead of the shop. The admin panel keeps working.
alter table public.store_settings add column if not exists site_live boolean not null default true;
alter table public.store_settings add column if not exists offline_image_url text not null default '';
alter table public.store_settings add column if not exists offline_message text not null default '';

-- ---------------------------------------------------------------------
-- 004: Extra lock. Visitors (anon) can only READ public data through the API.
-- Signed-in customers can only change their own profile and addresses.
-- All other writes go through the website server (service role) after checks.
-- Safe to run more than once.

revoke insert, update, delete, truncate, references, trigger on all tables in schema public from anon;
revoke insert, update, delete, truncate, references, trigger on all tables in schema public from authenticated;
grant update on public.profiles to authenticated;
grant insert, update, delete on public.addresses to authenticated;

-- Tables created later start locked too.
alter default privileges in schema public revoke insert, update, delete, truncate, references, trigger on tables from anon, authenticated;

-- Functions: nobody outside the server can call the order/stock/coupon functions.
revoke all on function public.mark_order_paid(text, text) from public, anon, authenticated;
revoke all on function public.set_order_status(uuid, text, uuid) from public, anon, authenticated;
revoke all on function public.deduct_order_stock(uuid, uuid) from public, anon, authenticated;
revoke all on function public.restore_order_stock(uuid, uuid) from public, anon, authenticated;
revoke all on function public.claim_coupon(text, int) from public, anon, authenticated;
revoke all on function public.release_coupon(text) from public, anon, authenticated;
revoke all on function public.coupon_discount(text, int) from public, anon, authenticated;
revoke all on function public.rate_limit_hit(text, int, int) from public, anon, authenticated;
