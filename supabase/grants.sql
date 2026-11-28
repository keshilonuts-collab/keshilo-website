-- =====================================================================
-- API access grants (run after schema.sql).
-- New Supabase projects don't give the website roles access to tables
-- created in the SQL editor. Row Level Security still decides which ROWS
-- each role can see; these grants only allow the role to use the table.
-- Safe to re-run.
-- =====================================================================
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
