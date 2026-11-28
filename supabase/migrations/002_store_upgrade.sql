-- =====================================================================
-- Keshilo Nuts — upgrade 002: combos & gifting, homepage collections,
-- gift bag at checkout, blog, bulk / corporate enquiries.
-- Run ONCE in Supabase SQL Editor (Create a new snippet -> paste -> Run)
-- on a database that already has schema.sql. Safe to re-run.
-- Nothing is deleted; existing products, orders and settings stay.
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

-- 7. Sensible starting placement for the 6 starter packs (only if not set yet)
update public.products set collections = array['crowd_favourites'] where slug in ('premium-almonds','premium-cashews','premium-pistachios','premium-walnuts') and collections = '{}';
update public.products set collections = collections || array['season_picks'] where slug in ('premium-dates','premium-walnuts','premium-almonds','premium-raisins') and not ('season_picks' = any(collections));
update public.products set needs = array['everyday'] where needs = '{}';
update public.products set needs = needs || array['vrat'] where slug in ('premium-dates','premium-almonds','premium-raisins','premium-cashews') and not ('vrat' = any(needs));
update public.products set needs = needs || array['baking'] where slug in ('premium-raisins','premium-cashews','premium-almonds','premium-walnuts') and not ('baking' = any(needs));
