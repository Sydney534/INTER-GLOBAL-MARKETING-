drop policy if exists "Business managers update creator campaigns" on public.creator_campaigns;
drop policy if exists "Creators or campaign owners update applications" on public.creator_applications;
drop policy if exists "Participants update deliverables" on public.creator_deliverables;
create policy "Business managers review creator deliverables" on public.creator_deliverables for update to authenticated using (exists(select 1 from public.creator_applications a join public.creator_campaigns c on c.id=a.campaign_id where a.id=application_id and public.igm_user_can_manage_business(c.business_id))) with check (exists(select 1 from public.creator_applications a join public.creator_campaigns c on c.id=a.campaign_id where a.id=application_id and public.igm_user_can_manage_business(c.business_id)));
create or replace function public.review_creator_application(p_application_id uuid,p_action text)
returns text language plpgsql security definer set search_path='' as $$
declare v_business_id uuid;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if p_action not in ('shortlisted','accepted','declined') then raise exception 'Invalid application action'; end if;
 select c.business_id into v_business_id from public.creator_applications a join public.creator_campaigns c on c.id=a.campaign_id where a.id=p_application_id;
 if v_business_id is null or not public.igm_user_can_manage_business(v_business_id) then raise exception 'You cannot review this application'; end if;
 update public.creator_applications set status=p_action,updated_at=now() where id=p_application_id;
 return p_action;
end; $$;
revoke all on function public.review_creator_application(uuid,text) from public;
grant execute on function public.review_creator_application(uuid,text) to authenticated;
create or replace function public.review_creator_deliverable(p_deliverable_id uuid,p_action text,p_note text default null)
returns text language plpgsql security definer set search_path='' as $$
declare v_business_id uuid;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if p_action not in ('approved','revision_requested') then raise exception 'Invalid deliverable action'; end if;
 select c.business_id into v_business_id from public.creator_deliverables d join public.creator_applications a on a.id=d.application_id join public.creator_campaigns c on c.id=a.campaign_id where d.id=p_deliverable_id;
 if v_business_id is null or not public.igm_user_can_manage_business(v_business_id) then raise exception 'You cannot review this deliverable'; end if;
 update public.creator_deliverables set status=p_action,review_note=left(coalesce(p_note,''),1500),updated_at=now() where id=p_deliverable_id;
 return p_action;
end; $$;
revoke all on function public.review_creator_deliverable(uuid,text,text) from public;
grant execute on function public.review_creator_deliverable(uuid,text,text) to authenticated;