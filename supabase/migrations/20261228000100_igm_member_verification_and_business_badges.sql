create table if not exists public.igm_member_verification_requests (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 status text not null default 'pending' check(status in ('pending','approved','rejected','revoked')),
 badge_tier text not null default 'espresso' check(badge_tier in ('espresso','gold')),
 request_note text, review_note text, reviewed_by uuid references auth.users(id), reviewed_at timestamptz,
 expires_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists igm_member_verification_requests_user_idx on public.igm_member_verification_requests(user_id,created_at desc);
alter table public.igm_member_verification_requests enable row level security;
grant select,insert,update on public.igm_member_verification_requests to authenticated;
drop policy if exists "members view own verification requests" on public.igm_member_verification_requests;
create policy "members view own verification requests" on public.igm_member_verification_requests for select to authenticated using(user_id=(select auth.uid()) or exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid())));
drop policy if exists "members request own verification" on public.igm_member_verification_requests;
create policy "members request own verification" on public.igm_member_verification_requests for insert to authenticated with check(user_id=(select auth.uid()) and status='pending' and badge_tier='espresso' and reviewed_by is null and reviewed_at is null and expires_at is null);
drop policy if exists "owner manage verification requests" on public.igm_member_verification_requests;
create policy "owner manage verification requests" on public.igm_member_verification_requests for update to authenticated using(exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid()))) with check(exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid())));
create table if not exists public.igm_member_badges(user_id uuid primary key references auth.users(id) on delete cascade,badge_tier text not null check(badge_tier in ('espresso','gold')),expires_at timestamptz,updated_at timestamptz not null default now());
alter table public.igm_member_badges enable row level security;
grant select on public.igm_member_badges to anon,authenticated;
grant insert,update,delete on public.igm_member_badges to authenticated;
drop policy if exists "public read active member badges" on public.igm_member_badges;
create policy "public read active member badges" on public.igm_member_badges for select to anon,authenticated using(expires_at is null or expires_at>now());
drop policy if exists "owner manage member badges" on public.igm_member_badges;
create policy "owner manage member badges" on public.igm_member_badges for all to authenticated using(exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid()))) with check(exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid())));
insert into public.igm_member_badges(user_id,badge_tier,expires_at) select user_id,'gold',null from public.platform_owners on conflict(user_id) do update set badge_tier='gold',expires_at=null,updated_at=now();
create or replace view public.public_member_verification_badges with (security_invoker=true) as select user_id,badge_tier from public.igm_member_badges where expires_at is null or expires_at>now();
grant select on public.public_member_verification_badges to anon,authenticated;
alter table public.businesses add column if not exists verification_badge_tier text not null default 'espresso' check(verification_badge_tier in ('espresso','gold'));
create or replace function public.owner_review_member_verification(p_request_id uuid,p_action text,p_badge_tier text default 'espresso',p_review_note text default null,p_expires_at timestamptz default null) returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare v_owner uuid; v_user uuid;
begin
 select user_id into v_owner from public.platform_owners where user_id=auth.uid();
 if v_owner is null then raise exception 'Platform owner access required'; end if;
 if p_action not in ('approve','reject','revoke') then raise exception 'Invalid review action'; end if;
 if p_badge_tier not in ('espresso','gold') then raise exception 'Invalid badge tier'; end if;
 if p_action='approve' and p_badge_tier='gold' and (p_expires_at is null or p_expires_at<=now()) then raise exception 'Gold verification requires a future expiry date'; end if;
 if p_action<>'approve' then p_expires_at:=null; end if;
 select user_id into v_user from public.igm_member_verification_requests where id=p_request_id and status in ('pending','approved');
 if v_user is null then raise exception 'Verification request not found or already closed'; end if;
 update public.igm_member_verification_requests set status=case when p_action='approve' then 'approved' when p_action='reject' then 'rejected' else 'revoked' end,badge_tier=case when p_action='approve' then p_badge_tier else 'espresso' end,review_note=left(coalesce(p_review_note,''),500),reviewed_by=v_owner,reviewed_at=now(),expires_at=p_expires_at,updated_at=now() where id=p_request_id;
 if p_action='approve' then insert into public.igm_member_badges(user_id,badge_tier,expires_at) values(v_user,p_badge_tier,p_expires_at) on conflict(user_id) do update set badge_tier=excluded.badge_tier,expires_at=excluded.expires_at,updated_at=now();
 else delete from public.igm_member_badges where user_id=v_user and not exists(select 1 from public.platform_owners po where po.user_id=v_user); end if;
end $$;
revoke all on function public.owner_review_member_verification(uuid,text,text,text,timestamptz) from public,anon;
grant execute on function public.owner_review_member_verification(uuid,text,text,text,timestamptz) to authenticated;
create or replace function public.owner_set_business_badge_tier(p_business_id uuid,p_badge_tier text) returns void language plpgsql security definer set search_path=public,pg_temp as $$
begin
 if not exists(select 1 from public.platform_owners where user_id=auth.uid()) then raise exception 'Platform owner access required'; end if;
 if p_badge_tier not in ('espresso','gold') then raise exception 'Invalid badge tier'; end if;
 update public.businesses set verification_badge_tier=p_badge_tier where id=p_business_id and verification_status='verified';
 if not found then raise exception 'Verified business not found'; end if;
end $$;
revoke all on function public.owner_set_business_badge_tier(uuid,text) from public,anon;
grant execute on function public.owner_set_business_badge_tier(uuid,text) to authenticated;