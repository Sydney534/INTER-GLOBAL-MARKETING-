create or replace function public.create_creator_review(p_application_id uuid,p_rating integer,p_review_text text)
returns uuid language plpgsql security definer set search_path='' as $$
declare v_campaign_id uuid; v_creator_user_id uuid; v_application_status text; v_campaign_status text; v_business_id uuid; v_id uuid;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if p_rating<1 or p_rating>5 or char_length(trim(p_review_text))<10 or char_length(p_review_text)>2000 then raise exception 'Enter a rating from 1 to 5 and a review of at least 10 characters'; end if;
 select a.campaign_id,a.creator_user_id,a.status,c.business_id,c.status
 into v_campaign_id,v_creator_user_id,v_application_status,v_business_id,v_campaign_status
 from public.creator_applications a join public.creator_campaigns c on c.id=a.campaign_id where a.id=p_application_id;
 if v_business_id is null or not public.igm_user_can_manage_business(v_business_id) then raise exception 'You cannot review this creator'; end if;
 if v_campaign_status<>'completed' or v_application_status<>'accepted' then raise exception 'Reviews are available after an accepted collaboration is completed'; end if;
 insert into public.creator_reviews(application_id,creator_user_id,business_id,reviewer_user_id,rating,review_text)
 values(p_application_id,v_creator_user_id,v_business_id,auth.uid(),p_rating,trim(p_review_text)) returning id into v_id;
 return v_id;
end; $$;