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
  if coalesce(trim(p_tracking_url),'')<>'' and p_tracking_url !~ '^https?://' then raise exception 'Tracking URL must begin with http:// or https://'; end if;
  update public.b2b_orders set status='shipped',shipping_carrier=p_shipping_carrier,tracking_number=p_tracking_number,tracking_url=nullif(trim(p_tracking_url),''),delivery_note=p_note,shipped_at=now(),updated_at=now() where id=o.id;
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
