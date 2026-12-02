-- T-07 detail columns, T-20 speaker, T-21 agenda for Riung Class #1 (Figma "Detail Event").
-- Price box values and benefits are Figma samples ("contoh") and live in 91_sample_paid_class.sql.
-- Only fills empty columns, so re-running never overwrites CMS edits.

update public.events e
set
  summary = coalesce(e.summary, 'Kamu lagi bikin produk, atau cuma bikin fitur? Cerita soal niat, strategi, dan impact di balik sebuah produk.'),
  description = coalesce(e.description, 'Banyak tim sibuk ngirim fitur tiap sprint, tapi lupa nanya kenapa produk itu harus ada. Di sesi ini, Hadian Rahmat cerita soal niat, strategi, dan impact di balik sebuah produk, biar yang kamu bangun beneran bawa perubahan, bukan cuma nambah fitur.'),
  format_label = coalesce(e.format_label, 'Live webinar · Online'),
  partner_id = coalesce(e.partner_id, (select p.id from public.partners p where p.name = 'Riung Connect')),
  audiences = case
    when e.audiences = '{}' then array['Product Manager', 'Product Designer', 'Engineer', 'Founder', 'Mahasiswa & career switcher']
    else e.audiences
  end
where e.slug = 'riung-class-1-building-a-product-with-purpose';

insert into public.event_speakers (event_id, kind, name, role_title, sort_order)
select e.id, 'speaker', 'Hadian Rahmat', 'Founder nawaetu.com', 1
from public.events e
where e.slug = 'riung-class-1-building-a-product-with-purpose'
  and not exists (
    select 1 from public.event_speakers s where s.event_id = e.id and s.name = 'Hadian Rahmat'
  );

insert into public.event_agenda_items (event_id, tag, title, description, sort_order)
select e.id, v.tag, v.title, v.description, v.sort_order
from public.events e
cross join (
  values
    ('NIAT', 'Menemukan “why” di balik produkmu', 'Kenapa produk ini harus ada, dan buat siapa?', 1),
    ('STRATEGI', 'Mengubah niat jadi product strategy', 'Biar tiap keputusan punya arah yang sama.', 2),
    ('IMPACT', 'Mengukur impact, bukan cuma output', 'Tahu mana yang beneran bawa perubahan.', 3)
) as v(tag, title, description, sort_order)
where e.slug = 'riung-class-1-building-a-product-with-purpose'
  and not exists (
    select 1 from public.event_agenda_items a where a.event_id = e.id and a.title = v.title
  );

-- Speaker photo from the Figma detail frame (never overwrites a CMS upload)
update public.event_speakers
set photo_path = 'images/speakers/hadian-rahmat.png'
where name = 'Hadian Rahmat' and photo_path is null;
