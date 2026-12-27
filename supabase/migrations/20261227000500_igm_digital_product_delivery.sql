-- Phase 4: private digital product files and buyer library access
create table if not exists public.marketplace_digital_assets (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.marketplace_listings(id) on delete cascade,
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null unique,
  file_name text not null,
  mime_type text not null,
  file_size_bytes bigint not null check (file_size_bytes > 0 and file_size_bytes <= 104857600),
  created_at timestamptz not null default now(),
  constraint marketplace_digital_assets_file_name_length check (char_length(file_name) between 1 and 255),
  constraint marketplace_digital_assets_mime_type_length check (char_length(mime_type) between 1 and 150)
);
create index if not exists marketplace_digital_assets_listing_idx on public.marketplace_digital_assets(listing_id);
alter table public.marketplace_digital_assets enable row level security;
drop policy if exists "Digital asset owners manage their files" on public.marketplace_digital_assets;
create policy "Digital asset owners manage their files" on public.marketplace_digital_assets
for all to authenticated
using (owner_user_id = (select auth.uid()))
with check (
  owner_user_id = (select auth.uid())
  and exists (
    select 1 from public.marketplace_listings l
    where l.id = listing_id and l.owner_user_id = (select auth.uid())
      and l.listing_type = 'digital_product'::public.igm_listing_type
  )
);
drop policy if exists "Buyers view assets for completed digital orders" on public.marketplace_digital_assets;
create policy "Buyers view assets for completed digital orders" on public.marketplace_digital_assets
for select to authenticated
using (
  exists (
    select 1 from public.marketplace_orders o
    join public.marketplace_listings l on l.id = o.listing_id
    where o.listing_id = marketplace_digital_assets.listing_id
      and o.buyer_user_id = (select auth.uid())
      and o.status = 'completed'
      and l.listing_type = 'digital_product'::public.igm_listing_type
      and l.status = 'active'::public.igm_listing_status
  )
);
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values (
  'igm-digital-products','igm-digital-products',false,104857600,
  array['application/pdf','application/zip','application/x-zip-compressed','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/vnd.openxmlformats-officedocument.presentationml.presentation','application/msword','application/vnd.ms-excel','application/vnd.ms-powerpoint','image/jpeg','image/png','image/webp','text/plain']
)
on conflict (id) do update set public=false,file_size_limit=104857600,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "Digital sellers upload own product files" on storage.objects;
create policy "Digital sellers upload own product files" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'igm-digital-products'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and exists (
    select 1 from public.marketplace_listings l
    where l.id::text = (storage.foldername(name))[2]
      and l.owner_user_id = (select auth.uid())
      and l.listing_type = 'digital_product'::public.igm_listing_type
      and l.status in ('draft','pending_review','active','paused')
  )
);
drop policy if exists "Digital sellers read own product files" on storage.objects;
create policy "Digital sellers read own product files" on storage.objects
for select to authenticated
using (
  bucket_id = 'igm-digital-products'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or exists (
      select 1 from public.marketplace_orders o
      join public.marketplace_listings l on l.id = o.listing_id
      where o.listing_id::text = (storage.foldername(name))[2]
        and o.buyer_user_id = (select auth.uid())
        and o.status = 'completed'
        and l.listing_type = 'digital_product'::public.igm_listing_type
        and l.status = 'active'::public.igm_listing_status
    )
  )
);
drop policy if exists "Digital sellers update own product files" on storage.objects;
create policy "Digital sellers update own product files" on storage.objects
for update to authenticated
using (bucket_id = 'igm-digital-products' and (storage.foldername(name))[1] = (select auth.uid())::text)
with check (bucket_id = 'igm-digital-products' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "Digital sellers delete own product files" on storage.objects;
create policy "Digital sellers delete own product files" on storage.objects
for delete to authenticated
using (bucket_id = 'igm-digital-products' and (storage.foldername(name))[1] = (select auth.uid())::text);
