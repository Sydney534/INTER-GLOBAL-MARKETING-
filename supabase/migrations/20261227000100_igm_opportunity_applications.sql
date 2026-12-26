create type public.igm_application_status as enum ('pending','reviewing','accepted','rejected','withdrawn','completed');

create table public.opportunity_applications (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.marketplace_listings(id) on delete cascade,
  applicant_user_id uuid not null references auth.users(id) on delete cascade,
  message text not null check (char_length(trim(message)) between 20 and 5000),
  proposed_amount numeric(14,2) check (proposed_amount is null or proposed_amount >= 0),
  currency char(3),
  status public.igm_application_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (listing_id, applicant_user_id),
  check ((proposed_amount is null and currency is null) or (proposed_amount is not null and currency is not null))
);

create index opportunity_applications_applicant_idx on public.opportunity_applications (applicant_user_id, created_at desc);
create index opportunity_applications_listing_idx on public.opportunity_applications (listing_id, status, created_at desc);
alter table public.opportunity_applications enable row level security;

create policy "Applicants and listing owners can view applications"
on public.opportunity_applications for select to authenticated
using (
  applicant_user_id = (select auth.uid())
  or exists (select 1 from public.marketplace_listings l where l.id = opportunity_applications.listing_id and l.owner_user_id = (select auth.uid()))
);

create policy "Members can apply to active opportunities"
on public.opportunity_applications for insert to authenticated
with check (
  applicant_user_id = (select auth.uid())
  and exists (
    select 1 from public.marketplace_listings l
    where l.id = opportunity_applications.listing_id
      and l.status = 'active'
      and l.listing_type in ('freelance_project','paid_task','job','business_opportunity')
      and l.owner_user_id <> (select auth.uid())
  )
);

create policy "Applicants can withdraw their applications"
on public.opportunity_applications for update to authenticated
using (applicant_user_id = (select auth.uid()) and status in ('pending','reviewing'))
with check (applicant_user_id = (select auth.uid()) and status = 'withdrawn');

create policy "Listing owners can review applications"
on public.opportunity_applications for update to authenticated
using (
  exists (select 1 from public.marketplace_listings l where l.id = opportunity_applications.listing_id and l.owner_user_id = (select auth.uid()))
)
with check (
  exists (select 1 from public.marketplace_listings l where l.id = opportunity_applications.listing_id and l.owner_user_id = (select auth.uid()))
  and status in ('reviewing','accepted','rejected','completed')
);

create or replace function public.igm_guard_application_update()
returns trigger language plpgsql security invoker set search_path = ''
as $$
declare listing_owner uuid;
begin
  select l.owner_user_id into listing_owner from public.marketplace_listings l where l.id = old.listing_id;
  if auth.uid() = old.applicant_user_id then
    if new.id is distinct from old.id or new.listing_id is distinct from old.listing_id
      or new.applicant_user_id is distinct from old.applicant_user_id or new.message is distinct from old.message
      or new.proposed_amount is distinct from old.proposed_amount or new.currency is distinct from old.currency
      or new.status <> 'withdrawn' or old.status not in ('pending','reviewing') then
      raise exception 'Applicants may only withdraw pending or reviewing applications';
    end if;
  elsif auth.uid() = listing_owner then
    if new.id is distinct from old.id or new.listing_id is distinct from old.listing_id
      or new.applicant_user_id is distinct from old.applicant_user_id or new.message is distinct from old.message
      or new.proposed_amount is distinct from old.proposed_amount or new.currency is distinct from old.currency
      or not (
        (old.status = 'pending' and new.status in ('reviewing','accepted','rejected'))
        or (old.status = 'reviewing' and new.status in ('accepted','rejected'))
        or (old.status = 'accepted' and new.status = 'completed')
      ) then
      raise exception 'Listing owners may only make valid application status changes';
    end if;
  else
    raise exception 'Not authorized to update this application';
  end if;
  new.updated_at = now();
  return new;
end;
$$;

create trigger opportunity_applications_guard_update
before update on public.opportunity_applications
for each row execute function public.igm_guard_application_update();