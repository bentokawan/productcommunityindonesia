begin;
select plan(55);

-- Fixtures (self-contained, independent of seeds)
insert into auth.users (id, email)
values
  ('00000000-0000-4000-8000-000000000401', 'admin-v2@test.local'),
  ('00000000-0000-4000-8000-000000000402', 'editor-v2@test.local'),
  ('00000000-0000-4000-8000-000000000403', 'noprofile-v2@test.local');

insert into public.profiles (user_id, role, full_name)
values
  ('00000000-0000-4000-8000-000000000401', 'admin', 'Admin V2'),
  ('00000000-0000-4000-8000-000000000402', 'editor', 'Editor V2');

insert into public.event_categories (id, slug, name, sort_order)
values ('00000000-0000-4000-8000-000000000410', 'test-category-rls-v2', 'Test Category', 91);

insert into public.events (id, slug, category_id, edition_label, title, speakers, poster_path, starts_at, is_published)
values
  ('00000000-0000-4000-8000-000000000411', 'test-rls-v2-published', '00000000-0000-4000-8000-000000000410', '#1', 'Published', 'Speaker', 'events/a.png', now(), true),
  ('00000000-0000-4000-8000-000000000412', 'test-rls-v2-draft', '00000000-0000-4000-8000-000000000410', '#2', 'Draft', 'Speaker', 'events/b.png', now(), false);

insert into public.event_speakers (event_id, name, role_title)
values ('00000000-0000-4000-8000-000000000411', 'Speaker Pub', 'Role'), ('00000000-0000-4000-8000-000000000412', 'Speaker Draft', 'Role');
insert into public.event_agenda_items (event_id, title)
values ('00000000-0000-4000-8000-000000000411', 'Agenda Pub'), ('00000000-0000-4000-8000-000000000412', 'Agenda Draft');
insert into public.event_sessions (event_id, starts_at, title)
values ('00000000-0000-4000-8000-000000000411', now(), 'Session Pub'), ('00000000-0000-4000-8000-000000000412', now(), 'Session Draft');

insert into public.templates (id, slug, stage, title, summary, formats, is_published)
values
  ('00000000-0000-4000-8000-000000000413', 'test-rls-v2-published', 1, 'Published', 'Summary', '{notion}', true),
  ('00000000-0000-4000-8000-000000000414', 'test-rls-v2-draft', 1, 'Draft', 'Summary', '{notion}', false);

insert into public.template_sections (template_id, title)
values ('00000000-0000-4000-8000-000000000413', 'Section Pub'), ('00000000-0000-4000-8000-000000000414', 'Section Draft');

insert into public.template_bundles (eyebrow, title, description, is_published)
values ('E', 'Bundle RLS V2 Pub', 'D', true), ('E', 'Bundle RLS V2 Draft', 'D', false);

insert into public.faqs (question, answer, is_published, event_id, template_id)
values
  ('RLS V2 home?', 'A', true, null, null),
  ('RLS V2 published event?', 'A', true, '00000000-0000-4000-8000-000000000411', null),
  ('RLS V2 draft event?', 'A', true, '00000000-0000-4000-8000-000000000412', null),
  ('RLS V2 published template?', 'A', true, null, '00000000-0000-4000-8000-000000000413'),
  ('RLS V2 draft template?', 'A', true, null, '00000000-0000-4000-8000-000000000414');

-- ===== anon =====
set local role anon;

-- 1
select is(
  (select count(*)::int from public.event_speakers where event_id = '00000000-0000-4000-8000-000000000411'),
  1,
  'anon sees speakers of a published event'
);

-- 2
select is(
  (select count(*)::int from public.event_speakers where event_id = '00000000-0000-4000-8000-000000000412'),
  0,
  'anon cannot see speakers of an unpublished event'
);

-- 3
select is(
  (select count(*)::int from public.event_agenda_items where event_id = '00000000-0000-4000-8000-000000000412'),
  0,
  'anon cannot see agenda items of an unpublished event'
);

-- 4
select is(
  (select count(*)::int from public.event_sessions where event_id = '00000000-0000-4000-8000-000000000412'),
  0,
  'anon cannot see sessions of an unpublished event'
);

-- 5
select is(
  (select count(*)::int from public.templates where slug like 'test-rls-v2-%'),
  1,
  'anon sees only the published template'
);

-- 6
select is(
  (select count(*)::int from public.template_sections where template_id = '00000000-0000-4000-8000-000000000414'),
  0,
  'anon cannot see sections of an unpublished template'
);

-- 7
select is(
  (select count(*)::int from public.template_bundles where title = 'Bundle RLS V2 Draft'),
  0,
  'anon cannot see an unpublished bundle'
);

-- 8
select is(
  (select count(*)::int from public.faqs where question = 'RLS V2 home?'),
  1,
  'anon sees a published home faq'
);

-- 9
select is(
  (select count(*)::int from public.faqs where question = 'RLS V2 published event?'),
  1,
  'anon sees a faq scoped to a published event'
);

-- 10
select is(
  (select count(*)::int from public.faqs where question = 'RLS V2 draft event?'),
  0,
  'anon cannot see a faq scoped to an unpublished event'
);

-- 11
select is(
  (select count(*)::int from public.faqs where question = 'RLS V2 published template?'),
  1,
  'anon sees a faq scoped to a published template'
);

-- 12
select is(
  (select count(*)::int from public.faqs where question = 'RLS V2 draft template?'),
  0,
  'anon cannot see a faq scoped to an unpublished template'
);

-- 13
select throws_ok(
  $$insert into public.event_speakers (event_id, name, role_title) values ('00000000-0000-4000-8000-000000000411', 'X', 'Y')$$,
  '42501',
  null,
  'anon cannot insert into event_speakers'
);

-- 14
select throws_ok(
  $$insert into public.event_agenda_items (event_id, title) values ('00000000-0000-4000-8000-000000000411', 'X')$$,
  '42501',
  null,
  'anon cannot insert into event_agenda_items'
);

-- 15
select throws_ok(
  $$insert into public.event_sessions (event_id, starts_at, title) values ('00000000-0000-4000-8000-000000000411', now(), 'X')$$,
  '42501',
  null,
  'anon cannot insert into event_sessions'
);

-- 16
select throws_ok(
  $$insert into public.templates (slug, stage, title, summary, formats) values ('hack-v2', 1, 'X', 'Y', '{notion}')$$,
  '42501',
  null,
  'anon cannot insert into templates'
);

-- 17
select throws_ok(
  $$insert into public.template_sections (template_id, title) values ('00000000-0000-4000-8000-000000000413', 'X')$$,
  '42501',
  null,
  'anon cannot insert into template_sections'
);

-- 18
select throws_ok(
  $$insert into public.template_bundles (eyebrow, title, description) values ('E', 'X', 'D')$$,
  '42501',
  null,
  'anon cannot insert into template_bundles'
);

-- ===== editor =====
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000402', true);
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000402","role":"authenticated"}', true);
set local role authenticated;

-- 19
select is(
  (select count(*)::int from public.templates where slug = 'test-rls-v2-draft'),
  1,
  'editor sees an unpublished template'
);

-- 20
select lives_ok(
  $$insert into public.event_speakers (id, event_id, name, role_title) values ('00000000-0000-4000-8000-000000000421', '00000000-0000-4000-8000-000000000412', 'New', 'Role')$$,
  'editor can insert into event_speakers'
);

-- 21
select lives_ok(
  $$update public.event_speakers set name = 'Renamed' where id = '00000000-0000-4000-8000-000000000421'$$,
  'editor can update event_speakers'
);

-- 22
select lives_ok(
  $$delete from public.event_speakers where id = '00000000-0000-4000-8000-000000000421'$$,
  'editor can delete from event_speakers'
);

-- 23
select lives_ok(
  $$insert into public.event_agenda_items (id, event_id, tag, title) values ('00000000-0000-4000-8000-000000000422', '00000000-0000-4000-8000-000000000412', 'NIAT', 'New')$$,
  'editor can insert into event_agenda_items'
);

-- 24
select lives_ok(
  $$update public.event_agenda_items set title = 'Renamed' where id = '00000000-0000-4000-8000-000000000422'$$,
  'editor can update event_agenda_items'
);

-- 25
select lives_ok(
  $$delete from public.event_agenda_items where id = '00000000-0000-4000-8000-000000000422'$$,
  'editor can delete from event_agenda_items'
);

-- 26
select lives_ok(
  $$insert into public.event_sessions (id, event_id, stage, starts_at, title) values ('00000000-0000-4000-8000-000000000423', '00000000-0000-4000-8000-000000000412', 1, now(), 'New')$$,
  'editor can insert into event_sessions'
);

-- 27
select lives_ok(
  $$update public.event_sessions set title = 'Renamed' where id = '00000000-0000-4000-8000-000000000423'$$,
  'editor can update event_sessions'
);

-- 28
select lives_ok(
  $$delete from public.event_sessions where id = '00000000-0000-4000-8000-000000000423'$$,
  'editor can delete from event_sessions'
);

-- 29
select lives_ok(
  $$insert into public.templates (id, slug, stage, title, summary, formats, benefits) values ('00000000-0000-4000-8000-000000000424', 'test-rls-v2-editor', 2, 'New', 'Summary', '{notion,figma}', array['Benefit'])$$,
  'editor can insert into templates'
);

-- 30
select lives_ok(
  $$update public.templates set price_idr = 49000 where id = '00000000-0000-4000-8000-000000000424'$$,
  'editor can update templates'
);

-- 31
select lives_ok(
  $$delete from public.templates where id = '00000000-0000-4000-8000-000000000424'$$,
  'editor can delete from templates'
);

-- 32
select lives_ok(
  $$insert into public.template_sections (id, template_id, title) values ('00000000-0000-4000-8000-000000000425', '00000000-0000-4000-8000-000000000414', 'New')$$,
  'editor can insert into template_sections'
);

-- 33
select lives_ok(
  $$update public.template_sections set title = 'Renamed' where id = '00000000-0000-4000-8000-000000000425'$$,
  'editor can update template_sections'
);

-- 34
select lives_ok(
  $$delete from public.template_sections where id = '00000000-0000-4000-8000-000000000425'$$,
  'editor can delete from template_sections'
);

-- 35
select lives_ok(
  $$insert into public.template_bundles (id, eyebrow, title, description, is_published) values ('00000000-0000-4000-8000-000000000426', 'E', 'New', 'D', false)$$,
  'editor can insert into template_bundles'
);

-- 36
select lives_ok(
  $$update public.template_bundles set price_idr = 199000, price_original_idr = 243000 where id = '00000000-0000-4000-8000-000000000426'$$,
  'editor can update template_bundles'
);

-- 37
select lives_ok(
  $$delete from public.template_bundles where id = '00000000-0000-4000-8000-000000000426'$$,
  'editor can delete from template_bundles'
);

-- storage: staff upload limited to allowed folders

-- 38
select lives_ok(
  $$insert into storage.objects (bucket_id, name) values ('media', 'templates/rls-v2.png')$$,
  'editor can upload to media/templates/'
);

-- 39
select lives_ok(
  $$insert into storage.objects (bucket_id, name) values ('media', 'speakers/rls-v2.png')$$,
  'editor can upload to media/speakers/'
);

-- 40
select lives_ok(
  $$insert into storage.objects (bucket_id, name) values ('media', 'activities/rls-v2.png')$$,
  'editor can upload to media/activities/'
);

-- 41
select throws_ok(
  $$insert into storage.objects (bucket_id, name) values ('media', 'other/rls-v2.png')$$,
  '42501',
  null,
  'editor cannot upload to media/other/'
);

-- audit_logs is admin-only: checked as the test owner
reset role;

-- 42
select is(
  (select array_agg(action order by id) from public.audit_logs
   where table_name = 'event_speakers' and record_id = '00000000-0000-4000-8000-000000000421' and actor_id = '00000000-0000-4000-8000-000000000402'),
  array['insert', 'update', 'delete'],
  'editor insert/update/delete on event_speakers is written to audit_logs'
);

-- 43
select is(
  (select array_agg(action order by id) from public.audit_logs
   where table_name = 'event_agenda_items' and record_id = '00000000-0000-4000-8000-000000000422' and actor_id = '00000000-0000-4000-8000-000000000402'),
  array['insert', 'update', 'delete'],
  'editor insert/update/delete on event_agenda_items is written to audit_logs'
);

-- 44
select is(
  (select array_agg(action order by id) from public.audit_logs
   where table_name = 'event_sessions' and record_id = '00000000-0000-4000-8000-000000000423' and actor_id = '00000000-0000-4000-8000-000000000402'),
  array['insert', 'update', 'delete'],
  'editor insert/update/delete on event_sessions is written to audit_logs'
);

-- 45
select is(
  (select array_agg(action order by id) from public.audit_logs
   where table_name = 'templates' and record_id = '00000000-0000-4000-8000-000000000424' and actor_id = '00000000-0000-4000-8000-000000000402'),
  array['insert', 'update', 'delete'],
  'editor insert/update/delete on templates is written to audit_logs'
);

-- 46
select is(
  (select array_agg(action order by id) from public.audit_logs
   where table_name = 'template_sections' and record_id = '00000000-0000-4000-8000-000000000425' and actor_id = '00000000-0000-4000-8000-000000000402'),
  array['insert', 'update', 'delete'],
  'editor insert/update/delete on template_sections is written to audit_logs'
);

-- 47
select is(
  (select array_agg(action order by id) from public.audit_logs
   where table_name = 'template_bundles' and record_id = '00000000-0000-4000-8000-000000000426' and actor_id = '00000000-0000-4000-8000-000000000402'),
  array['insert', 'update', 'delete'],
  'editor insert/update/delete on template_bundles is written to audit_logs'
);

-- ===== authenticated user without profile =====
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000403', true);
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000403","role":"authenticated"}', true);
set local role authenticated;

-- 48
select is(
  (select count(*)::int from public.templates),
  0,
  'user without profile cannot read templates'
);

-- 49
select throws_ok(
  $$insert into public.event_speakers (event_id, name, role_title) values ('00000000-0000-4000-8000-000000000411', 'X', 'Y')$$,
  '42501',
  null,
  'user without profile cannot insert into event_speakers'
);

-- 50
select throws_ok(
  $$insert into public.event_agenda_items (event_id, title) values ('00000000-0000-4000-8000-000000000411', 'X')$$,
  '42501',
  null,
  'user without profile cannot insert into event_agenda_items'
);

-- 51
select throws_ok(
  $$insert into public.event_sessions (event_id, starts_at, title) values ('00000000-0000-4000-8000-000000000411', now(), 'X')$$,
  '42501',
  null,
  'user without profile cannot insert into event_sessions'
);

-- 52
select throws_ok(
  $$insert into public.templates (slug, stage, title, summary, formats) values ('hack-v2', 1, 'X', 'Y', '{notion}')$$,
  '42501',
  null,
  'user without profile cannot insert into templates'
);

-- 53
select throws_ok(
  $$insert into public.template_sections (template_id, title) values ('00000000-0000-4000-8000-000000000413', 'X')$$,
  '42501',
  null,
  'user without profile cannot insert into template_sections'
);

-- 54
select throws_ok(
  $$insert into public.template_bundles (eyebrow, title, description) values ('E', 'X', 'D')$$,
  '42501',
  null,
  'user without profile cannot insert into template_bundles'
);

-- 55
select throws_ok(
  $$insert into storage.objects (bucket_id, name) values ('media', 'templates/no-profile.png')$$,
  '42501',
  null,
  'user without profile cannot upload to media/templates/'
);

select * from finish();
rollback;
