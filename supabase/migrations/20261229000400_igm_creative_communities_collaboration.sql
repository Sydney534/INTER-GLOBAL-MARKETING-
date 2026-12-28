create extension if not exists pgcrypto;

create table if not exists public.igm_creative_communities (
 id uuid primary key default gen_random_uuid(),
 name text not null check (char_length(name) between 3 and 80),
 slug text not null unique,
 description text not null default '' check (char_length(description) <= 2000),
 discipline text not null default 'General',
 created_by uuid not null references auth.users(id) on delete cascade,
 is_public boolean not null default true,
 created_at timestamptz not null default now()
);
create table if not exists public.igm_community_members (
 community_id uuid not null references public.igm_creative_communities(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 member_role text not null default 'member' check (member_role in ('owner','member')),
 joined_at timestamptz not null default now(),
 primary key (community_id,user_id)
);
create table if not exists public.igm_community_posts (
 id uuid primary key default gen_random_uuid(),
 community_id uuid not null references public.igm_creative_communities(id) on delete cascade,
 author_user_id uuid not null references auth.users(id) on delete cascade,
 title text not null check (char_length(title) between 3 and 140),
 body text not null check (char_length(body) between 1 and 5000),
 post_type text not null default 'discussion' check (post_type in ('discussion','showcase','question','resource')),
 created_at timestamptz not null default now()
);
create table if not exists public.igm_collaboration_calls (
 id uuid primary key default gen_random_uuid(),
 community_id uuid not null references public.igm_creative_communities(id) on delete cascade,
 created_by uuid not null references auth.users(id) on delete cascade,
 title text not null check (char_length(title) between 3 and 140),
 brief text not null check (char_length(brief) between 1 and 3000),
 skills_needed text not null default '',
 status text not null default 'open' check (status in ('open','closed')),
 created_at timestamptz not null default now()
);
create table if not exists public.igm_collaboration_interests (
 id uuid primary key default gen_random_uuid(),
 call_id uuid not null references public.igm_collaboration_calls(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 message text not null default '' check (char_length(message) <= 1200),
 created_at timestamptz not null default now(),
 unique(call_id,user_id)
);
create index if not exists igm_communities_created_idx on public.igm_creative_communities(created_at desc);
create index if not exists igm_community_posts_idx on public.igm_community_posts(community_id,created_at desc);
create index if not exists igm_collab_calls_idx on public.igm_collaboration_calls(community_id,status,created_at desc);

alter table public.igm_creative_communities enable row level security;
alter table public.igm_community_members enable row level security;
alter table public.igm_community_posts enable row level security;
alter table public.igm_collaboration_calls enable row level security;
alter table public.igm_collaboration_interests enable row level security;

drop policy if exists "Public communities readable" on public.igm_creative_communities;
create policy "Public communities readable" on public.igm_creative_communities for select using (is_public or created_by=auth.uid());
drop policy if exists "Members can create communities" on public.igm_creative_communities;
create policy "Members can create communities" on public.igm_creative_communities for insert with check (created_by=auth.uid());
drop policy if exists "Owners manage communities" on public.igm_creative_communities;
create policy "Owners manage communities" on public.igm_creative_communities for update using (created_by=auth.uid()) with check (created_by=auth.uid());
drop policy if exists "Community membership readable" on public.igm_community_members;
create policy "Community membership readable" on public.igm_community_members for select using (true);
drop policy if exists "Users join as members" on public.igm_community_members;
create policy "Users join as members" on public.igm_community_members for insert with check (user_id=auth.uid() and member_role='member');
drop policy if exists "Community creators register as owners" on public.igm_community_members;
create policy "Community creators register as owners" on public.igm_community_members for insert with check (user_id=auth.uid() and member_role='owner' and exists(select 1 from public.igm_creative_communities c where c.id=community_id and c.created_by=auth.uid()));
drop policy if exists "Users leave or owners manage membership" on public.igm_community_members;
create policy "Users leave or owners manage membership" on public.igm_community_members for delete using (user_id=auth.uid() or exists(select 1 from public.igm_creative_communities c where c.id=community_id and c.created_by=auth.uid()));
drop policy if exists "Community posts visible" on public.igm_community_posts;
create policy "Community posts visible" on public.igm_community_posts for select using (exists(select 1 from public.igm_creative_communities c where c.id=community_id and c.is_public));
drop policy if exists "Members publish community posts" on public.igm_community_posts;
create policy "Members publish community posts" on public.igm_community_posts for insert with check (author_user_id=auth.uid() and exists(select 1 from public.igm_community_members m where m.community_id=community_id and m.user_id=auth.uid()));
drop policy if exists "Authors manage their posts" on public.igm_community_posts;
create policy "Authors manage their posts" on public.igm_community_posts for delete using (author_user_id=auth.uid());
drop policy if exists "Open collaboration calls readable" on public.igm_collaboration_calls;
create policy "Open collaboration calls readable" on public.igm_collaboration_calls for select using (status='open' or created_by=auth.uid());
drop policy if exists "Members create collaboration calls" on public.igm_collaboration_calls;
create policy "Members create collaboration calls" on public.igm_collaboration_calls for insert with check (created_by=auth.uid() and exists(select 1 from public.igm_community_members m where m.community_id=community_id and m.user_id=auth.uid()));
drop policy if exists "Owners manage collaboration calls" on public.igm_collaboration_calls;
create policy "Owners manage collaboration calls" on public.igm_collaboration_calls for update using (created_by=auth.uid()) with check (created_by=auth.uid());
drop policy if exists "Collaboration interests visible to involved parties" on public.igm_collaboration_interests;
create policy "Collaboration interests visible to involved parties" on public.igm_collaboration_interests for select using (user_id=auth.uid() or exists(select 1 from public.igm_collaboration_calls c where c.id=call_id and c.created_by=auth.uid()));
drop policy if exists "Members express collaboration interest" on public.igm_collaboration_interests;
create policy "Members express collaboration interest" on public.igm_collaboration_interests for insert with check (user_id=auth.uid() and exists(select 1 from public.igm_collaboration_calls c join public.igm_community_members m on m.community_id=c.community_id where c.id=call_id and c.status='open' and m.user_id=auth.uid()));
drop policy if exists "Users withdraw interest" on public.igm_collaboration_interests;
create policy "Users withdraw interest" on public.igm_collaboration_interests for delete using (user_id=auth.uid());
