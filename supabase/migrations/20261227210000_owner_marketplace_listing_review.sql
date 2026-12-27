create or replace function public.owner_review_marketplace_listing(
  p_listing_id uuid,
  p_action text
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status public.igm_listing_status;
begin
  if auth.uid() is null or not exists (
    select 1 from public.platform_owners po where po.user_id = auth.uid()
  ) then
    raise exception 'Only the registered platform owner can review marketplace listings.';
  end if;

  if p_action not in ('approve', 'reject') then
    raise exception 'Invalid marketplace review action.';
  end if;

  select status into v_status
  from public.marketplace_listings
  where id = p_listing_id
  for update;

  if not found then
    raise exception 'Marketplace listing not found.';
  end if;

  if v_status <> 'pending_review'::public.igm_listing_status then
    raise exception 'This listing is no longer awaiting review.';
  end if;

  update public.marketplace_listings
  set status = case
        when p_action = 'approve' then 'active'::public.igm_listing_status
        else 'rejected'::public.igm_listing_status
      end,
      published_at = case when p_action = 'approve' then now() else null end,
      updated_at = now()
  where id = p_listing_id;

  return case when p_action = 'approve' then 'active' else 'rejected' end;
end;
$$;

revoke all on function public.owner_review_marketplace_listing(uuid, text) from public;
grant execute on function public.owner_review_marketplace_listing(uuid, text) to authenticated;
