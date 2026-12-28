create table if not exists public.igm_saved_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  post_id uuid not null references public.igm_posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, post_id)
);
create index if not exists igm_saved_posts_user_created_idx
  on public.igm_saved_posts(user_id, created_at desc);
alter table public.igm_saved_posts enable row level security;
drop policy if exists "Members can view their saved posts" on public.igm_saved_posts;
create policy "Members can view their saved posts"
  on public.igm_saved_posts for select to authenticated
  using (user_id = auth.uid());
drop policy if exists "Members can save posts" on public.igm_saved_posts;
create policy "Members can save posts"
  on public.igm_saved_posts for insert to authenticated
  with check (user_id = auth.uid());
drop policy if exists "Members can unsave posts" on public.igm_saved_posts;
create policy "Members can unsave posts"
  on public.igm_saved_posts for delete to authenticated
  using (user_id = auth.uid());
grant select, insert, delete on public.igm_saved_posts to authenticated;
