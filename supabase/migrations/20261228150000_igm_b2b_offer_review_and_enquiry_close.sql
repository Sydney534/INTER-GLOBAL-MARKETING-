create or replace function public.b2b_review_offer(p_offer_id uuid,p_action text)
returns text language plpgsql security definer set search_path=public,pg_temp as $$
declare o public.b2b_rfq_offers%rowtype; r public.b2b_rfqs%rowtype;
begin
 select * into o from public.b2b_rfq_offers where id=p_offer_id for update;
 if not found then raise exception 'Offer not found'; end if;
 select * into r from public.b2b_rfqs where id=o.rfq_id;
 if not found or not public.igm_user_can_manage_business(r.buyer_business_id) then raise exception 'Only the buyer can review supplier offers'; end if;
 if r.status<>'published' then raise exception 'This RFQ is no longer open'; end if;
 if p_action not in ('shortlisted','declined') then raise exception 'Unsupported offer action'; end if;
 if o.status not in ('submitted','shortlisted') then raise exception 'This offer can no longer be reviewed'; end if;
 update public.b2b_rfq_offers set status=p_action,updated_at=now() where id=o.id;
 return 'ok';
end $$;
grant execute on function public.b2b_review_offer(uuid,text) to authenticated;

create or replace function public.b2b_close_enquiry(p_enquiry_id uuid)
returns text language plpgsql security definer set search_path=public,pg_temp as $$
declare e public.b2b_enquiries%rowtype;
begin
 select * into e from public.b2b_enquiries where id=p_enquiry_id for update;
 if not found then raise exception 'Enquiry not found'; end if;
 if not (public.igm_user_can_manage_business(e.business_id) or public.igm_user_can_manage_business(e.sender_business_id)) then raise exception 'Not an enquiry participant'; end if;
 update public.b2b_enquiries set status='closed',updated_at=now() where id=e.id;
 return 'ok';
end $$;
grant execute on function public.b2b_close_enquiry(uuid) to authenticated;
