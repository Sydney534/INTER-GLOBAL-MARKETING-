create table if not exists public.business_verification_reviews (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  actor_user_id uuid not null references auth.users(id) on delete restrict,
  action text not null check (action in ('verified','rejected','revoked')),
  previous_status text not null check (previous_status in ('unverified','pending','verified','rejected')),
  new_status text not null check (new_status in ('unverified','pending','verified','rejected')),
  reason text,
  created_at timestamptz not null default now(),
  constraint business_verification_reason_length check (reason is null or length(reason) <= 300)
);

alter table public.business_verification_reviews enable row level security;

-- Business verification decisions are reserved for the platform owner RPC.
drop policy if exists "Admins can review business verification" on public.businesses;
drop policy if exists "Platform owners can read business verification history" on public.business_verification_reviews;
create policy "Platform owners can read business verification history"
on public.business_verification_reviews for select to authenticated
using (exists (select 1 from public.platform_owners po where po.user_id = auth.uid()));
revoke all on public.business_verification_reviews from anon, authenticated;
grant select on public.business_verification_reviews to authenticated;

alter table public.notifications drop constraint if exists notifications_notification_type_check;
alter table public.notifications add constraint notifications_notification_type_check
check (notification_type = any (array[
  'enquiry_message','order_created','order_status','seller_review',
  'inventory_low_stock','inventory_out_of_stock','opportunity_application',
  'opportunity_application_status','business_verification'
]::text[]));

create or replace function public.owner_review_business_verification(
  p_business_id uuid,
  p_action text,
  p_reason text default null
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := auth.uid();
  v_business public.businesses%rowtype;
  v_new_status text;
  v_reason text := nullif(trim(coalesce(p_reason, '')), '');
begin
  if v_actor is null or not exists (select 1 from public.platform_owners where user_id = v_actor) then
    raise exception 'Only the platform owner can review business verification.';
  end if;
  if p_action not in ('verify','reject','revoke') then
    raise exception 'Invalid verification action.';
  end if;
  if v_reason is not null and length(v_reason) > 300 then
    raise exception 'The review reason must be 300 characters or fewer.';
  end if;
  if p_action = 'reject' and v_reason is null then
    raise exception 'A reason is required when rejecting a business.';
  end if;

  select * into v_business from public.businesses where id = p_business_id for update;
  if not found then raise exception 'Business not found.'; end if;

  v_new_status := case p_action when 'verify' then 'verified' when 'reject' then 'rejected' when 'revoke' then 'unverified' end;
  if v_business.verification_status = v_new_status then
    raise exception 'Business already has this verification status.';
  end if;

  update public.businesses set verification_status = v_new_status where id = p_business_id;

  insert into public.business_verification_reviews
    (business_id, actor_user_id, action, previous_status, new_status, reason)
  values
    (p_business_id, v_actor, case p_action when 'verify' then 'verified' when 'reject' then 'rejected' else 'revoked' end,
     v_business.verification_status, v_new_status, v_reason);

  insert into public.notifications
    (user_id, actor_user_id, notification_type, title, body, target_url)
  values
    (v_business.owner_user_id, v_actor, 'business_verification',
     case p_action when 'verify' then 'Business verified' when 'reject' then 'Business verification not approved' else 'Business verification revoked' end,
     left(case p_action
       when 'verify' then 'Your business ' || v_business.name || ' has been verified by IGM.'
       when 'reject' then 'Your business ' || v_business.name || ' was not approved. Reason: ' || v_reason
       else 'Verification for ' || v_business.name || ' has been revoked. ' || coalesce(v_reason, '')
     end, 500),
     '/businesses');

  return v_new_status;
end;
$$;

revoke all on function public.owner_review_business_verification(uuid,text,text) from public, anon;
grant execute on function public.owner_review_business_verification(uuid,text,text) to authenticated;
