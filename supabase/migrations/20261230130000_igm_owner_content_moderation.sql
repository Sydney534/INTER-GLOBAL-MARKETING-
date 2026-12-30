alter table public.igm_content_reports
  add column if not exists reviewed_by uuid references auth.users(id) on delete set null,
  add column if not exists resolution_note text,
  add column if not exists action_taken text;

drop policy if exists "Platform owners update content reports" on public.igm_content_reports;
create policy "Platform owners update content reports" on public.igm_content_reports
  for update to authenticated
  using (exists (select 1 from public.platform_owners po where po.user_id = (select auth.uid())))
  with check (exists (select 1 from public.platform_owners po where po.user_id = (select auth.uid())));

create or replace function public.igm_owner_remove_reported_post(p_report_id uuid, p_resolution_note text default null)
returns void
language plpgsql
security definer
set search_path = public, storage
as $$
declare
  v_report public.igm_content_reports%rowtype;
begin
  if not exists (select 1 from public.platform_owners po where po.user_id = auth.uid()) then
    raise exception 'Platform owner access required';
  end if;
  select * into v_report from public.igm_content_reports where id = p_report_id for update;
  if not found then raise exception 'Report not found'; end if;
  if v_report.target_type <> 'post' then raise exception 'This report does not refer to a post'; end if;
  delete from storage.objects
  where bucket_id = 'igm-social-media'
    and name in (select pm.storage_path from public.igm_post_media pm where pm.post_id = v_report.target_id and pm.storage_path is not null);
  delete from public.igm_posts where id = v_report.target_id;
  update public.igm_content_reports
  set status = 'resolved', reviewed_at = now(), reviewed_by = auth.uid(),
      action_taken = 'post_removed', resolution_note = nullif(trim(coalesce(p_resolution_note, '')), '')
  where id = p_report_id;
end;
$$;
revoke all on function public.igm_owner_remove_reported_post(uuid,text) from public, anon;
grant execute on function public.igm_owner_remove_reported_post(uuid,text) to authenticated;