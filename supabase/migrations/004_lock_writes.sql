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
