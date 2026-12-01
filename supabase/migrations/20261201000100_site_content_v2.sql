-- T-01 site_settings, T-02 site_stats, T-04 partners, T-05 activities: v0.5 content changes

-- T-01 site_settings: new key admin_whatsapp_url (https only)
alter table public.site_settings
  drop constraint site_settings_key_check,
  drop constraint site_settings_url_check;

alter table public.site_settings
  add constraint site_settings_key_check check (
    key in ('whatsapp_url', 'admin_whatsapp_url', 'instagram_url', 'instagram_handle', 'linkedin_url')
  ),
  add constraint site_settings_url_check check (
    key not in ('whatsapp_url', 'admin_whatsapp_url', 'instagram_url', 'linkedin_url')
    or value ~ '^https://'
  );

-- T-02 site_stats: which page header the stat belongs to
alter table public.site_stats
  add column scope text not null default 'home'
    constraint site_stats_scope_check check (scope in ('home', 'events', 'templates'));

create index site_stats_scope_sort_idx on public.site_stats (scope, sort_order asc, created_at asc);

-- T-04 partners: collaboration partner vs. speaker company strip
alter table public.partners
  add column kind text not null default 'partner'
    constraint partners_kind_check check (kind in ('partner', 'speaker_company'));

create index partners_kind_sort_idx on public.partners (kind, sort_order asc, created_at asc);

-- T-05 activities: optional photo + caption, emoji becomes optional (one of the two required)
alter table public.activities
  alter column emoji drop not null;

alter table public.activities
  add column image_path text
    constraint activities_image_path_check check (
      image_path is null
      or (char_length(btrim(image_path)) between 1 and 300 and image_path !~ '^/' and image_path !~ '\.\.')
    ),
  add column image_caption text
    constraint activities_image_caption_check check (
      image_caption is null or char_length(btrim(image_caption)) between 1 and 60
    ),
  add constraint activities_emoji_or_image_check check (emoji is not null or image_path is not null);
