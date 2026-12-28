drop policy if exists "B2B suppliers submit offers" on public.b2b_rfq_offers;
create policy "B2B verified suppliers submit offers" on public.b2b_rfq_offers for insert to authenticated with check (
 submitted_by=(select auth.uid())
 and public.igm_user_can_manage_business(supplier_business_id)
 and exists(select 1 from public.businesses b where b.id=supplier_business_id and b.verification_status='verified' and b.b2b_directory_visible=true)
 and exists(select 1 from public.b2b_rfqs r where r.id=rfq_id and r.status='published' and not public.igm_user_can_manage_business(r.buyer_business_id))
);
create or replace function public.b2b_accept_offer(p_offer_id uuid)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare o public.b2b_rfq_offers%rowtype; r public.b2b_rfqs%rowtype; new_deal uuid;
begin
 select * into o from public.b2b_rfq_offers where id=p_offer_id for update;
 if not found then raise exception 'Offer not found'; end if;
 select * into r from public.b2b_rfqs where id=o.rfq_id for update;
 if not found or not public.igm_user_can_manage_business(r.buyer_business_id) then raise exception 'Only the buying business can accept this offer'; end if;
 if r.status <> 'published' then raise exception 'This RFQ is no longer open'; end if;
 if o.status not in ('submitted','shortlisted') then raise exception 'This offer cannot be accepted'; end if;
 if not exists(select 1 from public.businesses b where b.id=o.supplier_business_id and b.verification_status='verified' and b.b2b_directory_visible=true) then raise exception 'Supplier business is not verified for B2B'; end if;
 update public.b2b_rfq_offers set status='accepted',updated_at=now() where id=o.id;
 update public.b2b_rfqs set status='awarded',updated_at=now() where id=r.id;
 insert into public.b2b_deals(buyer_business_id,supplier_business_id,rfq_offer_id,created_by,quantity,unit,unit_price,currency,delivery_terms,notes,status)
 values(r.buyer_business_id,o.supplier_business_id,o.id,auth.uid(),r.quantity,r.unit,o.unit_price,o.currency,o.delivery_terms,o.message,'proposed')
 returning id into new_deal;
 return new_deal;
end $$;
grant execute on function public.b2b_accept_offer(uuid) to authenticated;
