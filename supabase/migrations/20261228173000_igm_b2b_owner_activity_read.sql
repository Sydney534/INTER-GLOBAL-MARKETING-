do $$
declare t text;
begin
 foreach t in array array['b2b_enquiries','b2b_enquiry_messages','b2b_rfqs','b2b_rfq_offers','b2b_deals','b2b_deal_messages','b2b_orders','b2b_order_events'] loop
  execute format('drop policy if exists %I on public.%I','Platform owner B2B oversight',t);
  execute format('create policy %I on public.%I for select to authenticated using (exists(select 1 from public.platform_owners po where po.user_id=(select auth.uid())))','Platform owner B2B oversight',t);
 end loop;
end $$;
