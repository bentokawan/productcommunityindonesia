-- T-04 partners: collaboration partners (kind 'partner') + "Praktisi yang sharing" strip (kind 'speaker_company')
insert into public.partners (name, url, kind, sort_order)
values
  ('Riung Connect', null, 'partner', 1),
  ('Indonesia Product Conference', null, 'partner', 2),
  ('Bisain.', null, 'partner', 3),
  ('Coptera', null, 'partner', 4),
  ('rubythalib.ai', null, 'partner', 5),
  ('BCA Digital', null, 'speaker_company', 1),
  ('DOKU', null, 'speaker_company', 2),
  ('HelloFresh', null, 'speaker_company', 3),
  ('Kitahire', null, 'speaker_company', 4),
  ('Verita Informatika', null, 'speaker_company', 5),
  ('nawaetu.com', null, 'speaker_company', 6)
on conflict (name) do nothing;
