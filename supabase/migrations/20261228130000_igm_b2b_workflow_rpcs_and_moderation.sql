-- Phase 6 completion: guarded B2B workflow actions and moderation
create table if not exists public.b2b_reports (
 id uuid primary key default gen_random_uuid(),
 reporter_user_id uuid not null references auth.users(id) on delete cascade,
 business_id uuid references public.businesses(id) on delete cascade,
 listing_id uuid references public.marketplace_listings(id) on delete cascade,
 rfq_id uuid references public.b2b_rfqs(id) on delete cascade,
 reason text not null check (char_length(trim(reason)) between 5 and 1200),
 status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
 created_at timestamptz not null default now(),
 check (num_nonnulls(business_id,listing_id,rfq_id)=1)
);
alter table public.b2b_reports enable row level security;
create policy "Users create B2B reports" on public.b2b_reports for insert to authenticated with check (reporter_user_id=(select auth.uid()));
create policy "Reporters and owners read B2B reports" on public.b2b_reports for select to authenticated using (
 reporter_user_id=(select auth.uid()) or exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid()))
);
grant select,insert on public.b2b_reports to authenticated;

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
 update public.b2b_rfq_offers set status='accepted',updated_at=now() where id=o.id;
 update public.b2b_rfqs set status='awarded',updated_at=now() where id=r.id;
 insert into public.b2b_deals(buyer_business_id,supplier_business_id,rfq_offer_id,created_by,quantity,unit,unit_price,currency,delivery_terms,notes,status)
 values(r.buyer_business_id,o.supplier_business_id,o.submitted_by,r.quantity,r.unit,o.unit_price,o.currency,o.delivery_terms,o.message,'proposed')
 returning id into new_deal;
 return new_deal;
end $$;
grant execute on function public.b2b_accept_offer(uuid) to authenticated;

create or replace function public.b2b_respond_deal(
 p_deal_id uuid,p_action text,p_quantity numeric default null,p_unit_price numeric default null,
 p_currency text default null,p_delivery_terms text default null,p_notes text default null
) returns text language plpgsql security definer set search_path=public,pg_temp as $$
declare d public.b2b_deals%rowtype; is_buyer boolean; is_supplier boolean;
begin
 select * into d from public.b2b_deals where id=p_deal_id for update;
 if not found then raise exception 'Deal not found'; end if;
 is_buyer:=public.igm_user_can_manage_business(d.buyer_business_id);
 is_supplier:=public.igm_user_can_manage_business(d.supplier_business_id);
 if not (is_buyer or is_supplier) then raise exception 'Not a deal participant'; end if;
 if p_action='counter' then
   if p_quantity is null or p_quantity<=0 or p_unit_price is null or p_unit_price<0 or coalesce(trim(p_currency),'')='' then raise exception 'Enter valid counter-offer terms'; end if;
   update public.b2b_deals set quantity=p_quantity,unit_price=p_unit_price,currency=upper(left(p_currency,3)),delivery_terms=coalesce(p_delivery_terms,delivery_terms),notes=coalesce(p_notes,notes),status='countered',updated_at=now() where id=p_deal_id;
 elsif p_action='accept' then
   if d.status not in ('proposed','countered') then raise exception 'This deal cannot be accepted'; end if;
   update public.b2b_deals set status='accepted',updated_at=now() where id=p_deal_id;
 elsif p_action='decline' then
   update public.b2b_deals set status='declined',updated_at=now() where id=p_deal_id;
 elsif p_action='cancel' then
   if not is_buyer then raise exception 'Only the buyer can cancel this deal'; end if;
   update public.b2b_deals set status='cancelled',updated_at=now() where id=p_deal_id;
 else raise exception 'Unsupported deal action'; end if;
 return 'ok';
end $$;
grant execute on function public.b2b_respond_deal(uuid,text,numeric,numeric,text,text,text) to authenticated;

create or replace function public.b2b_create_order_from_deal(p_deal_id uuid)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare d public.b2b_deals%rowtype; new_order uuid;
begin
 select * into d from public.b2b_deals where id=p_deal_id for update;
 if not found or not public.igm_user_can_manage_business(d.buyer_business_id) then raise exception 'Only the buyer can create this order'; end if;
 if d.status<>'accepted' then raise exception 'The deal must be accepted first'; end if;
 insert into public.b2b_orders(deal_id,buyer_business_id,supplier_business_id,quantity,unit,unit_price,currency)
 values(d.id,d.buyer_business_id,d.supplier_business_id,d.quantity,d.unit,d.unit_price,d.currency)
 on conflict(deal_id) do update set deal_id=excluded.deal_id
 returning id into new_order;
 insert into public.b2b_order_events(order_id,actor_user_id,event_type,note) values(new_order,auth.uid(),'order_confirmed','Order created from accepted B2B deal');
 return new_order;
end $$;
grant execute on function public.b2b_create_order_from_deal(uuid) to authenticated;

create or replace function public.b2b_update_order_status(
 p_order_id uuid,p_status text,p_shipping_carrier text default null,p_tracking_number text default null,
 p_tracking_url text default null,p_note text default null
) returns text language plpgsql security definer set search_path=public,pg_temp as $$
declare o public.b2b_orders%rowtype; buyer boolean; supplier boolean;
begin
 select * into o from public.b2b_orders where id=p_order_id for update;
 if not found then raise exception 'Order not found'; end if;
 buyer:=public.igm_user_can_manage_business(o.buyer_business_id);
 supplier:=public.igm_user_can_manage_business(o.supplier_business_id);
 if not (buyer or supplier) then raise exception 'Not an order participant'; end if;
 if p_status='processing' then
  if not supplier or o.status not in ('confirmed','processing') then raise exception 'Only the supplier can process this order'; end if;
  update public.b2b_orders set status='processing',updated_at=now() where id=o.id;
 elsif p_status='shipped' then
  if not supplier or o.status not in ('confirmed','processing') then raise exception 'Only the supplier can ship this order'; end if;
  if coalesce(trim(p_tracking_number),'')='' then raise exception 'Tracking number is required'; end if;
  update public.b2b_orders set status='shipped',shipping_carrier=p_shipping_carrier,tracking_number=p_tracking_number,tracking_url=p_tracking_url,delivery_note=p_note,shipped_at=now(),updated_at=now() where id=o.id;
 elsif p_status='delivered' then
  if not buyer or o.status<>'shipped' then raise exception 'Only the buyer can confirm delivery after shipment'; end if;
  update public.b2b_orders set status='delivered',delivered_at=now(),delivery_note=p_note,updated_at=now() where id=o.id;
 elsif p_status='completed' then
  if not buyer or o.status<>'delivered' then raise exception 'Confirm delivery before completing the order'; end if;
  update public.b2b_orders set status='completed',completed_at=now(),updated_at=now() where id=o.id;
 elsif p_status='disputed' then
  update public.b2b_orders set status='disputed',delivery_note=p_note,updated_at=now() where id=o.id;
 else raise exception 'Unsupported order status'; end if;
 insert into public.b2b_order_events(order_id,actor_user_id,event_type,note) values(o.id,auth.uid(),p_status,p_note);
 return 'ok';
end $$;
grant execute on function public.b2b_update_order_status(uuid,text,text,text,text,text) to authenticated;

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
 insert into public.b2b_moderation_reviews(listing_id,report_type,reason,actor_user_id,action)
 values(r.listing_id,'user_report',coalesce(p_note,r.reason),auth.uid(),case when p_action='resolved' then 'removed' when p_action='dismissed' then 'dismissed' else 'reviewed' end);
 return 'ok';
end $$;
grant execute on function public.b2b_owner_review_report(uuid,text,text) to authenticated;

drop policy if exists "B2B deal participants update deals" on public.b2b_deals;
drop policy if exists "B2B order participants update tracking" on public.b2b_orders;
drop policy if exists "B2B RFQ owners update" on public.b2b_rfqs;
drop policy if exists "B2B suppliers update own offers" on public.b2b_rfq_offers;
drop policy if exists "B2B participants update enquiries" on public.b2b_enquiries;
