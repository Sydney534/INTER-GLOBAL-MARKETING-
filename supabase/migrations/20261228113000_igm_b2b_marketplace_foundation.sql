-- Phase 6: B2B marketplace foundation
alter table public.businesses
  add column if not exists industry text,
  add column if not exists city text,
  add column if not exists region text,
  add column if not exists business_address text,
  add column if not exists b2b_directory_visible boolean not null default true;

alter table public.marketplace_listings
  add column if not exists is_wholesale boolean not null default false,
  add column if not exists minimum_order_quantity integer,
  add column if not exists wholesale_price numeric(14,2),
  add column if not exists wholesale_unit text,
  add column if not exists lead_time_days integer;

alter table public.marketplace_listings
  add constraint marketplace_listings_wholesale_fields_check
  check (
    (is_wholesale = false)
    or (
      listing_type = 'product'
      and minimum_order_quantity is not null and minimum_order_quantity > 0
      and wholesale_price is not null and wholesale_price >= 0
    )
  );

create table if not exists public.b2b_enquiries (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  sender_business_id uuid not null references public.businesses(id) on delete cascade,
  sender_user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null check (char_length(trim(subject)) between 3 and 160),
  message text not null check (char_length(trim(message)) between 10 and 5000),
  status text not null default 'open' check (status in ('open','responded','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (business_id <> sender_business_id)
);
create index if not exists b2b_enquiries_business_idx on public.b2b_enquiries(business_id,created_at desc);
create index if not exists b2b_enquiries_sender_idx on public.b2b_enquiries(sender_business_id,created_at desc);

create table if not exists public.b2b_enquiry_messages (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.b2b_enquiries(id) on delete cascade,
  sender_user_id uuid not null references auth.users(id) on delete cascade,
  message text not null check (char_length(trim(message)) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index if not exists b2b_enquiry_messages_enquiry_idx on public.b2b_enquiry_messages(enquiry_id,created_at);

create table if not exists public.b2b_rfqs (
  id uuid primary key default gen_random_uuid(),
  buyer_business_id uuid not null references public.businesses(id) on delete cascade,
  created_by uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 3 and 180),
  description text not null check (char_length(trim(description)) between 10 and 8000),
  category text,
  quantity numeric(14,2) not null check (quantity > 0),
  unit text not null check (char_length(trim(unit)) between 1 and 40),
  target_price numeric(14,2),
  currency char(3),
  delivery_country char(2),
  delivery_city text,
  required_by date,
  status text not null default 'published' check (status in ('draft','published','awarded','closed','cancelled')),
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists b2b_rfqs_public_idx on public.b2b_rfqs(status,created_at desc);
create index if not exists b2b_rfqs_buyer_idx on public.b2b_rfqs(buyer_business_id,created_at desc);

create table if not exists public.b2b_rfq_offers (
  id uuid primary key default gen_random_uuid(),
  rfq_id uuid not null references public.b2b_rfqs(id) on delete cascade,
  supplier_business_id uuid not null references public.businesses(id) on delete cascade,
  submitted_by uuid not null references auth.users(id) on delete cascade,
  unit_price numeric(14,2) not null check (unit_price >= 0),
  currency char(3) not null,
  available_quantity numeric(14,2) not null check (available_quantity > 0),
  lead_time_days integer check (lead_time_days is null or lead_time_days >= 0),
  delivery_terms text,
  message text,
  status text not null default 'submitted' check (status in ('submitted','shortlisted','accepted','declined','withdrawn')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(rfq_id,supplier_business_id)
);
create index if not exists b2b_rfq_offers_supplier_idx on public.b2b_rfq_offers(supplier_business_id,created_at desc);

create table if not exists public.b2b_deals (
  id uuid primary key default gen_random_uuid(),
  buyer_business_id uuid not null references public.businesses(id) on delete cascade,
  supplier_business_id uuid not null references public.businesses(id) on delete cascade,
  listing_id uuid references public.marketplace_listings(id) on delete set null,
  rfq_offer_id uuid references public.b2b_rfq_offers(id) on delete set null,
  created_by uuid not null references auth.users(id) on delete cascade,
  quantity numeric(14,2) not null check (quantity > 0),
  unit text not null,
  unit_price numeric(14,2) not null check (unit_price >= 0),
  currency char(3) not null,
  delivery_terms text,
  notes text,
  status text not null default 'proposed' check (status in ('proposed','countered','accepted','declined','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (buyer_business_id <> supplier_business_id)
);
create index if not exists b2b_deals_buyer_idx on public.b2b_deals(buyer_business_id,created_at desc);
create index if not exists b2b_deals_supplier_idx on public.b2b_deals(supplier_business_id,created_at desc);

create table if not exists public.b2b_deal_messages (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references public.b2b_deals(id) on delete cascade,
  sender_user_id uuid not null references auth.users(id) on delete cascade,
  message text not null check (char_length(trim(message)) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index if not exists b2b_deal_messages_deal_idx on public.b2b_deal_messages(deal_id,created_at);

create table if not exists public.b2b_orders (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null unique references public.b2b_deals(id) on delete restrict,
  buyer_business_id uuid not null references public.businesses(id) on delete restrict,
  supplier_business_id uuid not null references public.businesses(id) on delete restrict,
  quantity numeric(14,2) not null check (quantity > 0),
  unit text not null,
  unit_price numeric(14,2) not null check (unit_price >= 0),
  currency char(3) not null,
  status text not null default 'confirmed' check (status in ('confirmed','processing','shipped','delivered','completed','cancelled','disputed')),
  shipping_carrier text,
  tracking_number text,
  tracking_url text,
  delivery_note text,
  shipped_at timestamptz,
  delivered_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists b2b_orders_buyer_idx on public.b2b_orders(buyer_business_id,created_at desc);
create index if not exists b2b_orders_supplier_idx on public.b2b_orders(supplier_business_id,created_at desc);

create table if not exists public.b2b_order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.b2b_orders(id) on delete cascade,
  actor_user_id uuid references auth.users(id) on delete set null,
  event_type text not null,
  note text,
  created_at timestamptz not null default now()
);
create index if not exists b2b_order_events_order_idx on public.b2b_order_events(order_id,created_at);

create table if not exists public.b2b_moderation_reviews (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references public.marketplace_listings(id) on delete cascade,
  report_type text not null,
  reason text not null,
  actor_user_id uuid references auth.users(id) on delete set null,
  action text not null check (action in ('reviewed','removed','restored','dismissed')),
  created_at timestamptz not null default now()
);

-- Business membership checks use authoritative ownership/membership rows, never user-editable metadata.
create or replace function public.igm_user_can_manage_business(p_business_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1 from public.businesses b
    where b.id = p_business_id and b.owner_user_id = (select auth.uid())
  ) or exists (
    select 1 from public.business_members bm
    where bm.business_id = p_business_id and bm.user_id = (select auth.uid())
  );
$$;

create or replace function public.igm_user_can_access_b2b_enquiry(p_enquiry_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1 from public.b2b_enquiries e
    where e.id = p_enquiry_id
      and (public.igm_user_can_manage_business(e.business_id)
        or public.igm_user_can_manage_business(e.sender_business_id))
  );
$$;

create or replace function public.igm_user_can_access_b2b_rfq(p_rfq_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1 from public.b2b_rfqs r
    where r.id = p_rfq_id and (
      r.status = 'published'
      or public.igm_user_can_manage_business(r.buyer_business_id)
    )
  );
$$;

create or replace function public.igm_user_can_access_b2b_deal(p_deal_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1 from public.b2b_deals d
    where d.id = p_deal_id and (
      public.igm_user_can_manage_business(d.buyer_business_id)
      or public.igm_user_can_manage_business(d.supplier_business_id)
    )
  );
$$;

alter table public.b2b_enquiries enable row level security;
alter table public.b2b_enquiry_messages enable row level security;
alter table public.b2b_rfqs enable row level security;
alter table public.b2b_rfq_offers enable row level security;
alter table public.b2b_deals enable row level security;
alter table public.b2b_deal_messages enable row level security;
alter table public.b2b_orders enable row level security;
alter table public.b2b_order_events enable row level security;
alter table public.b2b_moderation_reviews enable row level security;

drop policy if exists "B2B public business directory" on public.businesses;
create policy "B2B public business directory" on public.businesses for select to anon, authenticated
using (b2b_directory_visible and verification_status = 'verified');

drop policy if exists "B2B public wholesale listings" on public.marketplace_listings;
create policy "B2B public wholesale listings" on public.marketplace_listings for select to anon, authenticated
using (is_wholesale and status = 'active');

create policy "B2B participants read enquiries" on public.b2b_enquiries for select to authenticated
using (public.igm_user_can_manage_business(business_id) or public.igm_user_can_manage_business(sender_business_id));
create policy "B2B business members create enquiries" on public.b2b_enquiries for insert to authenticated
with check (
  sender_user_id = (select auth.uid())
  and public.igm_user_can_manage_business(sender_business_id)
  and not public.igm_user_can_manage_business(business_id)
);
create policy "B2B participants update enquiries" on public.b2b_enquiries for update to authenticated
using (public.igm_user_can_manage_business(business_id) or public.igm_user_can_manage_business(sender_business_id))
with check (public.igm_user_can_manage_business(business_id) or public.igm_user_can_manage_business(sender_business_id));

create policy "B2B participants read enquiry messages" on public.b2b_enquiry_messages for select to authenticated
using (public.igm_user_can_access_b2b_enquiry(enquiry_id));
create policy "B2B participants send enquiry messages" on public.b2b_enquiry_messages for insert to authenticated
with check (sender_user_id = (select auth.uid()) and public.igm_user_can_access_b2b_enquiry(enquiry_id));

create policy "B2B published RFQs and owners read" on public.b2b_rfqs for select to authenticated
using (status = 'published' or public.igm_user_can_manage_business(buyer_business_id));
create policy "B2B business members create RFQs" on public.b2b_rfqs for insert to authenticated
with check (created_by = (select auth.uid()) and public.igm_user_can_manage_business(buyer_business_id));
create policy "B2B RFQ owners update" on public.b2b_rfqs for update to authenticated
using (public.igm_user_can_manage_business(buyer_business_id))
with check (public.igm_user_can_manage_business(buyer_business_id));

create policy "B2B RFQ buyer and offer supplier read offers" on public.b2b_rfq_offers for select to authenticated
using (
  public.igm_user_can_manage_business(supplier_business_id)
  or exists (select 1 from public.b2b_rfqs r where r.id = rfq_id and public.igm_user_can_manage_business(r.buyer_business_id))
);
create policy "B2B suppliers submit offers" on public.b2b_rfq_offers for insert to authenticated
with check (
  submitted_by = (select auth.uid())
  and public.igm_user_can_manage_business(supplier_business_id)
  and exists (select 1 from public.b2b_rfqs r where r.id = rfq_id and r.status = 'published'
    and not public.igm_user_can_manage_business(r.buyer_business_id))
);
create policy "B2B suppliers update own offers" on public.b2b_rfq_offers for update to authenticated
using (public.igm_user_can_manage_business(supplier_business_id))
with check (public.igm_user_can_manage_business(supplier_business_id));

create policy "B2B deal participants read deals" on public.b2b_deals for select to authenticated
using (public.igm_user_can_manage_business(buyer_business_id) or public.igm_user_can_manage_business(supplier_business_id));
create policy "B2B business members create deals" on public.b2b_deals for insert to authenticated
with check (
  created_by = (select auth.uid())
  and public.igm_user_can_manage_business(buyer_business_id)
  and not public.igm_user_can_manage_business(supplier_business_id)
);
create policy "B2B deal participants update deals" on public.b2b_deals for update to authenticated
using (public.igm_user_can_manage_business(buyer_business_id) or public.igm_user_can_manage_business(supplier_business_id))
with check (public.igm_user_can_manage_business(buyer_business_id) or public.igm_user_can_manage_business(supplier_business_id));

create policy "B2B deal participants read messages" on public.b2b_deal_messages for select to authenticated
using (public.igm_user_can_access_b2b_deal(deal_id));
create policy "B2B deal participants send messages" on public.b2b_deal_messages for insert to authenticated
with check (sender_user_id = (select auth.uid()) and public.igm_user_can_access_b2b_deal(deal_id));

create policy "B2B order participants read orders" on public.b2b_orders for select to authenticated
using (public.igm_user_can_manage_business(buyer_business_id) or public.igm_user_can_manage_business(supplier_business_id));
create policy "B2B buyer creates order from accepted deal" on public.b2b_orders for insert to authenticated
with check (
  exists (select 1 from public.b2b_deals d where d.id = deal_id and d.status = 'accepted'
    and d.buyer_business_id = b2b_orders.buyer_business_id
    and d.supplier_business_id = b2b_orders.supplier_business_id
    and public.igm_user_can_manage_business(d.buyer_business_id))
);
create policy "B2B order participants update tracking" on public.b2b_orders for update to authenticated
using (public.igm_user_can_manage_business(buyer_business_id) or public.igm_user_can_manage_business(supplier_business_id))
with check (public.igm_user_can_manage_business(buyer_business_id) or public.igm_user_can_manage_business(supplier_business_id));

create policy "B2B order participants read events" on public.b2b_order_events for select to authenticated
using (exists (select 1 from public.b2b_orders o where o.id = order_id and
  (public.igm_user_can_manage_business(o.buyer_business_id) or public.igm_user_can_manage_business(o.supplier_business_id))));
create policy "B2B participants add order events" on public.b2b_order_events for insert to authenticated
with check (actor_user_id = (select auth.uid()) and exists (
  select 1 from public.b2b_orders o where o.id = order_id and
  (public.igm_user_can_manage_business(o.buyer_business_id) or public.igm_user_can_manage_business(o.supplier_business_id))
));

create policy "B2B owner reads moderation" on public.b2b_moderation_reviews for select to authenticated
using (exists (select 1 from public.platform_owners po where po.user_id = (select auth.uid())));
create policy "B2B owner inserts moderation" on public.b2b_moderation_reviews for insert to authenticated
with check (actor_user_id = (select auth.uid()) and exists (select 1 from public.platform_owners po where po.user_id = (select auth.uid())));

grant select on public.businesses to anon, authenticated;
grant select on public.marketplace_listings to anon, authenticated;
grant select, insert, update on public.b2b_enquiries to authenticated;
grant select, insert on public.b2b_enquiry_messages to authenticated;
grant select, insert, update on public.b2b_rfqs to authenticated;
grant select, insert, update on public.b2b_rfq_offers to authenticated;
grant select, insert, update on public.b2b_deals to authenticated;
grant select, insert on public.b2b_deal_messages to authenticated;
grant select, insert, update on public.b2b_orders to authenticated;
grant select, insert on public.b2b_order_events to authenticated;
grant select, insert on public.b2b_moderation_reviews to authenticated;
grant execute on function public.igm_user_can_manage_business(uuid) to authenticated;
grant execute on function public.igm_user_can_access_b2b_enquiry(uuid) to authenticated;
grant execute on function public.igm_user_can_access_b2b_rfq(uuid) to authenticated;
grant execute on function public.igm_user_can_access_b2b_deal(uuid) to authenticated;
