-- T-08 event categories = Figma tabs: Sharing Session · Collaboration · Workshop · Class (DB-5)

-- Databases seeded before v0.5: rename riung-class -> collaboration, keeping its id
update public.event_categories
set slug = 'collaboration', name = 'Collaboration'
where slug = 'riung-class'
  and not exists (select 1 from public.event_categories c where c.slug = 'collaboration');

insert into public.event_categories (slug, name, sort_order)
values
  ('sharing-session', 'Sharing Session', 1),
  ('collaboration', 'Collaboration', 2),
  ('workshop', 'Workshop', 3),
  ('class', 'Class', 4)
on conflict (slug) do update
set name = excluded.name, sort_order = excluded.sort_order;
