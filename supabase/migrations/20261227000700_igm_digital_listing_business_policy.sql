-- Tighten digital listing ownership and category checks while supporting business-owned catalogues.
drop policy if exists "Owners can update unpublished listings" on public.marketplace_listings;
create policy "Owners can update unpublished listings" on public.marketplace_listings
for update to authenticated
using (owner_user_id = (select auth.uid()))
with check (
  owner_user_id = (select auth.uid())
  and status in ('draft','pending_review','paused','closed')
  and (
    business_id is null
    or exists (select 1 from public.businesses b where b.id = marketplace_listings.business_id and b.owner_user_id = (select auth.uid()))
  )
  and (
    category_id is null
    or exists (select 1 from public.marketplace_categories c where c.id = marketplace_listings.category_id and c.listing_type = marketplace_listings.listing_type and c.is_active = true)
  )
);
drop policy if exists "Approved sellers freelancers and business owners can create unpublished listings" on public.marketplace_listings;
create policy "Approved sellers freelancers and business owners can create unpublished listings" on public.marketplace_listings
for insert to authenticated
with check (
  owner_user_id = (select auth.uid())
  and status in ('draft','pending_review','paused','closed')
  and (
    (
      business_id is null
      and (
        exists (select 1 from public.user_roles ur where ur.user_id = (select auth.uid()) and ur.role = 'seller' and ur.status = 'active')
        or (listing_type = 'service'::public.igm_listing_type and exists (select 1 from public.user_roles ur where ur.user_id = (select auth.uid()) and ur.role = 'freelancer' and ur.status = 'active'))
      )
    )
    or (
      exists (select 1 from public.user_roles ur where ur.user_id = (select auth.uid()) and ur.role = 'business' and ur.status = 'active')
      and (business_id is null or exists (select 1 from public.businesses b where b.id = marketplace_listings.business_id and b.owner_user_id = (select auth.uid())))
    )
  )
  and (
    category_id is null
    or exists (select 1 from public.marketplace_categories c where c.id = marketplace_listings.category_id and c.listing_type = marketplace_listings.listing_type and c.is_active = true)
  )
);
