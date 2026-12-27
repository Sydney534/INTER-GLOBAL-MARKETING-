create table if not exists public.affiliate_campaigns (
 id uuid primary key default gen_random_uuid(),
 business_id uuid not null references public.businesses(id) on delete cascade,
 owner_user_id uuid not null references auth.users(id) on delete cascade,
 title text not null check (char_length(title) between 5 and 120),
 description text not null check (char_length(description) between 20 and 5000),
 destination_url text not null check (destination_url ~* '^https?://'),
 commission_type text not null check (commission_type in ('percentage','fixed')),
 commission_value numeric(12,2) not null check (commission_value > 0 and ((commission_type='percentage' and commission_value <= 100) or commission_type='fixed')),
 currency char(3) not null default 'USD',
 attribution_window_days integer not null default 30 check (attribution_window_days between 1 and 90),
 status text not null default 'pending_review' check (status in ('pending_review','active','paused','rejected')),
 review_reason text, reviewed_by uuid references auth.users(id), reviewed_at timestamptz,
 starts_at timestamptz, ends_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 constraint affiliate_campaign_dates check (ends_at is null or starts_at is null or ends_at > starts_at)
);
create table if not exists public.affiliate_applications (
 id uuid primary key default gen_random_uuid(), campaign_id uuid not null references public.affiliate_campaigns(id) on delete cascade,
 affiliate_user_id uuid not null references auth.users(id) on delete cascade, message text check (message is null or char_length(message)<=1000),
 status text not null default 'pending' check (status in ('pending','approved','rejected')),
 reviewed_by uuid references auth.users(id), reviewed_at timestamptz, created_at timestamptz not null default now(),
 unique(campaign_id,affiliate_user_id)
);
create table if not exists public.affiliate_links (
 id uuid primary key default gen_random_uuid(), application_id uuid not null unique references public.affiliate_applications(id) on delete cascade,
 campaign_id uuid not null references public.affiliate_campaigns(id) on delete cascade, affiliate_user_id uuid not null references auth.users(id) on delete cascade,
 code text not null unique, created_at timestamptz not null default now()
);
create table if not exists public.affiliate_clicks (
 id uuid primary key default gen_random_uuid(), link_id uuid not null references public.affiliate_links(id) on delete cascade, clicked_at timestamptz not null default now()
);
create table if not exists public.affiliate_conversions (
 id uuid primary key default gen_random_uuid(), link_id uuid not null references public.affiliate_links(id) on delete restrict,
 campaign_id uuid not null references public.affiliate_campaigns(id) on delete restrict, business_id uuid not null references public.businesses(id) on delete restrict,
 submitted_by uuid not null references auth.users(id), external_reference text, sale_amount numeric(12,2) not null check (sale_amount>0),
 currency char(3) not null, commission_amount numeric(12,2) not null check (commission_amount>=0),
 status text not null default 'pending' check (status in ('pending','approved','rejected')), review_note text,
 reviewed_by uuid references auth.users(id), reviewed_at timestamptz, created_at timestamptz not null default now()
);
create index affiliate_campaigns_status_created_idx on public.affiliate_campaigns(status,created_at desc);
create index affiliate_campaigns_business_idx on public.affiliate_campaigns(business_id,created_at desc);
create index affiliate_applications_affiliate_idx on public.affiliate_applications(affiliate_user_id,created_at desc);
create index affiliate_applications_campaign_idx on public.affiliate_applications(campaign_id,status);
create index affiliate_links_code_idx on public.affiliate_links(code);
create index affiliate_clicks_link_idx on public.affiliate_clicks(link_id,clicked_at desc);
create index affiliate_conversions_link_idx on public.affiliate_conversions(link_id,created_at desc);
alter table public.affiliate_campaigns enable row level security;
alter table public.affiliate_applications enable row level security;
alter table public.affiliate_links enable row level security;
alter table public.affiliate_clicks enable row level security;
alter table public.affiliate_conversions enable row level security;
create policy "Active affiliate campaigns are publicly visible" on public.affiliate_campaigns for select to anon,authenticated using(status='active' or owner_user_id=(select auth.uid()) or exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid())));
create policy "Business owners can create affiliate campaigns" on public.affiliate_campaigns for insert to authenticated with check(owner_user_id=(select auth.uid()) and exists(select 1 from public.businesses b where b.id=business_id and b.owner_user_id=(select auth.uid())) and (exists(select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role='business'::public.igm_role and ur.status='active'::public.igm_membership_status) or exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid()))) and status='pending_review');
create policy "Campaign owners can update their campaign details" on public.affiliate_campaigns for update to authenticated using(owner_user_id=(select auth.uid()) and status in ('pending_review','paused')) with check(owner_user_id=(select auth.uid()) and status in ('pending_review','paused'));
create policy "Affiliates and campaign owners can view applications" on public.affiliate_applications for select to authenticated using(affiliate_user_id=(select auth.uid()) or exists(select 1 from public.affiliate_campaigns c join public.businesses b on b.id=c.business_id where c.id=campaign_id and b.owner_user_id=(select auth.uid())) or exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid())));
create policy "Approved affiliates can apply to active campaigns" on public.affiliate_applications for insert to authenticated with check(affiliate_user_id=(select auth.uid()) and status='pending' and exists(select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role='affiliate'::public.igm_role and ur.status='active'::public.igm_membership_status) and exists(select 1 from public.affiliate_campaigns c where c.id=campaign_id and c.status='active' and (c.ends_at is null or c.ends_at>now()) and (c.starts_at is null or c.starts_at<=now())));
create policy "Affiliate and campaign owner can view tracking links" on public.affiliate_links for select to authenticated using(affiliate_user_id=(select auth.uid()) or exists(select 1 from public.affiliate_campaigns c join public.businesses b on b.id=c.business_id where c.id=campaign_id and b.owner_user_id=(select auth.uid())) or exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid())));
create policy "Affiliate and campaign owner can view click totals" on public.affiliate_clicks for select to authenticated using(exists(select 1 from public.affiliate_links l where l.id=link_id and l.affiliate_user_id=(select auth.uid())) or exists(select 1 from public.affiliate_links l join public.affiliate_campaigns c on c.id=l.campaign_id join public.businesses b on b.id=c.business_id where l.id=link_id and b.owner_user_id=(select auth.uid())) or exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid())));
create policy "Affiliate and business can view attributed conversions" on public.affiliate_conversions for select to authenticated using(exists(select 1 from public.affiliate_links l where l.id=link_id and l.affiliate_user_id=(select auth.uid())) or exists(select 1 from public.businesses b where b.id=business_id and b.owner_user_id=(select auth.uid())) or exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid())));
create policy "Business owners can submit conversions" on public.affiliate_conversions for insert to authenticated with check(submitted_by=(select auth.uid()) and status='pending' and exists(select 1 from public.businesses b where b.id=business_id and b.owner_user_id=(select auth.uid())) and exists(select 1 from public.affiliate_links l where l.id=link_id and l.campaign_id=campaign_id) and exists(select 1 from public.affiliate_campaigns c where c.id=campaign_id and c.business_id=business_id));
create or replace function public.review_affiliate_application(p_application_id uuid,p_action text) returns text language plpgsql security definer set search_path=public,pg_temp as $$
declare v_app public.affiliate_applications%rowtype; v_owner uuid; v_code text;
begin
 if p_action not in ('approve','reject') then raise exception 'Invalid review action'; end if;
 select a.* into v_app from public.affiliate_applications a where a.id=p_application_id for update;
 if not found then raise exception 'Application not found'; end if;
 select b.owner_user_id into v_owner from public.affiliate_campaigns c join public.businesses b on b.id=c.business_id where c.id=v_app.campaign_id;
 if v_owner<>(select auth.uid()) and not exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid())) then raise exception 'Only the campaign business owner can review this application'; end if;
 if v_app.status<>'pending' then raise exception 'This application has already been reviewed'; end if;
 update public.affiliate_applications set status=case when p_action='approve' then 'approved' else 'rejected' end,reviewed_by=(select auth.uid()),reviewed_at=now() where id=p_application_id;
 if p_action='approve' then v_code:=encode(gen_random_bytes(10),'hex'); insert into public.affiliate_links(application_id,campaign_id,affiliate_user_id,code) values(v_app.id,v_app.campaign_id,v_app.affiliate_user_id,v_code); return v_code; end if;
 return 'rejected';
end $$;
revoke all on function public.review_affiliate_application(uuid,text) from public,anon;
grant execute on function public.review_affiliate_application(uuid,text) to authenticated;
create or replace function public.record_affiliate_click(p_code text) returns text language plpgsql security definer set search_path=public,pg_temp as $$
declare v_link public.affiliate_links%rowtype; v_campaign public.affiliate_campaigns%rowtype;
begin
 select * into v_link from public.affiliate_links where code=p_code; if not found then raise exception 'Affiliate link not found'; end if;
 select * into v_campaign from public.affiliate_campaigns where id=v_link.campaign_id;
 if v_campaign.status<>'active' or (v_campaign.ends_at is not null and v_campaign.ends_at<=now()) or (v_campaign.starts_at is not null and v_campaign.starts_at>now()) then raise exception 'Campaign is not active'; end if;
 insert into public.affiliate_clicks(link_id) values(v_link.id); return v_campaign.destination_url;
end $$;
revoke all on function public.record_affiliate_click(text) from public;
grant execute on function public.record_affiliate_click(text) to anon,authenticated;
create or replace function public.owner_review_affiliate_campaign(p_campaign_id uuid,p_action text,p_reason text default null) returns text language plpgsql security definer set search_path=public,pg_temp as $$
declare v_campaign public.affiliate_campaigns%rowtype;
begin
 if not exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid())) then raise exception 'Platform owner access required'; end if;
 if p_action not in ('approve','reject') then raise exception 'Invalid review action'; end if;
 if p_action='reject' and nullif(trim(p_reason),'') is null then raise exception 'A rejection reason is required'; end if;
 select * into v_campaign from public.affiliate_campaigns where id=p_campaign_id for update; if not found then raise exception 'Campaign not found'; end if;
 if v_campaign.status<>'pending_review' then raise exception 'Campaign is not awaiting review'; end if;
 update public.affiliate_campaigns set status=case when p_action='approve' then 'active' else 'rejected' end,review_reason=case when p_action='reject' then left(trim(p_reason),300) else null end,reviewed_by=(select auth.uid()),reviewed_at=now(),updated_at=now() where id=p_campaign_id;
 return case when p_action='approve' then 'Campaign approved' else 'Campaign rejected' end;
end $$;
revoke all on function public.owner_review_affiliate_campaign(uuid,text,text) from public,anon;
grant execute on function public.owner_review_affiliate_campaign(uuid,text,text) to authenticated;
create or replace function public.review_affiliate_conversion(p_conversion_id uuid,p_action text,p_note text default null) returns text language plpgsql security definer set search_path=public,pg_temp as $$
declare v_conversion public.affiliate_conversions%rowtype; v_owner uuid;
begin
 if p_action not in ('approve','reject') then raise exception 'Invalid review action'; end if;
 select * into v_conversion from public.affiliate_conversions where id=p_conversion_id for update; if not found then raise exception 'Conversion not found'; end if;
 select owner_user_id into v_owner from public.businesses where id=v_conversion.business_id;
 if v_owner<>(select auth.uid()) and not exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid())) then raise exception 'Only the business owner can review this conversion'; end if;
 if v_conversion.status<>'pending' then raise exception 'Conversion has already been reviewed'; end if;
 update public.affiliate_conversions set status=case when p_action='approve' then 'approved' else 'rejected' end,review_note=left(coalesce(p_note,''),500),reviewed_by=(select auth.uid()),reviewed_at=now() where id=p_conversion_id;
 return 'Conversion '||case when p_action='approve' then 'approved' else 'rejected' end||'. This is a record only; no payout has been initiated.';
end $$;
revoke all on function public.review_affiliate_conversion(uuid,text,text) from public,anon;
grant execute on function public.review_affiliate_conversion(uuid,text,text) to authenticated;
