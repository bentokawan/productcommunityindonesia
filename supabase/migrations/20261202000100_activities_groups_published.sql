-- T-05 activities, T-06 community_groups: add is_published flag and restrict anon select to published rows

alter table public.activities
  add column is_published boolean not null default true;

alter table public.community_groups
  add column is_published boolean not null default true;

drop policy activities_select_public on public.activities;
create policy activities_select_public on public.activities
  for select to anon
  using (is_published);

drop policy community_groups_select_public on public.community_groups;
create policy community_groups_select_public on public.community_groups
  for select to anon
  using (is_published);

comment on column public.activities.is_published is 'Controls public visibility of the activity card';
comment on column public.community_groups.is_published is 'Controls public visibility of the community group';
