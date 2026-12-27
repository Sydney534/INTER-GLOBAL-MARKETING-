drop policy if exists "Business owners can submit conversions" on public.affiliate_conversions;
create or replace function public.submit_affiliate_conversion(p_link_id uuid,p_sale_amount numeric,p_currency text,p_external_reference text default null)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare v_link public.affiliate_links%rowtype; v_campaign public.affiliate_campaigns%rowtype; v_id uuid; v_commission numeric(12,2);
begin
 if (select auth.uid()) is null then raise exception 'Sign in required'; end if;
 if p_sale_amount is null or p_sale_amount<=0 then raise exception 'Enter a valid sale amount'; end if;
 select * into v_link from public.affiliate_links where id=p_link_id; if not found then raise exception 'Affiliate link not found'; end if;
 select * into v_campaign from public.affiliate_campaigns where id=v_link.campaign_id;
 if not exists(select 1 from public.businesses b where b.id=v_campaign.business_id and b.owner_user_id=(select auth.uid())) then raise exception 'Only the campaign business owner can submit conversions'; end if;
 if v_campaign.status not in ('active','paused') then raise exception 'Campaign is not accepting conversion records'; end if;
 if upper(trim(p_currency))<>upper(trim(v_campaign.currency)) then raise exception 'Conversion currency must match the campaign currency'; end if;
 if v_campaign.commission_type='percentage' then v_commission:=round((p_sale_amount*v_campaign.commission_value/100)::numeric,2); else v_commission:=v_campaign.commission_value; end if;
 insert into public.affiliate_conversions(link_id,campaign_id,business_id,submitted_by,external_reference,sale_amount,currency,commission_amount,status)
 values(v_link.id,v_campaign.id,v_campaign.business_id,(select auth.uid()),nullif(left(trim(coalesce(p_external_reference,'')),120),''),p_sale_amount,upper(trim(p_currency)),v_commission,'pending') returning id into v_id;
 return v_id;
end $$;
revoke all on function public.submit_affiliate_conversion(uuid,numeric,text,text) from public,anon;
grant execute on function public.submit_affiliate_conversion(uuid,numeric,text,text) to authenticated;
