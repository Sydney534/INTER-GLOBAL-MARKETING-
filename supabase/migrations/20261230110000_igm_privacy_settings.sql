alter table public.profiles
  add column if not exists privacy_settings jsonb not null default '{}'::jsonb;

comment on column public.profiles.privacy_settings is
  'Private per-user privacy and personalisation preferences. Enforcement is handled by the relevant application services.';
