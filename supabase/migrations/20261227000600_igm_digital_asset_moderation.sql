-- Allow approved reviewers and the platform owner to inspect digital submissions
drop policy if exists "Reviewers inspect digital asset metadata" on public.marketplace_digital_assets;
create policy "Reviewers inspect digital asset metadata" on public.marketplace_digital_assets
for select to authenticated
using (
  exists (select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role='admin'::public.igm_role and ur.status='active'::public.igm_membership_status)
  or exists (select 1 from public.platform_owners po where po.user_id=(select auth.uid()))
);
drop policy if exists "Reviewers inspect digital product files" on storage.objects;
create policy "Reviewers inspect digital product files" on storage.objects
for select to authenticated
using (
  bucket_id='igm-digital-products'
  and (
    exists (select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role='admin'::public.igm_role and ur.status='active'::public.igm_membership_status)
    or exists (select 1 from public.platform_owners po where po.user_id=(select auth.uid()))
  )
);
