-- IGM Phase 9: Service Bookings
create table if not exists public.igm_service_bookings (
 id uuid primary key default gen_random_uuid(),
 listing_id uuid not null references public.marketplace_listings(id) on delete cascade,
 provider_user_id uuid not null references auth.users(id) on delete cascade,
 customer_user_id uuid not null references auth.users(id) on delete cascade,
 requested_start_at timestamptz not null,
 requested_end_at timestamptz not null,
 proposed_start_at timestamptz,
 timezone text not null default 'UTC' check(char_length(timezone) between 1 and 80),
 service_mode text not null default 'remote' check(service_mode in ('remote','onsite','customer_location')),
 location_text text check(location_text is null or char_length(location_text)<=300),
 customer_note text not null default '' check(char_length(customer_note)<=2000),
 status text not null default 'pending' check(status in ('pending','accepted','declined','reschedule_proposed','completed','cancelled')),
 price_amount numeric(14,2),
 currency char(3),
 completed_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint igm_service_booking_time_valid check(requested_end_at>requested_start_at and requested_end_at-requested_start_at<=interval '12 hours'),
 constraint igm_service_booking_future check(requested_start_at>created_at-interval '1 minute'),
 constraint igm_service_booking_different_users check(provider_user_id<>customer_user_id)
);
create index if not exists igm_service_bookings_provider_idx on public.igm_service_bookings(provider_user_id,status,requested_start_at);
create index if not exists igm_service_bookings_customer_idx on public.igm_service_bookings(customer_user_id,status,requested_start_at);
create table if not exists public.igm_service_booking_messages (
 id uuid primary key default gen_random_uuid(),
 booking_id uuid not null references public.igm_service_bookings(id) on delete cascade,
 sender_user_id uuid not null references auth.users(id) on delete cascade,
 body text not null check(char_length(trim(body)) between 1 and 3000),
 created_at timestamptz not null default now()
);
create index if not exists igm_service_booking_messages_booking_idx on public.igm_service_booking_messages(booking_id,created_at);
create table if not exists public.igm_service_reviews (
 id uuid primary key default gen_random_uuid(),
 booking_id uuid not null unique references public.igm_service_bookings(id) on delete cascade,
 listing_id uuid not null references public.marketplace_listings(id) on delete cascade,
 provider_user_id uuid not null references auth.users(id) on delete cascade,
 customer_user_id uuid not null references auth.users(id) on delete cascade,
 rating integer not null check(rating between 1 and 5),
 review_text text not null check(char_length(trim(review_text)) between 5 and 2000),
 created_at timestamptz not null default now()
);
create index if not exists igm_service_reviews_listing_idx on public.igm_service_reviews(listing_id,created_at desc);
alter table public.igm_service_bookings enable row level security;
drop policy if exists "Customers request service bookings" on public.igm_service_bookings;
alter table public.igm_service_booking_messages enable row level security;
alter table public.igm_service_reviews enable row level security;
revoke all on public.igm_service_bookings,public.igm_service_booking_messages,public.igm_service_reviews from anon,authenticated;
grant select on public.igm_service_bookings to authenticated;
grant select,insert on public.igm_service_booking_messages to authenticated;
grant select,insert on public.igm_service_reviews to authenticated;
grant select on public.igm_service_reviews to anon;
drop policy if exists "Participants view service bookings" on public.igm_service_bookings;
create policy "Participants view service bookings" on public.igm_service_bookings for select to authenticated using(customer_user_id=(select auth.uid()) or provider_user_id=(select auth.uid()));
drop policy if exists "Booking participants read messages" on public.igm_service_booking_messages;
create policy "Booking participants read messages" on public.igm_service_booking_messages for select to authenticated using(exists(select 1 from public.igm_service_bookings b where b.id=booking_id and (b.customer_user_id=(select auth.uid()) or b.provider_user_id=(select auth.uid()))));
drop policy if exists "Booking participants send messages" on public.igm_service_booking_messages;
create policy "Booking participants send messages" on public.igm_service_booking_messages for insert to authenticated with check(sender_user_id=(select auth.uid()) and exists(select 1 from public.igm_service_bookings b where b.id=booking_id and (b.customer_user_id=(select auth.uid()) or b.provider_user_id=(select auth.uid())) and b.status not in ('declined','cancelled')));
drop policy if exists "Completed service reviews are public" on public.igm_service_reviews;
create policy "Completed service reviews are public" on public.igm_service_reviews for select to anon,authenticated using(true);
drop policy if exists "Customers review completed services" on public.igm_service_reviews;
create policy "Customers review completed services" on public.igm_service_reviews for insert to authenticated with check(customer_user_id=(select auth.uid()) and exists(select 1 from public.igm_service_bookings b where b.id=igm_service_reviews.booking_id and b.listing_id=igm_service_reviews.listing_id and b.provider_user_id=igm_service_reviews.provider_user_id and b.customer_user_id=(select auth.uid()) and b.status='completed'));
alter table public.notifications drop constraint if exists notifications_notification_type_check;
alter table public.notifications add constraint notifications_notification_type_check check(notification_type = any(array['enquiry_message','order_created','order_status','seller_review','inventory_low_stock','inventory_out_of_stock','opportunity_application','opportunity_application_status','business_verification','service_booking_created','service_booking_update','service_booking_message','service_booking_review']));
create or replace function public.create_igm_service_booking(p_listing_id uuid,p_start_at timestamptz,p_end_at timestamptz,p_timezone text,p_service_mode text,p_location_text text,p_customer_note text)
returns uuid language plpgsql security definer set search_path='' as $$
declare l public.marketplace_listings%rowtype; v_id uuid;
begin
 if auth.uid() is null then raise exception 'Sign in to request a service'; end if;
 if p_start_at is null or p_end_at is null or p_start_at<=now() or p_end_at<=p_start_at or p_end_at-p_start_at>interval '12 hours' then raise exception 'Choose a valid future appointment time (maximum 12 hours)'; end if;
 if p_service_mode not in ('remote','onsite','customer_location') then raise exception 'Choose a valid service format'; end if;
 if char_length(coalesce(p_timezone,''))<1 or char_length(p_timezone)>80 then raise exception 'Invalid timezone'; end if;
 if char_length(coalesce(p_location_text,''))>300 or char_length(coalesce(p_customer_note,''))>2000 then raise exception 'Your details are too long'; end if;
 select * into l from public.marketplace_listings where id=p_listing_id and listing_type='service' and status='active';
 if not found then raise exception 'This service is no longer available'; end if;
 if l.owner_user_id=auth.uid() then raise exception 'You cannot book your own service'; end if;
 if p_service_mode<>'remote' and char_length(trim(coalesce(p_location_text,'')))<2 then raise exception 'Add the service location'; end if;
 insert into public.igm_service_bookings(listing_id,provider_user_id,customer_user_id,requested_start_at,requested_end_at,timezone,service_mode,location_text,customer_note,price_amount,currency)
 values(l.id,l.owner_user_id,auth.uid(),p_start_at,p_end_at,p_timezone,p_service_mode,nullif(trim(p_location_text),''),trim(coalesce(p_customer_note,'')),l.price_amount,l.currency)
 returning id into v_id;
 return v_id;
end; $$;
revoke all on function public.create_igm_service_booking(uuid,timestamptz,timestamptz,text,text,text,text) from public,anon;
grant execute on function public.create_igm_service_booking(uuid,timestamptz,timestamptz,text,text,text,text) to authenticated;
create or replace function public.update_igm_service_booking(p_booking_id uuid,p_action text,p_proposed_start_at timestamptz default null)
returns text language plpgsql security definer set search_path='' as $$
declare b public.igm_service_bookings%rowtype; v_duration interval; v_new_end timestamptz;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 select * into b from public.igm_service_bookings where id=p_booking_id for update;
 if not found then raise exception 'Booking not found'; end if;
 perform pg_advisory_xact_lock(hashtextextended(b.provider_user_id::text,0));
 if p_action='accept' then
  if b.provider_user_id<>auth.uid() or b.status<>'pending' then raise exception 'Only the provider can accept a pending booking'; end if;
  if b.requested_start_at<=now() then raise exception 'This requested appointment time has passed'; end if;
  if exists(select 1 from public.igm_service_bookings x where x.provider_user_id=b.provider_user_id and x.id<>b.id and x.status='accepted' and tstzrange(x.requested_start_at,x.requested_end_at,'[)') && tstzrange(b.requested_start_at,b.requested_end_at,'[)')) then raise exception 'This time overlaps another accepted booking'; end if;
  update public.igm_service_bookings set status='accepted',updated_at=now() where id=b.id;
 elsif p_action='decline' then
  if b.provider_user_id<>auth.uid() or b.status<>'pending' then raise exception 'Only the provider can decline a pending booking'; end if;
  update public.igm_service_bookings set status='declined',updated_at=now() where id=b.id;
 elsif p_action='propose_reschedule' then
  if b.provider_user_id<>auth.uid() or b.status not in ('pending','accepted') or p_proposed_start_at is null or p_proposed_start_at<=now() then raise exception 'A provider can propose a future time for a pending or accepted booking'; end if;
  v_duration:=b.requested_end_at-b.requested_start_at;v_new_end:=p_proposed_start_at+v_duration;
  if exists(select 1 from public.igm_service_bookings x where x.provider_user_id=b.provider_user_id and x.id<>b.id and x.status='accepted' and tstzrange(x.requested_start_at,x.requested_end_at,'[)') && tstzrange(p_proposed_start_at,v_new_end,'[)')) then raise exception 'The proposed time overlaps another accepted booking'; end if;
  update public.igm_service_bookings set proposed_start_at=p_proposed_start_at,status='reschedule_proposed',updated_at=now() where id=b.id;
 elsif p_action='accept_reschedule' then
  if b.customer_user_id<>auth.uid() or b.status<>'reschedule_proposed' or b.proposed_start_at is null or b.proposed_start_at<=now() then raise exception 'Only the customer can accept a future proposed time'; end if;
  v_duration:=b.requested_end_at-b.requested_start_at;v_new_end:=b.proposed_start_at+v_duration;
  if exists(select 1 from public.igm_service_bookings x where x.provider_user_id=b.provider_user_id and x.id<>b.id and x.status='accepted' and tstzrange(x.requested_start_at,x.requested_end_at,'[)') && tstzrange(b.proposed_start_at,v_new_end,'[)')) then raise exception 'The proposed time is no longer available'; end if;
  update public.igm_service_bookings set requested_start_at=proposed_start_at,requested_end_at=v_new_end,proposed_start_at=null,status='accepted',updated_at=now() where id=b.id;
 elsif p_action='complete' then
  if b.provider_user_id<>auth.uid() or b.status<>'accepted' or b.requested_end_at>now() then raise exception 'Only the provider can complete an accepted appointment after its scheduled end time'; end if;
  update public.igm_service_bookings set status='completed',completed_at=now(),updated_at=now() where id=b.id;
 elsif p_action='cancel' then
  if auth.uid() not in (b.customer_user_id,b.provider_user_id) or b.status not in ('pending','accepted','reschedule_proposed') then raise exception 'This booking can no longer be cancelled'; end if;
  update public.igm_service_bookings set status='cancelled',updated_at=now() where id=b.id;
 else raise exception 'Unsupported booking action'; end if;
 return 'ok';
end; $$;
create or replace function public.notify_igm_service_booking()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='INSERT' then
  insert into public.notifications(user_id,actor_user_id,notification_type,title,body,target_url) values(new.provider_user_id,new.customer_user_id,'service_booking_created','New service booking request','A customer requested a time for your service.','/service-bookings');
 elsif new.status is distinct from old.status or new.proposed_start_at is distinct from old.proposed_start_at then
  insert into public.notifications(user_id,actor_user_id,notification_type,title,body,target_url) values(case when auth.uid()=new.provider_user_id then new.customer_user_id else new.provider_user_id end,auth.uid(),'service_booking_update','Service booking updated','A service booking has a new status or proposed time.','/service-bookings');
 end if;
 return new;
end; $$;
revoke all on function public.notify_igm_service_booking() from public,anon,authenticated;
drop trigger if exists igm_service_booking_notify on public.igm_service_bookings;
create trigger igm_service_booking_notify after insert or update on public.igm_service_bookings for each row execute function public.notify_igm_service_booking();
create or replace function public.notify_igm_service_booking_message()
returns trigger language plpgsql security definer set search_path='' as $$
declare b public.igm_service_bookings%rowtype;
begin
 select * into b from public.igm_service_bookings where id=new.booking_id;
 insert into public.notifications(user_id,actor_user_id,notification_type,title,body,target_url) values(case when new.sender_user_id=b.customer_user_id then b.provider_user_id else b.customer_user_id end,new.sender_user_id,'service_booking_message','New booking message',left(new.body,350),'/service-bookings');
 return new;
end; $$;
revoke all on function public.notify_igm_service_booking_message() from public,anon,authenticated;
drop trigger if exists igm_service_booking_message_notify on public.igm_service_booking_messages;
create trigger igm_service_booking_message_notify after insert on public.igm_service_booking_messages for each row execute function public.notify_igm_service_booking_message();
create or replace function public.notify_igm_service_review()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.notifications(user_id,actor_user_id,notification_type,title,body,target_url) values(new.provider_user_id,new.customer_user_id,'service_booking_review','New service review','A customer reviewed a completed service.','/service-bookings');
 return new;
end; $$;
revoke all on function public.notify_igm_service_review() from public,anon,authenticated;
drop trigger if exists igm_service_review_notify on public.igm_service_reviews;
create trigger igm_service_review_notify after insert on public.igm_service_reviews for each row execute function public.notify_igm_service_review();
do $
begin
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='igm_service_bookings') then
  alter publication supabase_realtime add table public.igm_service_bookings;
 end if;
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='igm_service_booking_messages') then
  alter publication supabase_realtime add table public.igm_service_booking_messages;
 end if;
end $;
