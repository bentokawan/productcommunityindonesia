-- T-23 templates, T-24 sections, T-25 bundle, T-11 template FAQs (Figma "Template" listing + detail).
-- Prices follow the listing frame. Conflict DQ-1: the home section shows "GRATIS" for PRD Template and
-- Roadmap Now / Next / Later, the listing shows Rp49.000; the listing value is used here.
-- Columns not in Figma stay null (description, cover_path, purchase_url); last_updated_on is only known for PRD.

insert into public.templates (slug, stage, title, summary, price_idr, formats, sort_order, is_published, is_featured)
values
  ('problem-statement-canvas', 1, 'Problem Statement Canvas', 'Petain masalah, siapa yang kena, dan buktinya dalam satu halaman.', 0, '{figjam}', 1, true, true),
  ('user-interview-guide', 1, 'User Interview Guide', 'Daftar pertanyaan, script pembuka, dan lembar rangkuman insight.', 29000, '{notion}', 2, true, false),
  ('sprint-release-checklist', 4, 'Sprint & Release Checklist', 'Checklist dari kickoff sampai rilis, biar nggak ada yang kelewat.', 29000, '{notion}', 7, true, false),
  ('release-notes-template', 4, 'Release Notes Template', 'Format catatan rilis buat user dan tim internal.', 19000, '{google_docs}', 8, true, false),
  ('prd-template', 2, 'PRD Template', 'Struktur PRD yang ringkas dan gampang dibaca engineer.', 49000, '{notion,google_docs}', 3, true, true),
  ('okr-metrics-tracker', 2, 'OKR & Metrics Tracker', 'Turunin tujuan jadi metrik dan pantau progresnya tiap minggu.', 39000, '{google_sheets}', 4, true, false),
  ('roadmap-now-next-later', 3, 'Roadmap Now / Next / Later', 'Roadmap yang fokus ke masalah, bukan daftar fitur.', 49000, '{notion,figma}', 5, true, true),
  ('rice-prioritization-sheet', 3, 'RICE Prioritization Sheet', 'Hitung skor RICE otomatis buat nentuin mana yang dikerjain dulu.', 0, '{google_sheets}', 6, true, false),
  ('retro-learning-log', 5, 'Retro & Learning Log', 'Catat hasil, pelajaran, dan keputusan setelah tiap rilis.', 29000, '{notion,figjam}', 9, true, false)
on conflict (slug) do nothing;

-- PRD Template detail (fills empty columns only)
update public.templates t
set
  contents_label = coalesce(t.contents_label, '7 bagian + 1 contoh'),
  license_label = coalesce(t.license_label, 'Pribadi & satu tim'),
  last_updated_on = date '2026-11-01',
  benefits = case
    when t.benefits = '{}' then array[
      'Template Notion yang tinggal diduplikat',
      'Versi Google Docs',
      'Panduan pengisian di tiap bagian',
      '1 contoh PRD yang udah terisi',
      'Update gratis kalau ada versi baru'
    ]
    else t.benefits
  end,
  audiences = case
    when t.audiences = '{}' then array['Product Manager', 'Aspiring PM', 'Founder', 'Tech Lead', 'Product Designer']
    else t.audiences
  end
where t.slug = 'prd-template'
  and t.contents_label is null;

insert into public.template_sections (template_id, title, description, sort_order)
select t.id, v.title, v.description, v.sort_order
from public.templates t
cross join (
  values
    ('Latar belakang & masalah', 'Kenapa fitur ini perlu dibikin, pakai data atau temuan riset.', 1),
    ('Tujuan & metrik sukses', 'Apa yang mau dicapai dan gimana ngukurnya.', 2),
    ('User & user stories', 'Siapa yang pakai dan apa yang mereka butuhin.', 3),
    ('Scope & non-goals', 'Yang dikerjain sekarang, dan yang sengaja nggak.', 4),
    ('Requirement & acceptance criteria', 'Detail yang dibutuhin engineer dan QA.', 5),
    ('Risiko & open questions', 'Hal yang belum pasti dan siapa yang mutusin.', 6),
    ('Rencana rilis', 'Tahapan rilis, rollout, dan komunikasinya.', 7)
) as v(title, description, sort_order)
where t.slug = 'prd-template'
  and not exists (
    select 1 from public.template_sections s where s.template_id = t.id and s.title = v.title
  );

insert into public.faqs (question, answer, sort_order, is_published, template_id)
select v.question, v.answer, v.sort_order, true, t.id
from public.templates t
cross join (
  values
    ('Bisa dipakai bareng tim?', 'Bisa. Satu pembelian buat dipakai di satu tim.', 1),
    ('Formatnya apa aja?', 'Notion dan Google Docs. Dua-duanya dikirim sekaligus.', 2),
    ('Kalau ada update gimana?', 'Versi baru dikirim ke email yang sama, tanpa biaya tambahan.', 3)
) as v(question, answer, sort_order)
where t.slug = 'prd-template'
  and not exists (
    select 1 from public.faqs f where f.template_id = t.id and f.question = v.question
  );

insert into public.template_bundles (eyebrow, title, description, price_idr, price_original_idr, purchase_url, sort_order, is_published)
select
  'BUNDLE 5 TAHAP · 9 TEMPLATE',
  'Semua template, dari kenali masalah sampai belajar.',
  'Satu paket buat ngejalanin product step by step. Sekali beli, update template berikutnya gratis.',
  199000,
  243000,
  null,
  1,
  true
where not exists (
  select 1 from public.template_bundles b where b.title = 'Semua template, dari kenali masalah sampai belajar.'
);

-- Covers exported from the Figma listing previews (never overwrites a CMS upload)
update public.templates
set cover_path = 'images/templates/' || slug || '.png'
where cover_path is null
  and slug in (
    'problem-statement-canvas', 'user-interview-guide', 'prd-template',
    'okr-metrics-tracker', 'roadmap-now-next-later', 'rice-prioritization-sheet',
    'sprint-release-checklist', 'release-notes-template', 'retro-learning-log'
  );

update public.templates
set description = 'Struktur PRD yang ringkas dan gampang dibaca engineer. Lengkap dengan panduan pengisian dan satu contoh PRD yang udah terisi.'
where slug = 'prd-template' and description is null;
