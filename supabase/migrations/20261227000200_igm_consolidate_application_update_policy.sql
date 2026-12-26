drop policy "Applicants can withdraw their applications" on public.opportunity_applications;
drop policy "Listing owners can review applications" on public.opportunity_applications;
create policy "Applicants or listing owners can update applications"
on public.opportunity_applications for update to authenticated
using (
  applicant_user_id = (select auth.uid())
  or exists (
    select 1 from public.marketplace_listings l
    where l.id = opportunity_applications.listing_id
      and l.owner_user_id = (select auth.uid())
  )
)
with check (
  (applicant_user_id = (select auth.uid()) and status = 'withdrawn')
  or
  (
    exists (
      select 1 from public.marketplace_listings l
      where l.id = opportunity_applications.listing_id
        and l.owner_user_id = (select auth.uid())
    )
    and status in ('reviewing','accepted','rejected','completed')
  )
);