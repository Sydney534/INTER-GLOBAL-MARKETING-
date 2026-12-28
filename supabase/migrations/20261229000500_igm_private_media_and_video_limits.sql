-- Allow private storage-backed post media without a permanent public URL.
-- Keep URL validation when media_url is supplied.
alter table public.igm_post_media
  drop constraint if exists igm_post_media_media_url_check;
alter table public.igm_post_media
  add constraint igm_post_media_media_url_check
  check (media_url is null or media_url ~* '^https?://');

-- Support the formats and 100 MB limit advertised by the community composer.
update storage.buckets
set
  allowed_mime_types = array(
    select distinct mime
    from unnest(
      coalesce(allowed_mime_types, array[]::text[])
      || array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime']::text[]
    ) as mime
  ),
  file_size_limit = 104857600
where id = 'igm-social-media';
