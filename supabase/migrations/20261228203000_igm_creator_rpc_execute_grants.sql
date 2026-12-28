revoke all on function public.complete_creator_campaign(uuid) from public, anon;
grant execute on function public.complete_creator_campaign(uuid) to authenticated;
revoke all on function public.create_creator_review(uuid,integer,text) from public, anon;
grant execute on function public.create_creator_review(uuid,integer,text) to authenticated;
revoke all on function public.review_creator_application(uuid,text) from public, anon;
grant execute on function public.review_creator_application(uuid,text) to authenticated;
revoke all on function public.review_creator_deliverable(uuid,text,text) from public, anon;
grant execute on function public.review_creator_deliverable(uuid,text,text) to authenticated;