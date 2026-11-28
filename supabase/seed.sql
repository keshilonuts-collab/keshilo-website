-- Keshilo Nuts starter products: 6 packs x (50 g, 100 g, 250 g).
-- No prices and no stock on purpose: enter real values in Admin -> Products.
-- Safe to re-run: existing products, prices and stock are NOT overwritten.

insert into public.products (slug,name,category,short,description,image,images,accent,featured,bestseller,sort)
values ('premium-almonds','Premium Almonds','almonds','Whole almonds, sorted and packed fresh.','Whole almonds packed in a resealable Keshilo pouch. Good for everyday snacking, sweets and gifting.','/images/almonds.webp',array['/images/almonds.webp','/images/pouch-almonds.webp'],'#1E4A2F',true,true,0)
on conflict (slug) do nothing;
insert into public.product_variants (product_id,sku,label,stock,active,sort)
select id,'KN-ALM-50G','50 g',0,true,0 from public.products where slug='premium-almonds'
on conflict (sku) do nothing;
insert into public.product_variants (product_id,sku,label,stock,active,sort)
select id,'KN-ALM-100G','100 g',0,true,1 from public.products where slug='premium-almonds'
on conflict (sku) do nothing;
insert into public.product_variants (product_id,sku,label,stock,active,sort)
select id,'KN-ALM-250G','250 g',0,true,2 from public.products where slug='premium-almonds'
on conflict (sku) do nothing;

insert into public.products (slug,name,category,short,description,image,images,accent,featured,bestseller,sort)
values ('premium-cashews','Premium Cashews','cashews','Whole cashews with a creamy bite.','Whole cashews packed in a resealable Keshilo pouch. Snack on them as they are or use them in cooking and sweets.','/images/cashews.webp',array['/images/cashews.webp','/images/pouch-cashews.webp'],'#E7DCC2',true,true,1)
on conflict (slug) do nothing;
insert into public.product_variants (product_id,sku,label,stock,active,sort)
select id,'KN-CAS-50G','50 g',0,true,0 from public.products where slug='premium-cashews'
on conflict (sku) do nothing;
insert into public.product_variants (product_id,sku,label,stock,active,sort)
select id,'KN-CAS-100G','100 g',0,true,1 from public.products where slug='premium-cashews'
on conflict (sku) do nothing;
insert into public.product_variants (product_id,sku,label,stock,active,sort)
select id,'KN-CAS-250G','250 g',0,true,2 from public.products where slug='premium-cashews'
on conflict (sku) do nothing;

insert into public.products (slug,name,category,short,description,image,images,accent,featured,bestseller,sort)
values ('premium-raisins','Premium Raisins','raisins','Golden raisins, soft and sweet.','Golden raisins packed in a resealable Keshilo pouch. Use them in kheer, baking and trail mixes, or eat them straight from the pack.','/images/raisins.webp',array['/images/raisins.webp','/images/pouch-raisins.webp'],'#4A2A4F',true,true,2)
on conflict (slug) do nothing;
insert into public.product_variants (product_id,sku,label,stock,active,sort)
select id,'KN-RAI-50G','50 g',0,true,0 from public.products where slug='premium-raisins'
on conflict (sku) do nothing;
insert into public.product_variants (product_id,sku,label,stock,active,sort)
select id,'KN-RAI-100G','100 g',0,true,1 from public.products where slug='premium-raisins'
on conflict (sku) do nothing;
insert into public.product_variants (product_id,sku,label,stock,active,sort)
select id,'KN-RAI-250G','250 g',0,true,2 from public.products where slug='premium-raisins'
on conflict (sku) do nothing;

insert into public.products (slug,name,category,short,description,image,images,accent,featured,bestseller,sort)
values ('premium-walnuts','Premium Walnuts','walnuts','Walnut kernels with a mild taste.','Walnut kernels packed in a resealable Keshilo pouch. Add them to breakfast bowls and desserts, or eat them as they are.','/images/walnuts.webp',array['/images/walnuts.webp','/images/pouch-walnuts.webp'],'#5A3A24',true,true,3)
on conflict (slug) do nothing;
insert into public.product_variants (product_id,sku,label,stock,active,sort)
select id,'KN-WAL-50G','50 g',0,true,0 from public.products where slug='premium-walnuts'
on conflict (sku) do nothing;
insert into public.product_variants (product_id,sku,label,stock,active,sort)
select id,'KN-WAL-100G','100 g',0,true,1 from public.products where slug='premium-walnuts'
on conflict (sku) do nothing;
insert into public.product_variants (product_id,sku,label,stock,active,sort)
select id,'KN-WAL-250G','250 g',0,true,2 from public.products where slug='premium-walnuts'
on conflict (sku) do nothing;

insert into public.products (slug,name,category,short,description,image,images,accent,featured,bestseller,sort)
values ('premium-dates','Premium Dates','dates','Soft dates with a rich sweetness.','Soft dates packed in a resealable Keshilo pouch. A favourite for festive platters and everyday snacking.','/images/dates.webp',array['/images/dates.webp','/images/pouch-dates.webp'],'#6B1F24',true,false,4)
on conflict (slug) do nothing;
insert into public.product_variants (product_id,sku,label,stock,active,sort)
select id,'KN-DAT-50G','50 g',0,true,0 from public.products where slug='premium-dates'
on conflict (sku) do nothing;
insert into public.product_variants (product_id,sku,label,stock,active,sort)
select id,'KN-DAT-100G','100 g',0,true,1 from public.products where slug='premium-dates'
on conflict (sku) do nothing;
insert into public.product_variants (product_id,sku,label,stock,active,sort)
select id,'KN-DAT-250G','250 g',0,true,2 from public.products where slug='premium-dates'
on conflict (sku) do nothing;

insert into public.products (slug,name,category,short,description,image,images,accent,featured,bestseller,sort)
values ('premium-pistachios','Premium Pistachios','pistachios','In-shell pistachios, easy to open.','In-shell pistachios packed in a resealable Keshilo pouch for easy snacking.','/images/pistachios.webp',array['/images/pistachios.webp','/images/pouch-pistachios.webp'],'#1F3550',true,false,5)
on conflict (slug) do nothing;
insert into public.product_variants (product_id,sku,label,stock,active,sort)
select id,'KN-PIS-50G','50 g',0,true,0 from public.products where slug='premium-pistachios'
on conflict (sku) do nothing;
insert into public.product_variants (product_id,sku,label,stock,active,sort)
select id,'KN-PIS-100G','100 g',0,true,1 from public.products where slug='premium-pistachios'
on conflict (sku) do nothing;
insert into public.product_variants (product_id,sku,label,stock,active,sort)
select id,'KN-PIS-250G','250 g',0,true,2 from public.products where slug='premium-pistachios'
on conflict (sku) do nothing;


-- Homepage placement for the starter packs
update public.products set collections = array['crowd_favourites'] where slug in ('premium-almonds','premium-cashews','premium-pistachios','premium-walnuts') and collections = '{}';
update public.products set collections = collections || array['season_picks'] where slug in ('premium-dates','premium-walnuts','premium-almonds','premium-raisins') and not ('season_picks' = any(collections));
update public.products set needs = array['everyday'] where needs = '{}';
update public.products set needs = needs || array['vrat'] where slug in ('premium-dates','premium-almonds','premium-raisins','premium-cashews') and not ('vrat' = any(needs));
update public.products set needs = needs || array['baking'] where slug in ('premium-raisins','premium-cashews','premium-almonds','premium-walnuts') and not ('baking' = any(needs));
