create table if not exists public.igm_app_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  feedback_type text not null default 'suggestion' check (feedback_type in ('suggestion','problem','praise','other')),
  feedback text not null check (char_length(feedback) between 8 and 1500),
  created_at timestamptz not null default now()
);

alter table public.igm_app_feedback enable row level security;

drop policy if exists "Members submit their own IGM feedback" on public.igm_app_feedback;
create policy "Members submit their own IGM feedback"
on public.igm_app_feedback for insert to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Members read their own IGM feedback" on public.igm_app_feedback;
create policy "Members read their own IGM feedback"
on public.igm_app_feedback for select to authenticated
using (auth.uid() = user_id);

drop policy if exists "Platform owners read IGM feedback" on public.igm_app_feedback;
create policy "Platform owners read IGM feedback"
on public.igm_app_feedback for select to authenticated
using (exists (select 1 from public.platform_owners po where po.user_id = auth.uid()));

grant select, insert on public.igm_app_feedback to authenticated;
