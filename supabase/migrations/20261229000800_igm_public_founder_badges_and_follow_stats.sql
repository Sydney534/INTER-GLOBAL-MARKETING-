create or replace view public.public_member_platform_owners as select user_id from public.platform_owners;
grant select on public.public_member_platform_owners to anon, authenticated;
create or replace function public.get_igm_member_follow_stats(target_user_id uuid)
returns table(follower_count bigint, following_count bigint, is_following boolean)
language sql stable security definer set search_path=public
as $$
 select
 (select count(*) from public.igm_follows f where f.followed_user_id=target_user_id),
 (select count(*) from public.igm_follows f where f.follower_user_id=target_user_id),
 exists(select 1 from public.igm_follows f where f.follower_user_id=auth.uid() and f.followed_user_id=target_user_id);
$$;
grant execute on function public.get_igm_member_follow_stats(uuid) to anon, authenticated;