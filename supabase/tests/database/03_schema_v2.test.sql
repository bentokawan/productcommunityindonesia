begin;
select plan(26);

-- Fixtures (self-contained, independent of seeds)
insert into public.event_categories (id, slug, name, sort_order)
values ('00000000-0000-4000-8000-000000000001', 'test-category-v2', 'Test Category', 90);

insert into public.partners (id, name, kind)
values ('00000000-0000-4000-8000-000000000002', 'Test Partner V2', 'partner');

insert into public.events (id, slug, category_id, edition_label, title, speakers, poster_path, starts_at, partner_id)
values (
  '00000000-0000-4000-8000-000000000003',
  'test-event-v2',
  '00000000-0000-4000-8000-000000000001',
  '#1', 'Test Event', 'Speaker', 'events/a.png', now(),
  '00000000-0000-4000-8000-000000000002'
);

insert into public.templates (id, slug, stage, title, summary, formats)
values ('00000000-0000-4000-8000-000000000004', 'test-template-v2', 1, 'Test Template', 'Summary', '{notion}');

insert into public.event_speakers (event_id, name, role_title)
values ('00000000-0000-4000-8000-000000000003', 'Speaker A', 'Founder');

insert into public.faqs (question, answer, template_id)
values ('Template FAQ?', 'Answer', '00000000-0000-4000-8000-000000000004');

-- 1. events: price_original_idr must be greater than price_idr
select throws_ok(
  $$update public.events set price_idr = 49000, price_original_idr = 49000 where slug = 'test-event-v2'$$,
  '23514',
  null,
  'events rejects price_original_idr equal to price_idr'
);

-- 2. events: participant_count cannot exceed capacity
select throws_ok(
  $$update public.events set capacity = 50, participant_count = 51 where slug = 'test-event-v2'$$,
  '23514',
  null,
  'events rejects participant_count above capacity'
);

-- 3. events: capacity must be positive
select throws_ok(
  $$update public.events set capacity = 0 where slug = 'test-event-v2'$$,
  '23514',
  null,
  'events rejects capacity = 0'
);

-- 4. events: benefits max 8 items
select throws_ok(
  $$update public.events set benefits = array['a','b','c','d','e','f','g','h','i'] where slug = 'test-event-v2'$$,
  '23514',
  null,
  'events rejects 9 benefits'
);

-- 5. events: benefit item max 120 chars
select throws_ok(
  $$update public.events set benefits = array[repeat('x', 121)] where slug = 'test-event-v2'$$,
  '23514',
  null,
  'events rejects benefit longer than 120 chars'
);

-- 6. events: audience item cannot be blank
select throws_ok(
  $$update public.events set audiences = array['   '] where slug = 'test-event-v2'$$,
  '23514',
  null,
  'events rejects blank audience item'
);

-- 7. events: registration_url must be https
select throws_ok(
  $$update public.events set registration_url = 'http://example.com/daftar' where slug = 'test-event-v2'$$,
  '23514',
  null,
  'events rejects non-https registration_url'
);

-- 8. events: valid detail values and no instagram_url accepted
select lives_ok(
  $$update public.events
    set layout = 'multi_session', price_idr = 49000, price_original_idr = 99000,
        capacity = 50, participant_count = 50,
        benefits = array['Rekaman sesi', 'E-certificate'], audiences = array['PM pemula'],
        registration_url = 'https://example.com/daftar', instagram_url = null
    where slug = 'test-event-v2'$$,
  'events accepts valid detail values without instagram_url'
);

-- 9. event_sessions: stage between 1 and 5
select throws_ok(
  $$insert into public.event_sessions (event_id, stage, starts_at, title)
    values ('00000000-0000-4000-8000-000000000003', 6, now(), 'Sesi 6')$$,
  '23514',
  null,
  'event_sessions rejects stage 6'
);

-- 10. event_speakers: kind limited to speaker/mentor
select throws_ok(
  $$insert into public.event_speakers (event_id, kind, name, role_title)
    values ('00000000-0000-4000-8000-000000000003', 'host', 'Name', 'Role')$$,
  '23514',
  null,
  'event_speakers rejects unknown kind'
);

-- 11. event_agenda_items: tag max 20 chars
select throws_ok(
  $$insert into public.event_agenda_items (event_id, tag, title)
    values ('00000000-0000-4000-8000-000000000003', repeat('x', 21), 'Agenda')$$,
  '23514',
  null,
  'event_agenda_items rejects tag longer than 20 chars'
);

-- 12. faqs: cannot be scoped to both an event and a template
select throws_ok(
  $$insert into public.faqs (question, answer, event_id, template_id)
    values ('Q?', 'A', '00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000004')$$,
  '23514',
  null,
  'faqs rejects both event_id and template_id'
);

-- 13. site_stats: scope limited to home/events/templates
select throws_ok(
  $$insert into public.site_stats (value, label, scope) values ('10', 'Label', 'x')$$,
  '23514',
  null,
  'site_stats rejects unknown scope'
);

-- 14. site_settings: admin_whatsapp_url must be https
select throws_ok(
  $$insert into public.site_settings (key, value) values ('admin_whatsapp_url', 'http://wa.me/6281234567890')$$,
  '23514',
  null,
  'site_settings rejects non-https admin_whatsapp_url'
);

-- 15. site_settings: admin_whatsapp_url key accepted with https
select lives_ok(
  $$insert into public.site_settings (key, value) values ('admin_whatsapp_url', 'https://wa.me/6281234567890')
    on conflict (key) do update set value = excluded.value$$,
  'site_settings accepts https admin_whatsapp_url'
);

-- 16. partners: kind limited to partner/speaker_company
select throws_ok(
  $$insert into public.partners (name, kind) values ('Bad Kind Co', 'sponsor')$$,
  '23514',
  null,
  'partners rejects unknown kind'
);

-- 17. activities: requires emoji or image_path
select throws_ok(
  $$insert into public.activities (title, description) values ('No Visual', 'Desc')$$,
  '23514',
  null,
  'activities rejects row without emoji and image_path'
);

-- 18. activities: image only (no emoji) accepted
select lives_ok(
  $$insert into public.activities (title, description, image_path, image_caption)
    values ('Photo Only', 'Desc', 'activities/a.webp', 'Caption')$$,
  'activities accepts image_path without emoji'
);

-- 19. activities: image_path rejects traversal
select throws_ok(
  $$insert into public.activities (title, description, image_path) values ('Bad Path', 'Desc', '../a.webp')$$,
  '23514',
  null,
  'activities rejects image_path traversal'
);

-- 20. templates: formats needs at least one item
select throws_ok(
  $$insert into public.templates (slug, stage, title, summary, formats)
    values ('no-format', 1, 'T', 'S', '{}')$$,
  '23514',
  null,
  'templates rejects empty formats'
);

-- 21. templates: stage between 1 and 5
select throws_ok(
  $$insert into public.templates (slug, stage, title, summary, formats)
    values ('bad-stage', 0, 'T', 'S', '{notion}')$$,
  '23514',
  null,
  'templates rejects stage 0'
);

-- 22. templates: slug unique
select throws_ok(
  $$insert into public.templates (slug, stage, title, summary, formats)
    values ('test-template-v2', 2, 'Dup', 'S', '{figma}')$$,
  '23505',
  null,
  'templates rejects duplicate slug'
);

-- 23. template_bundles: price_original_idr must be greater than price_idr
select throws_ok(
  $$insert into public.template_bundles (eyebrow, title, description, price_idr, price_original_idr)
    values ('BUNDLE', 'Bundle', 'Desc', 99000, 50000)$$,
  '23514',
  null,
  'template_bundles rejects price_original_idr below price_idr'
);

-- 24. deleting an event cascades to event_speakers
delete from public.events where id = '00000000-0000-4000-8000-000000000003';
select is(
  (select count(*)::int from public.event_speakers where event_id = '00000000-0000-4000-8000-000000000003'),
  0,
  'deleting an event cascades to event_speakers'
);

-- 25. deleting a partner sets events.partner_id to null
insert into public.events (id, slug, category_id, edition_label, title, speakers, poster_path, starts_at, partner_id)
values (
  '00000000-0000-4000-8000-000000000005',
  'test-event-v2-partner',
  '00000000-0000-4000-8000-000000000001',
  '#2', 'Test Event 2', 'Speaker', 'events/b.png', now(),
  '00000000-0000-4000-8000-000000000002'
);
delete from public.partners where id = '00000000-0000-4000-8000-000000000002';
select ok(
  (select partner_id is null from public.events where id = '00000000-0000-4000-8000-000000000005'),
  'deleting a partner sets events.partner_id to null'
);

-- 26. deleting a template cascades to its scoped faqs
delete from public.templates where id = '00000000-0000-4000-8000-000000000004';
select is(
  (select count(*)::int from public.faqs where template_id = '00000000-0000-4000-8000-000000000004'),
  0,
  'deleting a template cascades to scoped faqs'
);

select * from finish();
rollback;
