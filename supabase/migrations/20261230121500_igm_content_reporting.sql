create table if not exists public.igm_content_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_user_id uuid not null references auth.users(id) on delete cascade,
  target_type text not null check (target_type in ('post','account')),
  target_id uuid not null,
  reason text not null check (reason in ('spam','harassment','hate','scam','inappropriate','other')),
  details text,
  status text not null default 'pending' check (status in ('pending','under_review','resolved','dismissed')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index if not exists igm_content_reports_status_created_idx
  on public.igm_content_reports(status, created_at desc);
create index if not exists igm_content_reports_target_idx
  on public.igm_content_reports(target_type, target_id);
alter table public.igm_content_reports enable row level security;
drop policy if exists "Members submit content reports" on public.igm_content_reports;
create policy "Members submit content reports" on public.igm_content_reports
  for insert to authenticated with check (reporter_user_id = (select auth.uid()));
drop policy if exists "Members view their own content reports" on public.igm_content_reports;
create policy "Members view their own content reports" on public.igm_content_reports
  for select to authenticated using (
    reporter_user_id = (select auth.uid())
    or exists (select 1 from public.platform_owners po where po.user_id = (select auth.uid()))
    or exists (select 1 from public.user_roles ur where ur.user_id = (select auth.uid()) and ur.role = 'admin'::public.igm_role and ur.status = 'active'::public.igm_membership_status)
  );
grant select, insert on public.igm_content_reports to authenticated;
