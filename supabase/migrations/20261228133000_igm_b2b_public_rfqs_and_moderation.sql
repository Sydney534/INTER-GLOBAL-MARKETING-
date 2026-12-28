-- Public read access for published procurement requests
drop policy if exists "B2B published RFQs public read" on public.b2b_rfqs;
create policy "B2B published RFQs public read" on public.b2b_rfqs for select to anon,authenticated using (status='published' or public.igm_user_can_manage_business(buyer_business_id));
grant select on public.b2b_rfqs to anon,authenticated;

create or replace function public.b2b_owner_review_report(p_report_id uuid,p_action text,p_note text default null)
returns text language plpgsql security definer set search_path=public,pg_temp as $$
declare r public.b2b_reports%rowtype;
begin
 if not exists(select 1 from public.platform_owners where user_id=auth.uid()) then raise exception 'Platform owner access required'; end if;
 select * into r from public.b2b_reports where id=p_report_id for update;
 if not found then raise exception 'Report not found'; end if;
 if p_action not in ('reviewing','resolved','dismissed') then raise exception 'Unsupported moderation action'; end if;
 update public.b2b_reports set status=p_action where id=r.id;
 if r.listing_id is not null and p_action='resolved' then update public.marketplace_listings set status='paused' where id=r.listing_id; end if;
 if r.rfq_id is not null and p_action='resolved' then update public.b2b_rfqs set status='closed',updated_at=now() where id=r.rfq_id; end if;
 if r.business_id is not null and p_action='resolved' then update public.businesses set b2b_directory_visible=false,updated_at=now() where id=r.business_id; end if;
 insert into public.b2b_moderation_reviews(listing_id,report_type,reason,actor_user_id,action)
 values(r.listing_id,case when r.business_id is not null then 'business_report' when r.rfq_id is not null then 'rfq_report' else 'listing_report' end,coalesce(p_note,r.reason),auth.uid(),case when p_action='resolved' then 'removed' when p_action='dismissed' then 'dismissed' else 'reviewed' end);
 return 'ok';
end $$;
grant execute on function public.b2b_owner_review_report(uuid,text,text) to authenticated;
