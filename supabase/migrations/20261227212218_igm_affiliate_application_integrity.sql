drop policy if exists "Approved affiliates can apply to active campaigns" on public.affiliate_applications;
create policy "Approved affiliates can apply to active campaigns"
on public.affiliate_applications for insert to authenticated
with check (
 affiliate_user_id=(select auth.uid()) and status='pending'
 and exists(select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role='affiliate'::public.igm_role and ur.status='active'::public.igm_membership_status)
 and exists(select 1 from public.affiliate_campaigns c where c.id=campaign_id and c.status='active' and c.owner_user_id<>(select auth.uid()) and (c.ends_at is null or c.ends_at>now()) and (c.starts_at is null or c.starts_at<=now()))
);
create unique index if not exists affiliate_conversions_business_external_ref_unique
on public.affiliate_conversions(business_id,external_reference)
where external_reference is not null;
