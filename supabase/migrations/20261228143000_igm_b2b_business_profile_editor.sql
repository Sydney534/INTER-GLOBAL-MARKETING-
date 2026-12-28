create or replace function public.update_b2b_business_profile(
 p_business_id uuid,p_industry text,p_city text,p_region text,p_business_address text,p_description text,p_website_url text
) returns void language plpgsql security definer set search_path=public,pg_temp as $$
begin
 if not exists(select 1 from public.businesses where id=p_business_id and owner_user_id=auth.uid()) then
  raise exception 'Only the business owner can update its public directory profile';
 end if;
 if length(coalesce(p_industry,''))>100 or length(coalesce(p_city,''))>100 or length(coalesce(p_region,''))>100 or length(coalesce(p_business_address,''))>250 or length(coalesce(p_description,''))>2000 then
  raise exception 'One or more profile fields exceed their allowed length';
 end if;
 if coalesce(p_website_url,'')<>'' and p_website_url !~ '^https?://' then raise exception 'Website must begin with http:// or https://'; end if;
 update public.businesses set industry=nullif(trim(p_industry),''),city=nullif(trim(p_city),''),region=nullif(trim(p_region),''),business_address=nullif(trim(p_business_address),''),description=nullif(trim(p_description),''),website_url=nullif(trim(p_website_url),''),updated_at=now() where id=p_business_id;
end $$;
grant execute on function public.update_b2b_business_profile(uuid,text,text,text,text,text,text) to authenticated;
