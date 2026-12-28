create table if not exists public.creator_reviews (
 id uuid primary key default gen_random_uuid(),
 application_id uuid not null unique references public.creator_applications(id) on delete cascade,
 creator_user_id uuid not null references auth.users(id) on delete cascade,
 business_id uuid not null references public.businesses(id) on delete cascade,
 reviewer_user_id uuid not null references auth.users(id),
 rating integer not null check (rating between 1 and 5),
 review_text text not null check (char_length(review_text) between 10 and 2000),
 created_at timestamptz not null default now()
);
create index if not exists creator_reviews_creator_idx on public.creator_reviews(creator_user_id,created_at desc);
alter table public.creator_reviews enable row level security;
create policy "Completed creator reviews are public" on public.creator_reviews for select to anon,authenticated using (exists(select 1 from public.creator_campaigns c where c.status='completed' and c.business_id=creator_reviews.business_id));
grant select on public.creator_reviews to anon,authenticated;
create or replace function public.complete_creator_campaign(p_campaign_id uuid)
returns text language plpgsql security definer set search_path='' as $$
declare v_business_id uuid; v_status text; v_count integer; v_pending integer;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 select business_id,status into v_business_id,v_status from public.creator_campaigns where id=p_campaign_id;
 if v_business_id is null or not public.igm_user_can_manage_business(v_business_id) then raise exception 'You cannot complete this campaign'; end if;
 if v_status not in ('published','paused') then raise exception 'Campaign cannot be completed from its current status'; end if;
 select count(*) into v_count from public.creator_applications where campaign_id=p_campaign_id and status='accepted';
 if v_count=0 then raise exception 'Accept at least one creator before completing the campaign'; end if;
 select count(*) into v_pending from public.creator_deliverables d join public.creator_applications a on a.id=d.application_id where a.campaign_id=p_campaign_id and a.status='accepted' and d.status<>'approved';
 if v_pending>0 then raise exception 'Approve or resolve all submitted deliverables before completing the campaign'; end if;
 update public.creator_campaigns set status='completed',updated_at=now() where id=p_campaign_id;
 return 'completed';
end; $$;
revoke all on function public.complete_creator_campaign(uuid) from public;
grant execute on function public.complete_creator_campaign(uuid) to authenticated;
create or replace function public.create_creator_review(p_application_id uuid,p_rating integer,p_review_text text)
returns uuid language plpgsql security definer set search_path='' as $$
declare v_campaign_id uuid; v_creator_user_id uuid; v_business_id uuid; v_status text; v_id uuid;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if p_rating<1 or p_rating>5 or char_length(trim(p_review_text))<10 or char_length(p_review_text)>2000 then raise exception 'Enter a rating from 1 to 5 and a review of at least 10 characters'; end if;
 select a.campaign_id,a.creator_user_id,a.status,c.business_id,c.status into v_campaign_id,v_creator_user_id,v_status,v_business_id,v_status from public.creator_applications a join public.creator_campaigns c on c.id=a.campaign_id where a.id=p_application_id;
 if v_business_id is null or not public.igm_user_can_manage_business(v_business_id) then raise exception 'You cannot review this creator'; end if;
 if not exists(select 1 from public.creator_campaigns c where c.id=v_campaign_id and c.status='completed') or v_status<>'accepted' then raise exception 'Reviews are available after an accepted collaboration is completed'; end if;
 insert into public.creator_reviews(application_id,creator_user_id,business_id,reviewer_user_id,rating,review_text)
 values(p_application_id,v_creator_user_id,v_business_id,auth.uid(),p_rating,trim(p_review_text)) returning id into v_id;
 return v_id;
end; $$;
revoke all on function public.create_creator_review(uuid,integer,text) from public;
grant execute on function public.create_creator_review(uuid,integer,text) to authenticated;