create table if not exists public.user_memberships (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free','premium','business','enterprise')),
  billing_interval text not null default 'monthly' check (billing_interval in ('monthly','annual')),
  status text not null default 'active' check (status in ('active','trialing','past_due','cancelled','expired')),
  current_period_end timestamptz,
  source text not null default 'manual',
  provider_reference text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_memberships enable row level security;

drop policy if exists "Members can view own membership" on public.user_memberships;
create policy "Members can view own membership"
on public.user_memberships for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Platform owners can view memberships" on public.user_memberships;
create policy "Platform owners can view memberships"
on public.user_memberships for select to authenticated
using (exists (select 1 from public.platform_owners po where po.user_id = (select auth.uid())));

create or replace function public.igm_effective_membership_plan(p_user_id uuid default auth.uid())
returns text
language sql
stable
security definer
set search_path = public
as $$
  select case
    when exists (select 1 from public.platform_owners po where po.user_id = p_user_id) then 'enterprise'
    else coalesce((
      select um.plan
      from public.user_memberships um
      where um.user_id = p_user_id
        and um.status in ('active','trialing')
        and (um.current_period_end is null or um.current_period_end > now())
      limit 1
    ), 'free')
  end;
$$;

revoke all on function public.igm_effective_membership_plan(uuid) from public;
grant execute on function public.igm_effective_membership_plan(uuid) to authenticated;

create or replace function public.enforce_igm_role_entitlement()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_plan text;
  v_count integer;
begin
  if new.status <> 'active' or new.role = 'admin'::public.igm_role then
    return new;
  end if;

  if exists (select 1 from public.platform_owners po where po.user_id = new.user_id) then
    return new;
  end if;

  v_plan := public.igm_effective_membership_plan(new.user_id);
  if v_plan = 'free' then
    select count(*) into v_count
    from public.user_roles ur
    where ur.user_id = new.user_id
      and ur.status = 'active'
      and ur.role <> new.role;

    if v_count >= 1 then
      raise exception 'The Free membership includes one active earning role. Upgrade your membership to activate another role.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists enforce_igm_role_entitlement on public.user_roles;
create trigger enforce_igm_role_entitlement
before insert or update of status, role, user_id on public.user_roles
for each row execute function public.enforce_igm_role_entitlement();

create or replace function public.enforce_igm_business_workspace_entitlement()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_plan text;
  v_limit integer;
  v_count integer;
  v_custom_limit integer;
begin
  if exists (select 1 from public.platform_owners po where po.user_id = new.owner_user_id) then
    return new;
  end if;

  v_plan := public.igm_effective_membership_plan(new.owner_user_id);
  if v_plan = 'free' then
    v_limit := 1;
  elsif v_plan = 'premium' then
    v_limit := 5;
  else
    v_limit := null;
  end if;

  select max_businesses into v_custom_limit
  from public.user_business_entitlements
  where user_id = new.owner_user_id and status = 'active';

  if v_custom_limit is not null then
    v_limit := v_custom_limit;
  end if;

  if v_limit is null then
    return new;
  end if;

  select count(*) into v_count
  from public.businesses b
  where b.owner_user_id = new.owner_user_id;

  if v_count >= v_limit then
    raise exception 'Your current membership allows up to % business workspace(s). Review membership options to expand your limit.', v_limit;
  end if;

  return new;
end;
$$;

drop trigger if exists enforce_igm_business_workspace_entitlement on public.businesses;
create trigger enforce_igm_business_workspace_entitlement
before insert on public.businesses
for each row execute function public.enforce_igm_business_workspace_entitlement();

create or replace function public.owner_set_member_plan(
  p_user_id uuid,
  p_plan text,
  p_status text default 'active',
  p_billing_interval text default 'monthly',
  p_period_end timestamptz default null,
  p_provider_reference text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from public.platform_owners where user_id = auth.uid()) then
    raise exception 'Only the platform owner can manage membership records.';
  end if;
  if p_plan not in ('free','premium','business','enterprise') then
    raise exception 'Invalid membership plan.';
  end if;
  if p_status not in ('active','trialing','past_due','cancelled','expired') then
    raise exception 'Invalid membership status.';
  end if;
  if p_billing_interval not in ('monthly','annual') then
    raise exception 'Invalid billing interval.';
  end if;

  insert into public.user_memberships(user_id,plan,status,billing_interval,current_period_end,provider_reference,source,updated_at)
  values(p_user_id,p_plan,p_status,p_billing_interval,p_period_end,p_provider_reference,'owner_managed',now())
  on conflict(user_id) do update set
    plan=excluded.plan,
    status=excluded.status,
    billing_interval=excluded.billing_interval,
    current_period_end=excluded.current_period_end,
    provider_reference=excluded.provider_reference,
    source=excluded.source,
    updated_at=now();
end;
$$;

revoke all on function public.owner_set_member_plan(uuid,text,text,text,timestamptz,text) from public;
grant execute on function public.owner_set_member_plan(uuid,text,text,text,timestamptz,text) to authenticated;
