-- 003: Website on/off switch. When site_live is false, visitors see offline_image_url
-- (and offline_message) instead of the shop. The admin panel keeps working.
alter table public.store_settings add column if not exists site_live boolean not null default true;
alter table public.store_settings add column if not exists offline_image_url text not null default '';
alter table public.store_settings add column if not exists offline_message text not null default '';
