# DATABASE — Struktur Data PCI

| Atribut | Nilai |
|---------|-------|
| Status | v0.5 DRAFT — 2026-12-01 · menunggu persetujuan user sebelum migrasi dibuat (AGENTS §7.1) |
| Sumber kebutuhan | Figma `bJ868M567aVbqftHEQFMyB` ("Product Community Indonesia (Copy)"), page **Web Ready To dev** (`2841:442`) |
| Basis | Skema v0.4 di [ARCHITECTURE §4](ARCHITECTURE.md#4-skema-data) (T-01 – T-15, migrasi `20261124*`). Dokumen ini **menambah**, tidak menulis ulang |
| Dokumen terkait | [PRD](PRD.md) · [ARCHITECTURE](ARCHITECTURE.md) · [AGENTS](AGENTS.md) · [plan](plan/2026-12-01-figma-pages-database-cms.md) |

Konvensi (PK uuid, `created_at`/`updated_at`, `sort_order`, `is_published`, check teks/URL/path/slug, schema `private`) mengikuti [ARCHITECTURE §4.1](ARCHITECTURE.md#41-konvensi). Dokumen ini hanya mencatat yang baru.

---

## 1. Peta Figma → data

Enam section di page *Web Ready To dev*, masing-masing punya frame Desktop 1440, Tablet 768, Mobile 390.

| Section Figma (node) | Halaman | Data yang dibutuhkan | Tabel |
|---|---|---|---|
| PCI Website · MVP Komunitas (`2841:443`) | `/` | Hero, strip partner + strip "Praktisi yang sharing", kartu kegiatan **dengan foto + caption**, 6 event terbaru + harga, 3 template unggulan, **5 pengurus**, FAQ | T-01 – T-07, T-10, T-11, T-23 |
| Semua Webinar & Class (`2851:4052`) | `/webinar` | 3 angka header, pencarian, tab 5 kategori, daftar "Akan datang"/"Sudah lewat" dengan chip harga, "Muat lebih banyak" | T-02 (`scope=events`), T-07, T-08 |
| Detail Event (`2851:3277`) | `/webinar/[slug]` (`layout=single`) | Header + meta (tanggal, waktu, format, kolaborasi), kotak harga 4 state, tentang, agenda bernomor, benefit, chip audiens, pembicara berfoto, 3 "Sesi lainnya", sticky bar mobile | T-07, T-20, T-21 |
| Detail Class (`2851:4553`) | `/webinar/[slug]` (`layout=multi_session`) | Batch, strip 5 sesi, harga early bird, kurikulum per tahap, cara belajar, mentor, audiens, FAQ khusus class | T-07, T-20, T-22, T-11 |
| Template (listing) (`2852:5487`) | `/template` | 3 angka header, bundle, filter 5 tahap, kartu template (harga/format) | T-02 (`scope=templates`), T-23, T-25 |
| Template (detail) (`2852:7147`) | `/template/[slug]` | Header + meta (format, isi, update, lisensi), kotak harga + tautan bundle, "Isi template" bernomor, benefit, audiens, FAQ khusus template, 3 "Template lainnya" | T-23, T-24, T-25, T-11 |

Sticky bar, state harga, dan frame "Menu Open" tidak punya data sendiri.

## 2. Keputusan desain data

| # | Keputusan | Alasan |
|---|-----------|--------|
| DB-1 | **Tidak ada tabel pendaftaran/pembayaran.** Tombol "Daftar", "Beli", "Masuk waiting list" menaut ke `registration_url` / `purchase_url` eksternal | PRD Non-Goals; F-13 tetap Phase 2. Catatan Figma ke dev: field per event = tipe, harga, kuota, benefit, metode bayar, link daftar |
| DB-2 | **State harga tidak disimpan**, diturunkan di query layer dari `starts_at`, `capacity`, `participant_count`, `price_idr` (lihat §5) | Tidak bisa basi/bertentangan |
| DB-3 | `participant_count` **diisi manual** oleh pengurus | Tanpa tabel registrasi, tidak ada sumber hitung otomatis |
| DB-4 | Layout detail dipilih eksplisit lewat `events.layout` (`single` / `multi_session`), bukan ditebak dari ada-tidaknya sesi | Form CMS bisa menampilkan bagian Kurikulum/Mentor hanya untuk class |
| DB-5 | Kategori event = tab di Figma: **Sharing Session · Collaboration · Workshop · Class**. `riung-class` diganti nama jadi `collaboration` (id tetap) | Chip kartu Riung Class #1 di Figma berbunyi "Collaboration"; label edisi tetap "RIUNG CLASS #1" |
| DB-6 | `events.speakers` (satu baris teks untuk kartu) **dipertahankan** dan `event_speakers` ditambah untuk blok detail | Baris kartu di Figma tidak bisa direproduksi dari data terstruktur ("A & B · Perusahaan"). Duplikasi diterima; form CMS mengisi baris kartu otomatis dari daftar pembicara bila kosong |
| DB-7 | Daftar teks pendek (benefit, chip audiens) = kolom `text[]` dengan check `private.is_text_list`. Daftar terstruktur (agenda, sesi, isi template) = tabel anak | Array cukup untuk string tunggal; tabel anak untuk yang punya judul + deskripsi + urutan |
| DB-8 | FAQ khusus event/template memakai **tabel `faqs` yang sama** (+ FK `event_id`/`template_id`) | Satu komponen CMS dan satu pola RLS. FAQ beranda = kedua FK `null` |
| DB-9 | Nama tahap ("Kenali masalah" … "Belajar") ada di kode (`src/content/stages.ts`), DB hanya menyimpan angka 1–5 | Mengikuti pola AD-6; tahap = logo PCI, tidak berubah |
| DB-10 | Angka di header listing = baris `site_stats` dengan kolom `scope` baru (`home`, `events`, `templates`) | Satu mekanisme yang bisa diedit CMS. Risiko: angka bisa tidak sinkron dengan jumlah baris sebenarnya |
| DB-11 | Cover template = gambar unggahan (`cover_path`, boleh kosong → placeholder bermerek) | Mockup di Figma disusun manual, tidak bisa digenerate dari data |

## 3. ERD (tambahan v0.5)

```mermaid
erDiagram
  event_categories ||--o{ events : categorizes
  partners ||--o{ events : "collab (optional)"
  events ||--o{ event_speakers : has
  events ||--o{ event_agenda_items : has
  events ||--o{ event_sessions : "class only"
  events ||--o{ faqs : "scoped (optional)"
  templates ||--o{ template_sections : has
  templates ||--o{ faqs : "scoped (optional)"
  template_bundles }o--|| templates : "lists all (by rule)"
  events {
    uuid id PK
    event_layout layout
    int price_idr
    int price_original_idr
    int capacity
    int participant_count
    text registration_url
    text_array benefits
    text_array audiences
  }
  templates {
    uuid id PK
    text slug UK
    smallint stage
    int price_idr
    template_format_array formats
    text purchase_url
    bool is_featured
  }
```

## 4. Perubahan tabel yang sudah ada

| Tabel | Perubahan | Migrasi |
|---|---|---|
| T-01 `site_settings` | Key baru `admin_whatsapp_url` (tombol "Tanya admin via WhatsApp ↗"). Ganti `site_settings_key_check` dan `site_settings_url_check` | `…0100_site_content_v2` |
| T-02 `site_stats` | `scope text not null default 'home' check (scope in ('home','events','templates'))` | `…0100` |
| T-04 `partners` | `kind text not null default 'partner' check (kind in ('partner','speaker_company'))` (baris kedua strip: BCA Digital, DOKU, HelloFresh, Kitahire, Verita Informatika, nawaetu.com) | `…0100` |
| T-05 `activities` | `image_path text null` (path check), `image_caption text null` (≤ 60), `emoji` jadi nullable, `check (emoji is not null or image_path is not null)` | `…0100` |
| T-07 `events` | Kolom baru §4.1. `instagram_url` jadi nullable. Kategori: `riung-class` → `collaboration`, tambah `workshop`, `class` | `…0200_events_detail` |
| T-11 `faqs` | `event_id uuid null references events on delete cascade`, `template_id uuid null references templates on delete cascade`, `check (num_nonnulls(event_id, template_id) <= 1)`, index pada kedua FK | `…0400_faqs_scoped` |

### 4.1 Kolom baru `events`

| Kolom | Tipe & constraint | Dipakai di |
|---|---|---|
| `layout` | `event_layout` enum (`single`,`multi_session`) not null default `single` | pilih template detail |
| `summary` | text null, 1–240 | kalimat di bawah judul header |
| `description` | text null, 1–1500 | "Tentang sesi ini" / "Tentang class ini" |
| `format_label` | text null, ≤ 60 | "Live webinar · Online", "Live via Zoom" |
| `duration_label` | text null, ≤ 60 | "5 sesi × 90 menit" |
| `partner_id` | uuid null FK `partners` `on delete set null` | "KOLABORASI: Riung Connect × PCI" |
| `price_idr` | int not null default 0, ≥ 0 | 0 = Gratis |
| `price_original_idr` | int null, harus `> price_idr` | harga coret (early bird) |
| `price_note` | text null, ≤ 200 | "Termasuk rekaman sesi, slide materi, dan e-certificate." |
| `payment_note` | text null, ≤ 200 | "Bayar via transfer bank atau QRIS. Link Zoom dikirim ke email H-1." |
| `capacity` | int null, > 0 | "Kuota 50 peserta" |
| `participant_count` | int not null default 0, ≥ 0, `<= capacity` bila kuota ada | "50 / 50 peserta", "Peserta 50 orang" |
| `registration_url` | text null, `^https://`, ≤ 500 | tombol Daftar / Waiting list |
| `benefits` | `text[]` not null default `{}`, maks 8 butir × 120 | "Yang kamu dapet" / "Cara belajarnya" |
| `audiences` | `text[]` not null default `{}`, maks 8 butir × 40 | chip "Cocok buat kamu yang" |

Kolom lama yang tetap: `slug`, `category_id`, `edition_label` (class: "Batch 1"), `title`, `speakers`, `poster_path`, `starts_at`, `instagram_url` (opsional), `is_published`.

## 5. Tabel baru

Semua tabel baru: RLS aktif di migrasi yang sama, trigger `set_updated_at`, trigger audit `private.log_change()`, `comment on table`.

### T-20 `event_speakers` — Pembicara (webinar) & mentor (class)
`event_id` FK cascade · `kind` text `('speaker','mentor')` default `speaker` · `name` 1–80 · `role_title` 1–120 ("Founder nawaetu.com") · `photo_path` null · `sort_order`. Index `(event_id, sort_order)`.

### T-21 `event_agenda_items` — "Yang bakal dibahas"
`event_id` FK cascade · `tag` text null ≤ 20 ("NIAT") · `title` 1–120 · `description` text null ≤ 240 · `sort_order`. Nomor "01/02/03" dibuat dari urutan, tidak disimpan.

### T-22 `event_sessions` — Kurikulum class
`event_id` FK cascade · `stage` smallint null `between 1 and 5` · `starts_at` timestamptz not null · `title` 1–120 · `description` text null ≤ 240 · `sort_order`. Strip "SAB, 9 JAN" di header = `starts_at`.

### T-23 `templates`
| Kolom | Tipe & constraint |
|---|---|
| `slug` | unique, pola slug, ≤ 80 |
| `stage` | smallint not null `between 1 and 5` |
| `title` | 1–80 |
| `summary` | 1–160 (kartu) |
| `description` | text null ≤ 400 (header detail) |
| `price_idr` | int not null default 0, ≥ 0 |
| `formats` | `template_format[]` not null, 1–4 item. Enum `template_format`: `notion`, `google_docs`, `google_sheets`, `figma`, `figjam` |
| `cover_path` | text null (path check) |
| `contents_label` | text null ≤ 60 ("7 bagian + 1 contoh") |
| `license_label` | text null ≤ 60 ("Pribadi & satu tim") |
| `last_updated_on` | date not null default `current_date` |
| `purchase_url` | text null `^https://` |
| `benefits` / `audiences` | `text[]` seperti `events` |
| `sort_order` · `is_published` · `is_featured` | `is_featured` = tampil di beranda (maks 3 ditampilkan, urut `sort_order`) |

Index `(is_published, stage, sort_order)`.

### T-24 `template_sections` — "Isi template"
`template_id` FK cascade · `title` 1–80 · `description` text null ≤ 200 · `sort_order`.

### T-25 `template_bundles`
`eyebrow` ≤ 60 ("BUNDLE 5 TAHAP · 9 TEMPLATE") · `title` ≤ 100 · `description` ≤ 240 · `price_idr` ≥ 0 · `price_original_idr` null `> price_idr` · `purchase_url` null `^https://` · `sort_order` · `is_published`. Situs menampilkan baris published pertama.

### Fungsi baru (schema `private`)
| Fungsi | Jenis | Fungsi |
|---|---|---|
| `is_text_list(arr text[], max_items int, max_len int)` | `immutable`, `execute` untuk `authenticated` | true bila `cardinality(arr) <= max_items` dan setiap elemen `btrim` berpanjang 1–`max_len` |

## 6. Aturan turunan (query layer)

| Aturan | Definisi |
|---|---|
| `endsAt` | layout `single`: `starts_at`. `multi_session`: `max(event_sessions.starts_at)`. Event dianggap selesai bila `now > endsAt + 3 jam` (`EVENT_END_GRACE_HOURS`) |
| State kotak harga | `selesai` bila selesai · `penuh` bila `capacity` ada dan `participant_count >= capacity` · `gratis` bila `price_idr = 0` · selain itu `berbayar` |
| Label harga | `price_idr = 0` → "GRATIS", selain itu `Rp` + angka format `id-ID` ("Rp49.000") |
| Akan datang / Sudah lewat | belum selesai (naik menurut `starts_at`) / sudah selesai (turun) |
| Webinar berikutnya | event published belum selesai dengan `starts_at` paling awal |
| Sesi lainnya | 3 event published lain, kategori sama dulu, lalu terbaru |
| Template lainnya | 3 template published berikutnya menurut `(stage, sort_order)` setelah template ini, melingkar |
| Pencarian `/webinar` | `ilike` pada `title`, `speakers`, `edition_label` (server, `?q=`) |
| Muat lebih banyak | `?n=<jumlah>`, naik 12, maks 96, divalidasi zod |

## 7. RLS, audit, storage

| Tabel | anon SELECT | staff SELECT | editor & admin tulis |
|---|---|---|---|
| T-20, T-21, T-22 | baris yang `exists` event published (subquery ke `events` sudah disaring RLS-nya) | semua | ✔ |
| T-23, T-25 | `is_published` | semua | ✔ |
| T-24 | baris yang `exists` template published | semua | ✔ |
| T-11 `faqs` | `is_published`, dan bila `event_id`/`template_id` terisi induknya harus published (`exists` ke `events`/`templates` yang sudah disaring RLS; policy `faqs_select_public` dibuat ulang di `…0500`). **Query beranda wajib `event_id is null and template_id is null`** | semua | ✔ |

- Matriks izin modul: Template, Bundle, Pembicara/Agenda/Sesi mengikuti Webinar (editor + admin).
- Storage bucket `media`: folder baru `templates/`, `speakers/`, `activities/`. Policy insert/update/delete di `20261124001000` mengunci daftar folder, jadi harus dibuat ulang di migrasi baru.
- `/api/revalidate` dan Database Webhook: tambah tabel baru ke daftar yang dikenal.

## 8. Urutan migrasi & seed

| File migrasi | Isi |
|---|---|
| `20261201000100_site_content_v2.sql` | T-01, T-02, T-04, T-05 (§4) |
| `20261201000200_events_detail.sql` | enum `event_layout`, fungsi `is_text_list`, kolom `events`, rename kategori, T-20, T-21, T-22 |
| `20261201000300_templates.sql` | enum `template_format`, T-23, T-24, T-25 |
| `20261201000400_faqs_scoped.sql` | FK pada T-11 |
| `20261201000500_cms_write_policies_v2.sql` | policy staff + trigger audit tabel baru |
| `20261201000600_storage_media_folders_v2.sql` | policy storage dengan folder baru |

Seed (idempoten): ubah `02`, `04`, `05`, `07`, `08`, `09` (tambah pengurus ke-5 "Bagas · Web Developer"); baru `11_event_details`, `12_templates`, `13_site_stats_scopes`. Nilai harga template & bundle di `12_templates.sql` diambil langsung dari frame Figma Template Listing (catatan: konflik harga beranda `GRATIS` vs listing `Rp49.000` masih terbuka di `DQ-1`). Nilai yang Figma tandai **contoh** pada kotak harga event (Rp49.000, kuota 50, Product Thinking Class batch 1) masuk `supabase/seeds/91_sample_paid_class.sql` yang hanya untuk lokal/e2e, bukan seed konten production.

## 9. Pertanyaan terbuka

| # | Pertanyaan |
|---|---|
| DQ-1 | Figma tidak konsisten: kartu beranda menulis template **GRATIS**, listing menulis **Rp49.000** untuk template yang sama. Mana yang benar? |
| DQ-2 | Daftar 8 webinar belum lengkap (seed 6). Dua sisanya? |
| DQ-3 | "Urutkan: Terpopuler" di listing template: tidak ada data popularitas. Default plan: label statis, urut `sort_order` |
| DQ-4 | Harga, kuota, dan metode bayar per event: siapa yang menerima pembayaran dan lewat apa (`registration_url`)? |
