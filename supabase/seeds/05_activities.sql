-- T-05 activities. Photos exported from Figma (project/public/images/activities); emoji is the fallback
insert into public.activities (emoji, title, description, image_caption, sort_order)
select v.emoji, v.title, v.description, v.image_caption, v.sort_order
from (
  values
    ('🎙️', 'Sharing Session', 'Webinar rutin bareng praktisi product, terbuka untuk umum.', 'SHARING SESSION #5 · ZOOM', 1),
    ('💬', 'Diskusi Grup', 'Tanya jawab dan ngobrol santai seputar product di grup komunitas.', 'DISKUSI · ONLINE', 2),
    ('🤝', 'Kolaborasi', 'Bagi-bagi project dan kerja bareng sesama member lintas perusahaan.', 'IPC 2025', 3),
    ('📍', 'Gathering & Event', 'Ketemu langsung di event offline dan acara bareng partner komunitas.', 'IPC 2025 · MAIN STAGE', 4)
) as v(emoji, title, description, image_caption, sort_order)
where not exists (
  select 1 from public.activities a where a.title = v.title
);

-- Fill captions on rows seeded before v0.5 (never overwrites a caption set in the CMS)
update public.activities a
set image_caption = v.image_caption
from (
  values
    ('Sharing Session', 'SHARING SESSION #5 · ZOOM'),
    ('Diskusi Grup', 'DISKUSI · ONLINE'),
    ('Kolaborasi', 'IPC 2025'),
    ('Gathering & Event', 'IPC 2025 · MAIN STAGE')
) as v(title, image_caption)
where a.title = v.title
  and a.image_caption is null;

-- Fill photos on rows without one (never overwrites a CMS upload)
update public.activities a
set image_path = v.image_path
from (
  values
    ('Sharing Session', 'images/activities/sharing-session.png'),
    ('Diskusi Grup', 'images/activities/diskusi-grup.png'),
    ('Kolaborasi', 'images/activities/kolaborasi.png'),
    ('Gathering & Event', 'images/activities/gathering-event.png')
) as v(title, image_path)
where a.title = v.title
  and a.image_path is null;
