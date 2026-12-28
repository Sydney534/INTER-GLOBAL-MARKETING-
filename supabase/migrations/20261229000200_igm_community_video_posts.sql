-- Allow ordinary IGM community posts to include video attachments.
-- Preserve existing image formats and bucket privacy settings.
update storage.buckets
set
  allowed_mime_types = array(
    select distinct mime
    from unnest(
      coalesce(allowed_mime_types, array['image/jpeg','image/png','image/webp']::text[])
      || array['image/jpeg','image/png','image/webp','video/mp4','video/webm','video/quicktime']::text[]
    ) as mime
  ),
  file_size_limit = greatest(coalesce(file_size_limit, 0), 104857600)
where id = 'igm-social-media';

-- The feed already distinguishes media_type='video' and renders it with native video controls.
-- Keep media metadata readable to the same authenticated audience as its parent post.
