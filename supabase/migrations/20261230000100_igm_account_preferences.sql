alter table public.profiles
  add column if not exists date_of_birth date,
  add column if not exists timezone text not null default 'Africa/Lagos',
  add column if not exists date_format text not null default 'DD/MM/YYYY',
  add column if not exists time_format text not null default '24-hour',
  add column if not exists number_format text not null default '1,234.56';

create table if not exists public.account_lifecycle_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  request_type text not null check (request_type in ('deactivation','deletion')),
  status text not null default 'pending' check (status in ('pending','approved','rejected','completed')),
  reason text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null
);

create index if not exists account_lifecycle_requests_user_created_idx
  on public.account_lifecycle_requests(user_id, created_at desc);

alter table public.account_lifecycle_requests enable row level security;

drop policy if exists "Users can view own account lifecycle requests" on public.account_lifecycle_requests;
create policy "Users can view own account lifecycle requests"
  on public.account_lifecycle_requests for select
  to authenticated using (auth.uid() = user_id);

drop policy if exists "Users can submit own account lifecycle requests" on public.account_lifecycle_requests;
create policy "Users can submit own account lifecycle requests"
  on public.account_lifecycle_requests for insert
  to authenticated with check (auth.uid() = user_id);

grant select, insert on public.account_lifecycle_requests to authenticated;
