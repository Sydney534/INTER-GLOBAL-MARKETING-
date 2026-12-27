-- Phase 3: physical product shipment tracking and buyer delivery confirmation
alter table public.marketplace_orders
  add column if not exists shipping_carrier text,
  add column if not exists tracking_number text,
  add column if not exists tracking_url text,
  add column if not exists shipped_at timestamptz,
  add column if not exists delivered_at timestamptz,
  add column if not exists delivery_note text;

alter table public.marketplace_orders
  drop constraint if exists marketplace_orders_tracking_url_check,
  add constraint marketplace_orders_tracking_url_check
    check (tracking_url is null or tracking_url ~ '^https://'),
  drop constraint if exists marketplace_orders_delivery_note_length_check,
  add constraint marketplace_orders_delivery_note_length_check
    check (delivery_note is null or char_length(delivery_note) <= 500),
  drop constraint if exists marketplace_orders_shipping_carrier_length_check,
  add constraint marketplace_orders_shipping_carrier_length_check
    check (shipping_carrier is null or char_length(shipping_carrier) <= 100),
  drop constraint if exists marketplace_orders_tracking_number_length_check,
  add constraint marketplace_orders_tracking_number_length_check
    check (tracking_number is null or char_length(tracking_number) <= 120);

create or replace function public.add_marketplace_shipment(
  p_order_id uuid,
  p_shipping_carrier text,
  p_tracking_number text,
  p_tracking_url text default null,
  p_delivery_note text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.marketplace_orders%rowtype;
  v_listing public.marketplace_listings%rowtype;
begin
  if (select auth.uid()) is null then raise exception 'Sign in to update shipment details.'; end if;
  select * into v_order from public.marketplace_orders where id = p_order_id for update;
  if not found then raise exception 'Order not found.'; end if;
  if v_order.seller_user_id <> (select auth.uid()) then raise exception 'Only the seller can add shipment details.'; end if;
  if v_order.status <> 'processing' or v_order.shipped_at is not null then raise exception 'This order is not ready for shipment details.'; end if;
  select * into v_listing from public.marketplace_listings where id = v_order.listing_id;
  if not found or v_listing.listing_type <> 'product' then raise exception 'Shipment tracking is available for physical products only.'; end if;
  if nullif(btrim(p_shipping_carrier), '') is null or char_length(p_shipping_carrier) > 100 then raise exception 'Enter a valid delivery carrier.'; end if;
  if nullif(btrim(p_tracking_number), '') is null or char_length(p_tracking_number) > 120 then raise exception 'Enter a valid tracking number.'; end if;
  if p_tracking_url is not null and (char_length(p_tracking_url) > 2000 or p_tracking_url !~ '^https://') then raise exception 'Tracking links must use HTTPS.'; end if;
  if p_delivery_note is not null and char_length(p_delivery_note) > 500 then raise exception 'Delivery notes must be 500 characters or fewer.'; end if;
  update public.marketplace_orders
    set shipping_carrier = btrim(p_shipping_carrier), tracking_number = btrim(p_tracking_number),
        tracking_url = nullif(btrim(p_tracking_url), ''), delivery_note = nullif(btrim(p_delivery_note), ''),
        shipped_at = now(), updated_at = now()
    where id = p_order_id;
end;
$$;

create or replace function public.confirm_marketplace_delivery(p_order_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.marketplace_orders%rowtype;
  v_listing public.marketplace_listings%rowtype;
begin
  if (select auth.uid()) is null then raise exception 'Sign in to confirm delivery.'; end if;
  select * into v_order from public.marketplace_orders where id = p_order_id for update;
  if not found then raise exception 'Order not found.'; end if;
  if v_order.buyer_user_id <> (select auth.uid()) then raise exception 'Only the buyer can confirm delivery.'; end if;
  if v_order.status <> 'processing' or v_order.shipped_at is null then raise exception 'The seller must add shipment details before delivery can be confirmed.'; end if;
  select * into v_listing from public.marketplace_listings where id = v_order.listing_id;
  if not found or v_listing.listing_type <> 'product' then raise exception 'Delivery confirmation is available for physical products only.'; end if;
  update public.marketplace_orders set status = 'completed', delivered_at = now(), updated_at = now() where id = p_order_id;
  return 'completed';
end;
$$;

revoke all on function public.add_marketplace_shipment(uuid,text,text,text,text) from public, anon;
grant execute on function public.add_marketplace_shipment(uuid,text,text,text,text) to authenticated;
revoke all on function public.confirm_marketplace_delivery(uuid) from public, anon;
grant execute on function public.confirm_marketplace_delivery(uuid) to authenticated;

 
-- Prevent a seller from completing a physical product order before buyer delivery confirmation.
create or replace function public.guard_physical_order_completion()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_listing_type text;
begin
  if new.status = 'completed' and old.status <> 'completed' then
    select l.listing_type::text into v_listing_type
      from public.marketplace_listings l where l.id = new.listing_id;
    if v_listing_type = 'product' and new.delivered_at is null then
      raise exception 'A physical product order can be completed only after the buyer confirms delivery.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists marketplace_order_completion_guard on public.marketplace_orders;
create trigger marketplace_order_completion_guard
before update of status on public.marketplace_orders
for each row execute function public.guard_physical_order_completion();
