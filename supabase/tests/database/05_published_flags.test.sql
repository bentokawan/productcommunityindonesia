begin;
select plan(14);

-- 1-4. Schema: is_published column exists and defaults to true on both tables
select has_column('public', 'activities', 'is_published', 'activities has is_published column');
select col_default_is('public', 'activities', 'is_published', true, 'activities.is_published defaults to true');
select has_column('public', 'community_groups', 'is_published', 'community_groups has is_published column');
select col_default_is('public', 'community_groups', 'is_published', true, 'community_groups.is_published defaults to true');

-- 5-6. Existing (seeded) rows have is_published = true
select is(
  (select count(*)::int from public.activities where is_published is not true),
  0,
  'existing activities rows have is_published = true'
);
select is(
  (select count(*)::int from public.community_groups where is_published is not true),
  0,
  'existing community_groups rows have is_published = true'
);

-- Fixtures (self-contained)
insert into auth.users (id, email)
values ('00000000-0000-4000-8000-000000000501', 'editor-published@test.local');

insert into public.profiles (user_id, role, full_name)
values ('00000000-0000-4000-8000-000000000501', 'editor', 'Editor Published Test');

insert into public.activities (id, emoji, title, description)
values ('00000000-0000-4000-8000-000000000511', '🎯', 'Published Activity Test', 'Visible to anon');

insert into public.activities (id, emoji, title, description, is_published)
values ('00000000-0000-4000-8000-000000000512', '🧩', 'Draft Activity Test', 'Hidden from anon', false);

insert into public.community_groups (id, name, description, logo_path)
values ('00000000-0000-4000-8000-000000000521', 'Published Group Test', 'Visible to anon', 'groups/pub-test.png');

insert into public.community_groups (id, name, description, logo_path, is_published)
values ('00000000-0000-4000-8000-000000000522', 'Draft Group Test', 'Hidden from anon', 'groups/draft-test.png', false);

-- 7-8. Inserted rows without explicit is_published default to true
select is(
  (select is_published from public.activities where id = '00000000-0000-4000-8000-000000000511'),
  true,
  'inserted activity without is_published defaults to true'
);
select is(
  (select is_published from public.community_groups where id = '00000000-0000-4000-8000-000000000521'),
  true,
  'inserted community_group without is_published defaults to true'
);

-- ===== anon =====
set local role anon;

-- 9-10. anon sees published activity, cannot see unpublished activity
select is(
  (select count(*)::int from public.activities where id in ('00000000-0000-4000-8000-000000000511', '00000000-0000-4000-8000-000000000512')),
  1,
  'anon sees only published activity'
);
select is(
  (select count(*)::int from public.activities where id = '00000000-0000-4000-8000-000000000512'),
  0,
  'anon cannot see unpublished activity'
);

-- 11-12. anon sees published community_group, cannot see unpublished community_group
select is(
  (select count(*)::int from public.community_groups where id in ('00000000-0000-4000-8000-000000000521', '00000000-0000-4000-8000-000000000522')),
  1,
  'anon sees only published community_group'
);
select is(
  (select count(*)::int from public.community_groups where id = '00000000-0000-4000-8000-000000000522'),
  0,
  'anon cannot see unpublished community_group'
);

-- ===== staff (editor) =====
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000501', true);
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000501","role":"authenticated"}', true);
set local role authenticated;

-- 13-14. staff sees unpublished rows in both tables
select is(
  (select count(*)::int from public.activities where id = '00000000-0000-4000-8000-000000000512'),
  1,
  'editor sees unpublished activity'
);
select is(
  (select count(*)::int from public.community_groups where id = '00000000-0000-4000-8000-000000000522'),
  1,
  'editor sees unpublished community_group'
);

select * from finish();
rollback;
