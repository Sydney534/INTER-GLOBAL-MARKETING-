drop policy if exists "Owners add IGM media to their entities" on public.igm_media_assets;
create policy "Owners add IGM media to their entities" on public.igm_media_assets for insert to authenticated with check (
 owner_user_id=auth.uid() and (
  (entity_type='business_profile' and exists(select 1 from public.businesses b where b.id=entity_id and b.owner_user_id=auth.uid()))
  or (entity_type='portfolio_item' and exists(select 1 from public.freelancer_portfolio_items p where p.id=entity_id and p.freelancer_user_id=auth.uid()))
  or (entity_type='affiliate_campaign' and exists(select 1 from public.affiliate_campaigns c where c.id=entity_id and c.owner_user_id=auth.uid()))
  or (entity_type='b2b_rfq' and exists(select 1 from public.b2b_rfqs r where r.id=entity_id and r.created_by=auth.uid()))
 )
);
drop policy if exists "Owners update their IGM media" on public.igm_media_assets;
create policy "Owners update their IGM media" on public.igm_media_assets for update to authenticated using(owner_user_id=auth.uid()) with check (
 owner_user_id=auth.uid() and (
  (entity_type='business_profile' and exists(select 1 from public.businesses b where b.id=entity_id and b.owner_user_id=auth.uid()))
  or (entity_type='portfolio_item' and exists(select 1 from public.freelancer_portfolio_items p where p.id=entity_id and p.freelancer_user_id=auth.uid()))
  or (entity_type='affiliate_campaign' and exists(select 1 from public.affiliate_campaigns c where c.id=entity_id and c.owner_user_id=auth.uid()))
  or (entity_type='b2b_rfq' and exists(select 1 from public.b2b_rfqs r where r.id=entity_id and r.created_by=auth.uid()))
 )
);
drop policy if exists "Public can view approved IGM media" on public.igm_media_assets;
create policy "Public can view approved IGM media" on public.igm_media_assets for select to anon,authenticated using (
 ((entity_type='business_profile') and exists(select 1 from public.businesses b where b.id=entity_id and b.verification_status='verified' and b.b2b_directory_visible=true))
 or ((entity_type='portfolio_item') and exists(select 1 from public.freelancer_portfolio_items p where p.id=entity_id and p.is_public=true))
 or ((entity_type='affiliate_campaign') and exists(select 1 from public.affiliate_campaigns c where c.id=entity_id and c.status='active'))
 or ((entity_type='b2b_rfq') and exists(select 1 from public.b2b_rfqs r where r.id=entity_id and r.status='published'))
 or owner_user_id=auth.uid()
);
