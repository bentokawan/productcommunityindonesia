-- T-23 templates, T-24 template_sections, T-25 template_bundles

create type public.template_format as enum ('notion', 'google_docs', 'google_sheets', 'figma', 'figjam');

-- T-23 templates
create table public.templates (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  stage smallint not null
    check (stage between 1 and 5),
  title text not null
    check (char_length(btrim(title)) between 1 and 80),
  summary text not null
    check (char_length(btrim(summary)) between 1 and 160),
  description text
    check (description is null or char_length(btrim(description)) between 1 and 400),
  price_idr int not null default 0
    check (price_idr >= 0),
  formats public.template_format[] not null
    check (
      coalesce(array_ndims(formats), 1) = 1
      and cardinality(formats) between 1 and 4
      and array_position(formats, null) is null
    ),
  cover_path text
    check (
      cover_path is null
      or (char_length(btrim(cover_path)) between 1 and 300 and cover_path !~ '^/' and cover_path !~ '\.\.')
    ),
  contents_label text
    check (contents_label is null or char_length(btrim(contents_label)) between 1 and 60),
  license_label text
    check (license_label is null or char_length(btrim(license_label)) between 1 and 60),
  last_updated_on date not null default current_date,
  purchase_url text
    check (purchase_url is null or (purchase_url ~ '^https://' and char_length(purchase_url) <= 500)),
  benefits text[] not null default '{}'
    check (private.is_text_list(benefits, 8, 120)),
  audiences text[] not null default '{}'
    check (private.is_text_list(audiences, 8, 40)),
  sort_order int not null default 0
    check (sort_order >= 0),
  is_published boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- T-24 template_sections
create table public.template_sections (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null
    references public.templates (id) on delete cascade,
  title text not null
    check (char_length(btrim(title)) between 1 and 80),
  description text
    check (description is null or char_length(btrim(description)) between 1 and 200),
  sort_order int not null default 0
    check (sort_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- T-25 template_bundles
create table public.template_bundles (
  id uuid primary key default gen_random_uuid(),
  eyebrow text not null
    check (char_length(btrim(eyebrow)) between 1 and 60),
  title text not null
    check (char_length(btrim(title)) between 1 and 100),
  description text not null
    check (char_length(btrim(description)) between 1 and 240),
  price_idr int not null default 0
    check (price_idr >= 0),
  price_original_idr int,
  purchase_url text
    check (purchase_url is null or (purchase_url ~ '^https://' and char_length(purchase_url) <= 500)),
  sort_order int not null default 0
    check (sort_order >= 0),
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint template_bundles_price_original_check check (
    price_original_idr is null or price_original_idr > price_idr
  )
);

create index templates_published_stage_sort_idx
  on public.templates (is_published, stage, sort_order asc, created_at asc);
create index templates_featured_sort_idx
  on public.templates (is_featured, sort_order asc, created_at asc);
create index template_sections_template_sort_idx
  on public.template_sections (template_id, sort_order asc, created_at asc);
create index template_bundles_published_sort_idx
  on public.template_bundles (is_published, sort_order asc, created_at asc);

create trigger set_templates_updated_at
  before update on public.templates
  for each row execute function private.set_updated_at();

create trigger set_template_sections_updated_at
  before update on public.template_sections
  for each row execute function private.set_updated_at();

create trigger set_template_bundles_updated_at
  before update on public.template_bundles
  for each row execute function private.set_updated_at();

alter table public.templates enable row level security;
alter table public.template_sections enable row level security;
alter table public.template_bundles enable row level security;

create policy templates_select_public on public.templates
  for select to anon
  using (is_published);

-- anon sees sections of published templates only (templates RLS filters the subquery)
create policy template_sections_select_public on public.template_sections
  for select to anon
  using (exists (select 1 from public.templates t where t.id = template_id));

create policy template_bundles_select_public on public.template_bundles
  for select to anon
  using (is_published);

comment on table public.templates is 'T-23: Product templates by PCI stage';
comment on table public.template_sections is 'T-24: Template contents ("Isi template")';
comment on table public.template_bundles is 'T-25: Template bundle offers';
