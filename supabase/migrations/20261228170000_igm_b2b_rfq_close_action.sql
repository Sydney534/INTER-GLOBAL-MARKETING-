create or replace function public.b2b_close_rfq(p_rfq_id uuid)
returns text language plpgsql security definer set search_path=public,pg_temp as $$
declare r public.b2b_rfqs%rowtype;
begin
 select * into r from public.b2b_rfqs where id=p_rfq_id for update;
 if not found then raise exception 'RFQ not found'; end if;
 if not public.igm_user_can_manage_business(r.buyer_business_id) then raise exception 'Only the buying business can close this RFQ'; end if;
 if r.status<>'published' then raise exception 'This RFQ is no longer open'; end if;
 update public.b2b_rfqs set status='cancelled',updated_at=now() where id=r.id;
 return 'ok';
end $$;
grant execute on function public.b2b_close_rfq(uuid) to authenticated;
