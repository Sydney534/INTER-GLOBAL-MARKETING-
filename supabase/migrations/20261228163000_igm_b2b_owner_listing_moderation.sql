create or replace function public.b2b_owner_review_listing(p_listing_id uuid,p_action text,p_reason text default null)
returns text language plpgsql security definer set search_path=public,pg_temp as $$
declare l public.marketplace_listings%rowtype; next_status public.igm_listing_status;
begin
 if not exists(select 1 from public.platform_owners where user_id=auth.uid()) then raise exception 'Platform owner access required'; end if;
 select * into l from public.marketplace_listings where id=p_listing_id and is_wholesale=true for update;
 if not found then raise exception 'Wholesale listing not found'; end if;
 if p_action='approve' then next_status:='active';
 elsif p_action='hold' then next_status:='paused';
 elsif p_action='remove' then next_status:='closed';
 elsif p_action='restore' then next_status:='active';
 else raise exception 'Unsupported listing action'; end if;
 update public.marketplace_listings set status=next_status,updated_at=now(),published_at=case when next_status='active' then coalesce(published_at,now()) else published_at end where id=l.id;
 insert into public.b2b_moderation_reviews(listing_id,report_type,reason,actor_user_id,action)
 values(l.id,'owner_listing_review',coalesce(p_reason,'Owner moderation action: '||p_action),auth.uid(),case when p_action='approve' or p_action='restore' then 'restored' when p_action='remove' then 'removed' else 'reviewed' end);
 return 'ok';
end $$;
grant execute on function public.b2b_owner_review_listing(uuid,text,text) to authenticated;
