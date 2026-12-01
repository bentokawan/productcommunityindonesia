-- T-07 events detail columns, T-08 category rename, T-20 event_speakers, T-21 event_agenda_items, T-22 event_sessions

create type public.event_layout as enum ('single', 'multi_session');

-- Validates short text lists stored as text[] (benefits, audiences)
create or replace function private.is_text_list(arr text[], max_items int, max_len int)
returns boolean
language sql
immutable
security invoker
set search_path = ''
as $$
  select arr is not null
    and coalesce(array_ndims(arr), 1) = 1
    and cardinality(arr) <= max_items
    and not exists (
      select 1
      from unnest(arr) as item
      where item is null
        or char_length(btrim(item)) not between 1 and max_len
    )
$$;

revoke execute on function private.is_text_list(text[], int, int) from public, anon;
grant execute on function private.is_text_list(text[], int, int) to authenticated, service_role;

-- T-07 events: detail page columns (database.md §4.1)
alter table public.events
  alter column instagram_url drop not null;

alter table public.events
  add column layout public.event_layout not null default 'single',
  add column summary text
    constraint events_summary_check check (summary is null or char_length(btrim(summary)) between 1 and 240),
  add column description text
    constraint events_description_check check (description is null or char_length(btrim(description)) between 1 and 1500),
  add column format_label text
    constraint events_format_label_check check (format_label is null or char_length(btrim(format_label)) between 1 and 60),
  add column duration_label text
    constraint events_duration_label_check check (duration_label is null or char_length(btrim(duration_label)) between 1 and 60),
  add column partner_id uuid
    references public.partners (id) on delete set null,
  add column price_idr int not null default 0
    constraint events_price_idr_check check (price_idr >= 0),
  add column price_original_idr int,
  add column price_note text
    constraint events_price_note_check check (price_note is null or char_length(btrim(price_note)) between 1 and 200),
  add column payment_note text
    constraint events_payment_note_check check (payment_note is null or char_length(btrim(payment_note)) between 1 and 200),
  add column capacity int
    constraint events_capacity_check check (capacity is null or capacity > 0),
  add column participant_count int not null default 0
    constraint events_participant_count_check check (participant_count >= 0),
  add column registration_url text
    constraint events_registration_url_check check (
      registration_url is null or (registration_url ~ '^https://' and char_length(registration_url) <= 500)
    ),
  add column benefits text[] not null default '{}'
    constraint events_benefits_check check (private.is_text_list(benefits, 8, 120)),
  add column audiences text[] not null default '{}'
    constraint events_audiences_check check (private.is_text_list(audiences, 8, 40)),
  add constraint events_price_original_check check (
    price_original_idr is null or price_original_idr > price_idr
  ),
  add constraint events_participant_capacity_check check (
    capacity is null or participant_count <= capacity
  );

-- T-08: Figma tab "Collaboration" replaces "Riung Class" (id kept, DB-5)
update public.event_categories
set slug = 'collaboration', name = 'Collaboration'
where slug = 'riung-class';

-- T-20 event_speakers
create table public.event_speakers (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null
    references public.events (id) on delete cascade,
  kind text not null default 'speaker'
    check (kind in ('speaker', 'mentor')),
  name text not null
    check (char_length(btrim(name)) between 1 and 80),
  role_title text not null
    check (char_length(btrim(role_title)) between 1 and 120),
  photo_path text
    check (
      photo_path is null
      or (char_length(btrim(photo_path)) between 1 and 300 and photo_path !~ '^/' and photo_path !~ '\.\.')
    ),
  sort_order int not null default 0
    check (sort_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- T-21 event_agenda_items
create table public.event_agenda_items (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null
    references public.events (id) on delete cascade,
  tag text
    check (tag is null or char_length(btrim(tag)) between 1 and 20),
  title text not null
    check (char_length(btrim(title)) between 1 and 120),
  description text
    check (description is null or char_length(btrim(description)) between 1 and 240),
  sort_order int not null default 0
    check (sort_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- T-22 event_sessions
create table public.event_sessions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null
    references public.events (id) on delete cascade,
  stage smallint
    check (stage is null or stage between 1 and 5),
  starts_at timestamptz not null,
  title text not null
    check (char_length(btrim(title)) between 1 and 120),
  description text
    check (description is null or char_length(btrim(description)) between 1 and 240),
  sort_order int not null default 0
    check (sort_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index events_partner_id_idx on public.events (partner_id);
create index event_speakers_event_sort_idx on public.event_speakers (event_id, sort_order asc, created_at asc);
create index event_agenda_items_event_sort_idx on public.event_agenda_items (event_id, sort_order asc, created_at asc);
create index event_sessions_event_sort_idx on public.event_sessions (event_id, sort_order asc, starts_at asc);

create trigger set_event_speakers_updated_at
  before update on public.event_speakers
  for each row execute function private.set_updated_at();

create trigger set_event_agenda_items_updated_at
  before update on public.event_agenda_items
  for each row execute function private.set_updated_at();

create trigger set_event_sessions_updated_at
  before update on public.event_sessions
  for each row execute function private.set_updated_at();

alter table public.event_speakers enable row level security;
alter table public.event_agenda_items enable row level security;
alter table public.event_sessions enable row level security;

-- anon sees child rows of published events only (events RLS filters the subquery)
create policy event_speakers_select_public on public.event_speakers
  for select to anon
  using (exists (select 1 from public.events e where e.id = event_id));

create policy event_agenda_items_select_public on public.event_agenda_items
  for select to anon
  using (exists (select 1 from public.events e where e.id = event_id));

create policy event_sessions_select_public on public.event_sessions
  for select to anon
  using (exists (select 1 from public.events e where e.id = event_id));

comment on table public.event_speakers is 'T-20: Event speakers (webinar) and mentors (class)';
comment on table public.event_agenda_items is 'T-21: Event agenda items ("Yang bakal dibahas")';
comment on table public.event_sessions is 'T-22: Class curriculum sessions';
