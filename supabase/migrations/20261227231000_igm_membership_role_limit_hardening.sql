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

  perform pg_advisory_xact_lock(hashtextextended(new.user_id::text, 0));
  v_plan := public.igm_effective_membership_plan(new.user_id);

  if v_plan <> 'premium' then
    select count(*) into v_count
    from public.user_roles ur
    where ur.user_id = new.user_id
      and ur.status = 'active'
      and ur.role <> new.role;

    if v_count >= 1 then
      raise exception 'Your current membership includes one active earning role. Premium membership is required to activate multiple earning roles.';
    end if;
  end if;

  return new;
end;
$$;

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
        and (
          um.status in ('active','trialing')
          or (um.status = 'cancelled' and um.current_period_end is not null and um.current_period_end > now())
        )
        and (um.current_period_end is null or um.current_period_end > now())
      limit 1
    ), 'free')
  end;
$$;
