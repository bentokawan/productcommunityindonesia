-- T-02 listing-page header stats (scope 'events' = /webinar, 'templates' = /template).
-- Figma renders the labels uppercase via style; stored lowercase.
insert into public.site_stats (scope, value, label, sort_order)
select v.scope, v.value, v.label, v.sort_order
from (
  values
    ('events', '8', 'sesi sejak Mei 2025', 1),
    ('events', '10+', 'praktisi pernah sharing', 2),
    ('events', '1000+', 'member komunitas', 3),
    ('templates', '9', 'template', 1),
    ('templates', '5', 'tahap, sesuai logo PCI', 2),
    ('templates', '4', 'format: Notion, Docs, Sheets, Figma', 3)
) as v(scope, value, label, sort_order)
where not exists (
  select 1 from public.site_stats s where s.scope = v.scope and s.label = v.label
);
