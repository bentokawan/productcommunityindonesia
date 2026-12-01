-- LOCAL / E2E ONLY. Never run against staging or production (see ARCHITECTURE §3.2).
-- Values Figma marks as samples ("contoh"):
--   1. Riung Class #1 price-box benefits.
--   2. Product Thinking Class (Batch 1), the multi_session class template.
-- Not in Figma, filled only so the sample row satisfies not-null columns: slug (from the title),
-- speakers / poster_path (Figma shows "Nama Mentor" placeholders, no poster), registration_url
-- (example.com placeholder), session times 2-5 (only session 1 shows 10.00 WIB).

update public.events e
set benefits = array[
  'Sesi live 90 menit + tanya jawab',
  'Rekaman sesi, akses 30 hari',
  'Slide materi dari pembicara',
  'E-certificate peserta'
]
where e.slug = 'riung-class-1-building-a-product-with-purpose'
  and e.benefits = '{}';

insert into public.events (
  slug, category_id, edition_label, title, speakers, poster_path, starts_at, is_published,
  layout, summary, description, format_label, duration_label,
  price_idr, price_original_idr, price_note, payment_note, capacity, registration_url,
  benefits, audiences
)
select
  'product-thinking-class-batch-1',
  c.id,
  'Batch 1',
  'Product Thinking Class',
  'Nama Mentor · Role · Perusahaan',
  'placeholders/webinar-1.svg',
  '2027-01-09T10:00:00+07:00'::timestamptz,
  true,
  'multi_session',
  '5 sesi live buat ngelatih cara mikir product, step by step dari kenali masalah sampai belajar dari hasilnya.',
  'Class ini buat kamu yang pengen punya cara mikir product yang runtut. Tiap sesi ngikutin satu tahap dari logo PCI: kenali masalah, rumuskan, rancang, bangun, dan belajar. Ada studi kasus dan tugas kecil, biar materinya langsung kepake di kerjaan.',
  'Live via Zoom',
  '5 sesi × 90 menit',
  299000,
  349000,
  'Harga early bird sampai 31 Des 2026. Setelah itu Rp349.000.',
  'Bayar via transfer bank atau QRIS. Kalau kuota penuh, kamu masuk waiting list batch berikutnya.',
  30,
  'https://example.com/daftar/product-thinking-class',
  array[
    '5 sesi live 90 menit via Zoom',
    'Tugas kecil tiap sesi + feedback mentor',
    'Grup diskusi khusus peserta',
    'Rekaman tiap sesi',
    'Sertifikat setelah semua tugas selesai'
  ],
  array['Aspiring PM', 'Product Manager junior', 'Product Designer', 'Engineer', 'Founder']
from public.event_categories c
where c.slug = 'class'
on conflict (slug) do nothing;

insert into public.event_sessions (event_id, stage, starts_at, title, description, sort_order)
select e.id, v.stage, v.starts_at::timestamptz, v.title, v.description, v.stage
from public.events e
cross join (
  values
    (1, '2027-01-09T10:00:00+07:00', 'Nemuin masalah yang layak diselesaikan', 'Riset singkat, ngobrol sama user, dan cara milih masalah yang penting.'),
    (2, '2027-01-16T10:00:00+07:00', 'Ngubah temuan jadi problem statement', 'Framing masalah, hipotesis, dan metrik sukses.'),
    (3, '2027-01-23T10:00:00+07:00', 'Dari ide ke solusi yang bisa diuji', 'Prioritas, scope MVP, dan alur pengguna.'),
    (4, '2027-01-30T10:00:00+07:00', 'Kerja bareng engineer dan designer', 'PRD ringkas, handoff, dan ngatur trade-off.'),
    (5, '2027-02-06T10:00:00+07:00', 'Ngukur hasil, lalu nentuin langkah berikutnya', 'Baca data, retro, dan iterasi.')
) as v(stage, starts_at, title, description)
where e.slug = 'product-thinking-class-batch-1'
  and not exists (
    select 1 from public.event_sessions s where s.event_id = e.id and s.title = v.title
  );

insert into public.faqs (question, answer, sort_order, is_published, event_id)
select v.question, v.answer, v.sort_order, true, e.id
from public.events e
cross join (
  values
    ('Kalau nggak bisa ikut live gimana?', 'Ada rekaman tiap sesi, dan tugasnya tetap bisa dikumpulin sebelum sesi berikutnya.', 1),
    ('Perlu pengalaman jadi PM dulu?', 'Nggak. Class ini dirancang buat yang baru mulai maupun yang mau ngerapiin cara kerjanya.', 2),
    ('Bisa refund?', 'Bisa refund penuh sampai H-3 sebelum sesi pertama.', 3)
) as v(question, answer, sort_order)
where e.slug = 'product-thinking-class-batch-1'
  and not exists (
    select 1 from public.faqs f where f.event_id = e.id and f.question = v.question
  );
