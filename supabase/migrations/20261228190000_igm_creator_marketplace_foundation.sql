create table if not exists public.creator_profiles (
 id uuid primary key default gen_random_uuid(), user_id uuid not null unique references auth.users(id) on delete cascade,
 username text not null unique, display_name text not null, headline text, bio text, niche text[] not null default '{}',
 country_code char(2), city text, website_url text, social_links jsonb not null default '{}'::jsonb,
 is_public boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 constraint creator_username_format check (username ~ '^[a-zA-Z0-9_]{3,30}$'),
 constraint creator_display_name_length check (char_length(display_name) between 2 and 80),
 constraint creator_bio_length check (bio is null or char_length(bio) <= 2000)
);
create table if not exists public.creator_portfolio_items (
 id uuid primary key default gen_random_uuid(), creator_user_id uuid not null references auth.users(id) on delete cascade,
 title text not null, description text, category text, project_url text, cover_image_url text,
 display_order integer not null default 0, is_public boolean not null default true, created_at timestamptz not null default now(),
 constraint creator_portfolio_title_length check (char_length(title) between 2 and 120)
);
create table if not exists public.creator_campaigns (
 id uuid primary key default gen_random_uuid(), business_id uuid not null references public.businesses(id) on delete cascade,
 created_by uuid not null references auth.users(id), title text not null, brief text not null,
 creator_categories text[] not null default '{}', target_countries text[] not null default '{}',
 deliverables text, application_deadline date, campaign_start date, campaign_end date,
 budget_min numeric(14,2), budget_max numeric(14,2), currency text not null default 'USD',
 compensation_notes text, status text not null default 'pending_review' check (status in ('pending_review','published','paused','rejected','completed','cancelled')),
 moderation_note text, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 constraint creator_campaign_title_length check (char_length(title) between 5 and 140),
 constraint creator_campaign_brief_length check (char_length(brief) between 20 and 10000),
 constraint creator_campaign_budget_valid check (budget_min is null or budget_max is null or budget_max >= budget_min)
);
create table if not exists public.creator_applications (
 id uuid primary key default gen_random_uuid(), campaign_id uuid not null references public.creator_campaigns(id) on delete cascade,
 creator_user_id uuid not null references auth.users(id) on delete cascade, pitch text not null, proposed_terms text,
 status text not null default 'submitted' check (status in ('submitted','shortlisted','accepted','declined','withdrawn')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(campaign_id, creator_user_id), constraint creator_application_pitch_length check (char_length(pitch) between 20 and 4000)
);
create table if not exists public.creator_deliverables (
 id uuid primary key default gen_random_uuid(), application_id uuid not null references public.creator_applications(id) on delete cascade,
 submitted_by uuid not null references auth.users(id), title text not null, description text, deliverable_url text,
 status text not null default 'submitted' check (status in ('submitted','revision_requested','approved')),
 review_note text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.creator_campaign_messages (
 id uuid primary key default gen_random_uuid(), application_id uuid not null references public.creator_applications(id) on delete cascade,
 sender_user_id uuid not null references auth.users(id) on delete cascade, body text not null, created_at timestamptz not null default now(),
 constraint creator_message_body_length check (char_length(body) between 1 and 5000)
);
create table if not exists public.creator_campaign_reports (
 id uuid primary key default gen_random_uuid(), campaign_id uuid not null references public.creator_campaigns(id) on delete cascade,
 reporter_user_id uuid not null references auth.users(id) on delete cascade, reason text not null, details text,
 status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
 reviewed_by uuid references auth.users(id), review_note text, created_at timestamptz not null default now(), reviewed_at timestamptz,
 constraint creator_report_reason_length check (char_length(reason) between 3 and 120)
);
create index if not exists creator_profiles_public_idx on public.creator_profiles(is_public, username);
create index if not exists creator_portfolio_creator_idx on public.creator_portfolio_items(creator_user_id, display_order);
create index if not exists creator_campaigns_status_created_idx on public.creator_campaigns(status, created_at desc);
create index if not exists creator_campaigns_business_idx on public.creator_campaigns(business_id, created_at desc);
create index if not exists creator_applications_campaign_idx on public.creator_applications(campaign_id, created_at desc);
create index if not exists creator_applications_creator_idx on public.creator_applications(creator_user_id, created_at desc);
create index if not exists creator_deliverables_application_idx on public.creator_deliverables(application_id, created_at desc);
create index if not exists creator_messages_application_idx on public.creator_campaign_messages(application_id, created_at);
create index if not exists creator_reports_status_idx on public.creator_campaign_reports(status, created_at desc);
alter table public.creator_profiles enable row level security;
alter table public.creator_portfolio_items enable row level security;
alter table public.creator_campaigns enable row level security;
alter table public.creator_applications enable row level security;
alter table public.creator_deliverables enable row level security;
alter table public.creator_campaign_messages enable row level security;
alter table public.creator_campaign_reports enable row level security;
create policy "Public creator profiles are viewable" on public.creator_profiles for select to anon, authenticated using (is_public or user_id=(select auth.uid()) or exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid())));
create policy "Users manage their creator profile" on public.creator_profiles for all to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));
create policy "Public creator portfolio is viewable" on public.creator_portfolio_items for select to anon, authenticated using ((is_public and exists(select 1 from public.creator_profiles cp where cp.user_id=creator_user_id and cp.is_public)) or creator_user_id=(select auth.uid()) or exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid())));
create policy "Creators manage their portfolio" on public.creator_portfolio_items for all to authenticated using (creator_user_id=(select auth.uid())) with check (creator_user_id=(select auth.uid()));
create policy "Published creator campaigns are public" on public.creator_campaigns for select to anon, authenticated using (status='published' or (auth.uid() is not null and public.igm_user_can_manage_business(business_id)) or exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid())));
create policy "Business managers create creator campaigns" on public.creator_campaigns for insert to authenticated with check (created_by=(select auth.uid()) and public.igm_user_can_manage_business(business_id));
create policy "Business managers update creator campaigns" on public.creator_campaigns for update to authenticated using (public.igm_user_can_manage_business(business_id)) with check (public.igm_user_can_manage_business(business_id));
create policy "Platform owners manage creator campaigns" on public.creator_campaigns for all to authenticated using (exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid()))) with check (exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid())));
create policy "Creators and campaign owners view applications" on public.creator_applications for select to authenticated using (creator_user_id=(select auth.uid()) or exists(select 1 from public.creator_campaigns c where c.id=campaign_id and public.igm_user_can_manage_business(c.business_id)) or exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid())));
create policy "Creators apply to published campaigns" on public.creator_applications for insert to authenticated with check (creator_user_id=(select auth.uid()) and exists(select 1 from public.creator_profiles cp where cp.user_id=(select auth.uid()) and cp.is_public) and exists(select 1 from public.creator_campaigns c where c.id=campaign_id and c.status='published'));
create policy "Creators or campaign owners update applications" on public.creator_applications for update to authenticated using (creator_user_id=(select auth.uid()) or exists(select 1 from public.creator_campaigns c where c.id=campaign_id and public.igm_user_can_manage_business(c.business_id)) or exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid()))) with check (creator_user_id=(select auth.uid()) or exists(select 1 from public.creator_campaigns c where c.id=campaign_id and public.igm_user_can_manage_business(c.business_id)) or exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid())));
create policy "Participants view creator deliverables" on public.creator_deliverables for select to authenticated using (exists(select 1 from public.creator_applications a join public.creator_campaigns c on c.id=a.campaign_id where a.id=application_id and (a.creator_user_id=(select auth.uid()) or public.igm_user_can_manage_business(c.business_id))) or exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid())));
create policy "Accepted creators submit deliverables" on public.creator_deliverables for insert to authenticated with check (submitted_by=(select auth.uid()) and exists(select 1 from public.creator_applications a where a.id=application_id and a.creator_user_id=(select auth.uid()) and a.status='accepted'));
create policy "Participants update deliverables" on public.creator_deliverables for update to authenticated using (exists(select 1 from public.creator_applications a join public.creator_campaigns c on c.id=a.campaign_id where a.id=application_id and (a.creator_user_id=(select auth.uid()) or public.igm_user_can_manage_business(c.business_id)))) with check (exists(select 1 from public.creator_applications a join public.creator_campaigns c on c.id=a.campaign_id where a.id=application_id and (a.creator_user_id=(select auth.uid()) or public.igm_user_can_manage_business(c.business_id))));
create policy "Participants view campaign messages" on public.creator_campaign_messages for select to authenticated using (exists(select 1 from public.creator_applications a join public.creator_campaigns c on c.id=a.campaign_id where a.id=application_id and (a.creator_user_id=(select auth.uid()) or public.igm_user_can_manage_business(c.business_id))) or exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid())));
create policy "Participants send campaign messages" on public.creator_campaign_messages for insert to authenticated with check (sender_user_id=(select auth.uid()) and exists(select 1 from public.creator_applications a join public.creator_campaigns c on c.id=a.campaign_id where a.id=application_id and (a.creator_user_id=(select auth.uid()) or public.igm_user_can_manage_business(c.business_id))));
create policy "Users create creator campaign reports" on public.creator_campaign_reports for insert to authenticated with check (reporter_user_id=(select auth.uid()) and exists(select 1 from public.creator_campaigns c where c.id=campaign_id and c.status='published'));
create policy "Reporters and owners view reports" on public.creator_campaign_reports for select to authenticated using (reporter_user_id=(select auth.uid()) or exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid())));
create policy "Platform owners review creator reports" on public.creator_campaign_reports for update to authenticated using (exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid()))) with check (exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid())));
grant select on public.creator_profiles, public.creator_portfolio_items, public.creator_campaigns to anon, authenticated;
grant insert, update, delete on public.creator_profiles, public.creator_portfolio_items to authenticated;
grant select, insert, update on public.creator_campaigns, public.creator_applications, public.creator_deliverables, public.creator_campaign_messages, public.creator_campaign_reports to authenticated;