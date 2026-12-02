# ARCHITECTURE

| Atribut | Nilai |
|---------|-------|
| Status | v0.5 — 2026-12-01 (skema v2, halaman Figma *Web Ready To dev*, CMS `/admin` v2) |
| Stack | Next.js 16 (App Router, TypeScript) · Tailwind CSS v4 · Supabase (Postgres, Auth, Storage) · Vercel |
| Dokumen terkait | [PRD](PRD.md) · [database](database.md) · [design-web](design/design-web.md) · [design-admin](design/design-admin.md) · [AGENTS](AGENTS.md) |

---

## 1. Keputusan Arsitektur

| # | Keputusan | Alasan | Konsekuensi |
|---|-----------|--------|-------------|
| AD-1 | Memakai **React Server Components** secara default | Hampir semua konten read-only, jadi JS di klien minim dan SEO bagus | Client Component hanya untuk MobileMenu, HeroSlider, Tabs webinar, Accordion, dan form/interaksi CMS |
| AD-2 | Halaman publik **statis + on-demand revalidation** (cache bertag) | Konten jarang berubah, sehingga halaman bisa disajikan dari CDN | Butuh `revalidateTag` dari webhook Supabase dan dari Server Action CMS |
| AD-3 | Supabase dipakai sebagai **backend konten**. Satu-satunya editor untuk pengurus adalah **CMS `/admin`**, sudah ada saat launch. Supabase Studio hanya untuk engineer (migrasi, darurat) | Pengurus bisa update konten tanpa deploy (G-4) tanpa akses langsung ke database | Validasi data di constraint DB, bukan hanya di form. CMS masuk jalur kritis launch |
| AD-4 | Halaman detail event/class (`/webinar/[slug]`, `F-21`) dan katalog/detail template (`/template*`, `F-22`) kini ada di MVP dengan pendaftaran/pemesanan lewat tautan eksternal (`registration_url`, `purchase_url`, `admin_whatsapp_url`) | Mengikuti 6 section Figma *Web Ready To dev* tanpa membangun checkout/registrasi internal | Form registrasi internal (`F-13`) dan newsletter (`F-14`) tetap Phase 2 |
| AD-5 | Gambar disimpan di **Supabase Storage** (bucket `media`) dan ditampilkan lewat `next/image` | Pengurus bisa upload sendiri | `images.remotePatterns` diarahkan ke host Supabase |
| AD-6 | Visi & Misi (F-04) disimpan **di kode** (`src/content/about.ts`) | Kontennya statis dan jarang berubah | Perubahan dilakukan lewat PR, tidak ada modul CMS |
| AD-7 | Filter tab webinar dijalankan **di klien** atas data yang sudah dimuat | Jumlah datanya kecil (≤ 6) | `/webinar` memakai filter server via search param |
| AD-8 | Tidak memakai state library global | Tidak ada state yang dipakai lintas halaman | Cukup `useState` lokal + URL |
| AD-9 | **CMS custom** di route group `src/app/(admin)/admin`, satu aplikasi Next.js dengan situs publik | Satu repo, satu deploy, design token yang sama | Situs publik dan CMS dipisah lewat layout & klien Supabase yang berbeda (AD-10) |
| AD-10 | Situs publik memakai **klien anon tanpa cookie**. CMS memakai **klien cookie (`@supabase/ssr`)** | Halaman publik tetap statis/cached. CMS selalu dinamis dan per-user | Query publik dan query CMS dipisah (`lib/queries` vs `lib/queries/admin`) |
| AD-11 | **Otorisasi di-enforce oleh RLS** (role dari `profiles`). Cek role di Next.js hanya untuk UX & redirect | Server Action yang lupa cek role tetap aman | Setiap tabel butuh policy per role + pgTAP test |
| AD-12 | **Migrasi = sumber kebenaran skema**, satu file per domain, berurutan. Seed dipecah per tabel | Mudah di-review, `db reset` deterministik | Tidak memakai declarative schema / edit manual di Studio |
| AD-13 | **UI CMS mengikuti pola admin Albana Speech Academy** (Monochrome Soft), token terpisah `--admin-*` | Desain sudah teruji dan kodenya bisa di-port | Font & token admin hanya dimuat di route group `(admin)`; detail di [design/design-admin.md](design/design-admin.md) |

---

## 2. Arsitektur Sistem

```mermaid
flowchart LR
  U[Pengunjung] -->|HTTPS| V[Vercel CDN]
  V -->|hit| U
  V -->|miss / revalidate| N[Next.js · situs publik]
  N -->|anon key · SELECT published| S[(Supabase Postgres)]
  U -->|gambar via next/image| ST[Supabase Storage · media]
  A[Pengurus] -->|/admin · sesi cookie| C[Next.js · CMS]
  C -->|Supabase Auth · email/password · Google| AU[Supabase Auth]
  C -->|authenticated · RLS per role| S
  C -->|upload gambar| ST
  C -->|revalidateTag| N
  E[Engineer] -.->|Studio · darurat| S
  S -->|Database Webhook| R[/api/revalidate/]
  R -->|revalidateTag| N
  U -->|events| VA[Vercel Analytics]
  U -.->|link keluar| X[(WhatsApp · Instagram · LinkedIn)]
```

### 2.1 Lingkungan

| Env | Vercel | Supabase |
|-----|--------|----------|
| local | `pnpm dev` | Supabase CLI (`supabase start`) + `supabase/seeds/*` |
| preview | Preview Deployment per PR | Project staging |
| production | Branch `main` | Project production |

### 2.2 Environment variables

| Variabel | Scope | Dipakai di |
|----------|-------|-----------|
| `NEXT_PUBLIC_SUPABASE_URL` | publik | `lib/supabase/*`, `next.config.ts` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | publik | `lib/supabase/server.ts`, `lib/supabase/server-auth.ts` |
| `REVALIDATE_SECRET` | server | `app/api/revalidate/route.ts` |
| `NEXT_PUBLIC_SITE_URL` | publik | `lib/seo.ts`, `sitemap.ts`, redirect URL auth |
| `SUPABASE_SERVICE_ROLE_KEY` | server | `lib/supabase/admin.ts` (hanya undang/nonaktifkan user) |

- Kredensial Google OAuth **tidak** masuk app. Disimpan di Supabase Dashboard (staging/prod) dan di env Supabase CLI lokal (`SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID`, `SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET`, dirujuk `config.toml`).
- Semua env app divalidasi dengan zod di `src/lib/env.ts`. Hanya `.env.example` yang boleh di-commit.

---

## 3. Struktur Folder

### 3.1 Aplikasi

```
.
├─ .github/                          # CI workflow (working-directory: project)
├─ .gitignore
├─ AGENTS.md                         # ringkasan instruksi agent (root)
├─ docs/                             # README · PRD · ARCHITECTURE · AGENTS · design/ (design-web, design-admin) · plan/
├─ supabase/                         # lihat §3.2 (bersama untuk frontend & backend tambahan)
└─ project/                          # aplikasi Next.js (Root Directory di Vercel)
   ├─ public/                        # ornaments/ · placeholders/ · logo-pci.svg · og-default.png
   ├─ src/
   │  ├─ proxy.ts                    # refresh sesi Supabase + guard /admin/* (Next 16)
   │  ├─ app/
   │  │  ├─ layout.tsx               # <html lang="id">, font DM Sans/Mono, globals.css
   │  │  ├─ globals.css              # token situs (design-web §7) + token `.admin-shell` (design-admin §2.5)
   │  │  ├─ (site)/                  # ── situs publik (statis) ──
   │  │  │  ├─ layout.tsx            # Analytics, SpeedInsights
   │  │  │  ├─ page.tsx              # landing: F-01…F-11, F-22 (preview & PlansSection)
   │  │  │  ├─ webinar/page.tsx      # F-07 listing semua webinar & class
   │  │  │  ├─ webinar/[slug]/page.tsx # F-21 detail event & class
   │  │  │  ├─ template/page.tsx     # F-22 katalog template + bundle
   │  │  │  └─ template/[slug]/page.tsx # F-22 detail template
   │  │  ├─ (admin)/admin/           # ── CMS (dinamis, noindex) · lihat §9 ──
   │  │  ├─ api/revalidate/route.ts
   │  │  ├─ sitemap.ts · robots.ts   # F-12 (robots: disallow /admin)
   │  │  └─ not-found.tsx · error.tsx
   │  ├─ components/
   │  │  ├─ ui/                      # situs: C-03, C-05..C-08, C-19, C-22, C-26, C-51, C-53, C-57..C-59
   │  │  └─ layout/                  # C-01, C-02, C-04, C-52 (listing-hero.tsx), container.tsx, section.tsx
   │  ├─ features/
   │  │  ├─ home/                    # C-10…C-14, C-17, C-18, C-24, C-25, C-65, faq-section
   │  │  ├─ webinar/                 # webinar-section, C-20, C-21, C-54..C-56, C-60, C-61, C-66
   │  │  ├─ template/                # C-62..C-64, template-section
   │  │  └─ admin/                   # modul CMS · lihat §9.4
   │  ├─ content/
   │  │  ├─ about.ts                 # Visi & Misi
   │  │  ├─ stages.ts                # 5 tahap product lifecycle (F-22)
   │  │  └─ fallback-links.ts        # link WA/IG/LinkedIn bila site_settings gagal
   │  └─ lib/
   │     ├─ events/state.ts          # aturan turunan state harga & waktu selesai (F-21)
   │     ├─ supabase/
   │     │  ├─ server.ts             # anon, tanpa cookie → situs publik (cacheable)
   │     │  ├─ server-auth.ts        # @supabase/ssr, cookie sesi → CMS
   │     │  ├─ admin.ts              # service_role + `import "server-only"` → hanya modul Pengguna
   │     │  ├─ storage.ts            # publicUrl(path)
   │     │  └─ database.types.ts     # generated
   │     ├─ queries/                 # publik: satu file per domain, cache + tag
   │     │  └─ admin/                # CMS: tanpa cache, klien server-auth
   │     ├─ auth/                    # session.ts (requireStaff/requireAdmin) · permissions.ts
   │     ├─ env.ts · seo.ts · analytics.ts · utils.ts
   └─ tests/
      ├─ unit/                       # vitest
      └─ e2e/                        # playwright: site (360 & 1440) + admin
```

Aturan dependensi:
- `app → features → components → lib`. `components/ui` tidak boleh import dari `features` maupun `lib/queries`.
- `app/(site)` dan `features/{home,webinar}` **tidak boleh** import `lib/supabase/server-auth.ts`, `admin.ts`, `lib/auth`, atau `features/admin`. Ini menjaga halaman publik tetap statis.
- `lib/supabase/admin.ts` hanya boleh di-import oleh `features/admin/users/actions.ts`.

### 3.2 Database (`supabase/`)

```
supabase/
├─ config.toml                        # [auth] enable_signup=false · [auth.external.google] · [db.seed] sql_paths
├─ migrations/                        # <YYYYMMDDHHMMSS>_<domain>.sql · satu domain per file · append-only
│  ├─ 20261124000100_base.sql                  # extension, schema `private`, fungsi set_updated_at()
│  ├─ 20261124000200_site_settings_stats.sql   # T-01, T-02 + RLS + policy baca publik
│  ├─ 20261124000300_hero_slides.sql           # T-03
│  ├─ 20261124000400_home_content.sql          # T-04, T-05, T-06
│  ├─ 20261124000500_events.sql                # T-08, T-07 + index
│  ├─ 20261124000600_team_faqs.sql             # T-10, T-11
│  ├─ 20261124000700_storage_media.sql         # bucket media (public read, limit ukuran & MIME)
│  │  ── Fase CMS ──
│  ├─ 20261124000800_auth_roles_profiles.sql   # enum app_role, T-14 profiles, private.is_staff()/is_admin(), guard admin terakhir
│  ├─ 20261124000900_cms_write_policies.sql    # policy tulis editor/admin untuk T-01…T-11
│  ├─ 20261124001000_storage_media_write.sql   # policy upload/hapus objek media untuk staff
│  ├─ 20261124001100_audit_logs.sql            # T-15 + trigger private.log_change()
│  │  ── Skema v2 (Figma Web Ready To dev) ──
│  ├─ 20261201000100_site_content_v2.sql       # T-01 (admin_whatsapp_url), T-02 (scope), T-04 (kind), T-05 (image_path/image_caption)
│  ├─ 20261201000200_events_detail.sql         # enum event_layout, is_text_list(), kolom detail events, T-20, T-21, T-22
│  ├─ 20261201000300_templates.sql             # enum template_format, T-23, T-24, T-25
│  ├─ 20261201000400_faqs_scoped.sql           # FK event_id/template_id pada T-11
│  ├─ 20261201000500_cms_write_policies_v2.sql # policy staff + trigger audit T-20…T-25 + policy baca T-11 bercakupan
│  └─ 20261201000600_storage_media_folders_v2.sql # policy storage dengan 7 folder (tambah templates/, speakers/, activities/)
├─ seeds/                             # dijalankan berurutan oleh `pnpm db:reset`
│  ├─ 01_site_settings.sql · 02_site_stats.sql · 03_hero_slides.sql · 04_partners.sql
│  ├─ 05_activities.sql · 06_community_groups.sql · 07_event_categories.sql · 08_events.sql
│  ├─ 09_team_members.sql · 10_faqs.sql
│  ├─ 11_event_details.sql · 12_templates.sql · 13_site_stats_scopes.sql
│  └─ 91_sample_paid_class.sql        # HANYA lokal/e2e: contoh class berbayar & kuota dari Figma
└─ tests/database/                    # pgTAP · `pnpm db:test` (= supabase test db)
   ├─ 01_schema_constraints.test.sql
   ├─ 02_rls_anon.test.sql
   ├─ 03_schema_v2.test.sql
   └─ 04_rls_v2.test.sql
```

Aturan & catatan operasional:
- **RLS diaktifkan di migrasi yang sama** dengan `create table`, bersama policy baca publiknya. Tidak ada jendela waktu tabel tanpa RLS.
- Isi tiap file domain berurutan: `create type` → `create table` (+ constraint) → index → trigger `set_updated_at` → `enable row level security` → policy → `comment on`.
- Migrasi yang sudah di-merge tidak boleh diedit. Perubahan = file baru.
- Seed idempoten (`insert … on conflict do nothing` / upsert by slug) dan berisi copy Figma (PRD §5).
- **Bahaya `--include-seed`:** `91_sample_paid_class.sql` (dan file `9x_*` lokal lainnya) ikut dijalankan pada setiap `supabase db reset` lokal dan **tidak boleh** sampai ke staging/production. Jangan pernah menjalankan `supabase db push --include-seed`; jalankan seed production manual per file `01`–`13`.
- **Upsert kategori:** `07_event_categories.sql` memakai `on conflict (slug) do update`, sehingga nama kategori ditimpa kembali ke nilai seed saat reset lokal.
- **Jam acara seed vs Figma:** `08_events.sql` saat ini memakai jam `19:00 WIB`, sedangkan Figma menampilkan `19:30 WIB` — ditandai untuk konfirmasi user ([PRD Q-13](PRD.md#8-open-questions)).
- **Cakupan seed template:** baru **6 dari 9** template yang ter-seed di `12_templates.sql`; 3 template sisanya (*User Interview Guide*, *Sprint & Release Checklist*, *Release Notes Template*) menunggu ekstraksi detail dari Figma.

---

## 4. Skema Data

### 4.1 Konvensi

| Hal | Aturan |
|-----|--------|
| PK | `id uuid primary key default gen_random_uuid()`. Kecuali T-01 (`key text`) dan T-14 (`user_id`) |
| Audit kolom | `created_at timestamptz not null default now()`, `updated_at timestamptz not null default now()` + trigger `set_updated_at` |
| Urutan | `sort_order int not null default 0 check (sort_order >= 0)` |
| Publikasi | `is_published boolean not null default true` pada tabel yang bisa disembunyikan |
| Teks wajib | `not null check (char_length(btrim(col)) between 1 and <maks>)` |
| URL | `check (col ~ '^https://')`. Instagram: `check (col like 'https://www.instagram.com/%')` |
| Path storage | `check (col !~ '^/' and col !~ '\.\.')`, relatif terhadap bucket `media` |
| Slug | `check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')` + `unique` |
| FK | Konten → kategori `on delete restrict`. Ke `auth.users`: `profiles` `on delete cascade`, `audit_logs` `on delete set null` |
| Fungsi | `security definer` hanya di schema `private` (tidak diekspos PostgREST), selalu `set search_path = ''` |

### 4.2 ERD

```mermaid
erDiagram
  auth_users ||--o| profiles : "has role"
  auth_users ||--o{ audit_logs : "acts"
  event_categories ||--o{ events : categorizes
  auth_users {
    uuid id PK
    text email
  }
  profiles {
    uuid user_id PK
    app_role role
    text full_name
    bool is_active
  }
  audit_logs {
    bigint id PK
    uuid actor_id FK
    text table_name
    text record_id
    text action
    jsonb old_data
    jsonb new_data
    timestamptz created_at
  }
  event_categories {
    uuid id PK
    text slug UK
    text name
    int sort_order
  }
  events {
    uuid id PK
    text slug UK
    uuid category_id FK
    text edition_label
    text title
    text speakers
    text poster_path
    timestamptz starts_at
    text instagram_url
    bool is_published
  }
  site_settings {
    text key PK
    text value
  }
  site_stats {
    uuid id PK
    text value
    text label
    int sort_order
  }
  hero_slides {
    uuid id PK
    text image_path
    text alt
    text caption
    text caption_long
    int sort_order
    bool is_published
  }
  partners {
    uuid id PK
    text name UK
    text url
    int sort_order
  }
  activities {
    uuid id PK
    text emoji
    text title
    text description
    int sort_order
  }
  community_groups {
    uuid id PK
    text name UK
    text description
    text logo_path
    int sort_order
  }
  team_members {
    uuid id PK
    text name
    text role
    text photo_path
    text linkedin_url
    int sort_order
    bool is_published
  }
  faqs {
    uuid id PK
    text question
    text answer
    int sort_order
    bool is_published
  }
```

Tabel konten (T-01 – T-11) tidak punya relasi ke `auth.users`. Siapa mengubah apa dicatat di `audit_logs` (T-15), sehingga tabel konten tetap sederhana.

### 4.3 Katalog tabel

Definisi kolom lengkap, enum, dan constraint skema v2 dirujuk dari [docs/database.md](database.md).

| ID | Tabel | Fitur | Kolom & constraint penting | Seed (Figma) |
|----|-------|-------|---------------------------|--------------|
| T-01 | `site_settings` | F-01, F-02, F-06, F-09, F-11, F-18 | PK `key` (`whatsapp_url`, `instagram_url`, `instagram_handle`, `linkedin_url`, `admin_whatsapp_url`); `value text not null`; URL key wajib `^https://` | 5 baris (URL: PRD Q-1) |
| T-02 | `site_stats` | F-02, F-07, F-17, F-22 | `scope` (`home` \| `events` \| `templates`), `value` (maks 8), `label` (maks 60) | 2–3 baris per scope |
| T-03 | `hero_slides` | F-02, F-17 | `image_path`, `alt` not null; `caption` (pendek, maks 40); `caption_long` nullable (maks 80, tablet) | 4 baris; slide 1 "PCI × IPC 2026" |
| T-04 | `partners` | F-03, F-17, F-21 | `name` not null unique (maks 60), `url` nullable `^https://`, `kind` (`partner` \| `speaker_company`) | 5 partner + 6 speaker companies |
| T-05 | `activities` | F-05, F-17 | `emoji` nullable (maks 8), `image_path` nullable, `image_caption` nullable; minimal salah satu `emoji`/`image_path` terisi; `title` maks 60; `description` maks 200; `is_published` | 4 baris (PRD F-05) |
| T-06 | `community_groups` | F-05, F-17 | `name` unique; `logo_path` not null; `is_published` | Job Akses, Akses Belajar, Bagi-Bagi Project, Forum Jual Beli |
| T-07 | `events` | F-06, F-07, F-17, F-21 | `slug` unique; `category_id` FK `on delete restrict`; `partner_id` FK `on delete set null`; `layout` (`single` \| `multi_session`); `price_idr`, `price_original_idr`, `capacity`, `participant_count`, `registration_url`, `summary`, `benefits`, `audiences`; `instagram_url` nullable; index `(is_published, starts_at desc)` | 6 baris (`08_events.sql`) + contoh lokal (`91_sample_paid_class.sql`) |
| T-08 | `event_categories` | F-06, F-07, F-17 | `slug` unique, `name` maks 40 | `sharing-session`, `collaboration`, `workshop`, `class` |
| T-09 | ~~`event_speakers` (v0.4)~~ | — | **(deprecated di v0.4; diganti T-20 di v2)** | — |
| T-10 | `team_members` | F-08, F-17 | `name` maks 60, `role` maks 60; `photo_path` not null; `linkedin_url` nullable `^https://` | 5 pengurus (PRD F-08) |
| T-11 | `faqs` | F-10, F-12, F-17, F-21, F-22 | `question` maks 160; `answer` plain text maks 1000; `event_id` nullable FK `events`, `template_id` nullable FK `templates` (tidak boleh keduanya terisi sekaligus) | 4 FAQ beranda + FAQ per event/template |
| T-14 | `profiles` | F-16, F-19 | PK `user_id` FK `auth.users(id) on delete cascade`; `role app_role not null` (`'admin'`,`'editor'`); `full_name` maks 80; `is_active bool not null default true`; trigger `private.guard_last_admin()` menolak demote/nonaktif/hapus admin aktif terakhir | Prod: admin pertama di-bootstrap manual |
| T-15 | `audit_logs` | F-19 | `id bigint generated always as identity`; `actor_id` FK `auth.users on delete set null`; `table_name`, `record_id`, `action`, `old_data`/`new_data jsonb`. Append-only | — |
| T-20 | `event_speakers` | F-17, F-21 | `event_id` FK `events on delete cascade`; `kind` (`speaker` \| `mentor`), `name`, `role_title`, `photo_path`, `sort_order` | `11_event_details.sql` |
| T-21 | `event_agenda_items` | F-17, F-21 | `event_id` FK `events on delete cascade`; `tag`, `title`, `description`, `sort_order` | `11_event_details.sql` |
| T-22 | `event_sessions` | F-17, F-21 | `event_id` FK `events on delete cascade`; `stage` (`1..5`), `starts_at`, `title`, `description`, `sort_order` | `91_sample_paid_class.sql` |
| T-23 | `templates` | F-17, F-22 | `slug` unique; `title`, `summary`, `description`, `stage` (`1..5`), `formats` (`template_format[]`), `price_idr`, `contents_label`, `license_label`, `last_updated_on`, `cover_path`, `purchase_url`, `benefits`, `audiences`, `is_featured`, `is_published`, `sort_order` | 6 dari 9 baris (`12_templates.sql`) |
| T-24 | `template_sections` | F-17, F-22 | `template_id` FK `templates on delete cascade`; `title`, `description`, `sort_order` | `12_templates.sql` |
| T-25 | `template_bundles` | F-17, F-22 | `eyebrow`, `title`, `description`, `price_idr`, `price_original_idr`, `purchase_url`, `sort_order`, `is_published` | `12_templates.sql` |

Aturan turunan (rincian di [database.md §6](database.md#6-aturan-turunan)):
- `endsAt`: layout `single` memakai `starts_at`; `multi_session` memakai `max(event_sessions.starts_at)`. Event dianggap selesai bila `now > endsAt + 3 jam` (`EVENT_END_GRACE_HOURS`).
- State `PriceBox` (`C-55`): `selesai` → `penuh` → `gratis` → `berbayar` (`project/src/lib/events/state.ts`).
- "Webinar berikutnya" (C-20) adalah event published belum selesai dengan `starts_at` paling awal. Jika tidak ada, tampilkan fallback statis.
- Format tanggal kartu adalah `Intl.DateTimeFormat('id-ID', { weekday:'long', day:'numeric', month:'short', year:'numeric', timeZone:'Asia/Jakarta' })`, hasilnya mis. "Rabu, 4 Nov 2026".
- Input `starts_at` di CMS memakai zona `Asia/Jakarta` dan disimpan sebagai `timestamptz`.

### 4.4 Fungsi & trigger

| Fungsi | Schema | Jenis | Dipakai |
|--------|--------|-------|---------|
| `set_updated_at()` | `private` | trigger `before update` | semua tabel kecuali T-15 |
| `current_app_role()` | `private` | `stable security definer` → `app_role` dari `profiles` aktif milik `auth.uid()`, atau `null` | helper |
| `is_staff()` | `private` | `stable security definer` → `current_app_role() is not null` | policy RLS & storage |
| `is_admin()` | `private` | `stable security definer` → `current_app_role() = 'admin'` | policy RLS |
| `guard_last_admin()` | `private` | trigger `before update or delete` pada T-14 | cegah CMS terkunci tanpa admin |
| `log_change()` | `private` | trigger `after insert/update/delete` (`security definer`) pada T-01 – T-11, T-14 | tulis T-15 |

```sql
-- pola helper (Fase CMS)
create function private.current_app_role() returns public.app_role
language sql stable security definer set search_path = ''
as $$
  select p.role from public.profiles p
  where p.user_id = (select auth.uid()) and p.is_active
$$;

grant usage on schema private to authenticated;
revoke execute on all functions in schema private from public, anon;
grant execute on function private.is_staff(), private.is_admin() to authenticated;
```

### 4.5 Storage

| Bucket | Akses | Batas | Path |
|--------|-------|-------|------|
| `media` | public read. Tulis: staff via CMS (Server Action) | `file_size_limit` 2 MB; MIME `image/webp`, `image/png`, `image/jpeg` (SVG ditolak karena risiko XSS) | `hero/`, `events/`, `groups/`, `team/`, `templates/`, `speakers/`, `activities/` + `<uuid>.<ext>` |

- Kolom `*_path` menyimpan path relatif terhadap bucket. URL publik dibangun oleh `lib/supabase/storage.ts#publicUrl(path)`.
- Nama file dibuat server (`crypto.randomUUID()`), bukan dari nama file user. Mengganti gambar = upload objek baru, update kolom, lalu hapus objek lama (cache CDN tidak basi).

### 4.6 Phase 2

Tabel dan kolom di bawah ini **belum boleh dibuat** sampai F-13/F-14 disetujui dan desainnya tersedia.

| ID | Perubahan | Fitur |
|----|-----------|-------|
| T-07+ | `events` + `registration_mode` enum (`external`,`internal`,`none`), `registration_url`, `capacity`, `description` | F-13 |
| T-12 | `event_registrations` (`event_id` FK, `full_name`, `email citext`, `whatsapp`, `occupation`, `organization`, `consent_at`; `unique(event_id, email)`) | F-13 |
| T-13 | `newsletter_subscribers` (`email citext unique`, `source`, `status` enum, `unsubscribe_token`) | F-14 |

Penulisan publik dilakukan oleh Server Actions dengan klien `service_role` (`lib/supabase/admin.ts`), validasi zod, honeypot, dan rate limit. Hasilnya bertipe `ActionResult = { ok: true } | { ok: false; code; fieldErrors? }`. Data T-12/T-13 dibaca di CMS hanya oleh `admin` (modul ditambah saat Phase 2).

---

## 5. Keamanan

### 5.1 Matriks RLS

`anon` = situs publik. `editor`/`admin` = role `authenticated` dengan `private.is_staff()` / `private.is_admin()`. User login tanpa baris `profiles` aktif tidak dapat akses apa pun.

| Tabel | anon SELECT | staff SELECT | editor INSERT/UPDATE/DELETE | admin INSERT/UPDATE/DELETE |
|-------|-------------|--------------|-----------------------------|----------------------------|
| T-01 `site_settings` | semua | semua | — | UPDATE (key tetap, tidak ada insert/delete dari CMS) |
| T-02 `site_stats` | semua | semua | ✔ | ✔ |
| T-03 `hero_slides` | `is_published` | semua | ✔ | ✔ |
| T-04 `partners` | semua | semua | ✔ | ✔ |
| T-05 `activities`, T-06 `community_groups` | `is_published` | semua | ✔ | ✔ |
| T-07 `events` | `is_published` | semua | ✔ | ✔ |
| T-08 `event_categories` | semua | semua | — | ✔ (delete gagal bila masih dipakai, FK restrict) |
| T-10 `team_members` | `is_published` | semua | ✔ | ✔ |
| T-11 `faqs` | `is_published` (bila `event_id`/`template_id` terisi, induk wajib published) | semua | ✔ | ✔ |
| T-14 `profiles` | — | baris sendiri; admin semua | — | ✔ lewat modul Pengguna (+ guard admin terakhir) |
| T-15 `audit_logs` | — | admin saja | — (ditulis trigger) | — (append-only) |
| T-20 `event_speakers`, T-21 `event_agenda_items`, T-22 `event_sessions` | `exists` event published | semua | ✔ | ✔ |
| T-23 `templates`, T-25 `template_bundles` | `is_published` | semua | ✔ | ✔ |
| T-24 `template_sections` | `exists` template published | semua | ✔ | ✔ |
| `storage.objects` bucket `media` | baca publik | — | upload/update/delete di 7 folder §4.5 (`hero`, `events`, `groups`, `team`, `templates`, `speakers`, `activities`) | sama |

Contoh policy:

```sql
create policy events_select_public on public.events
  for select to anon using (is_published);
create policy events_select_staff on public.events
  for select to authenticated using ((select private.is_staff()));
create policy events_write_staff on public.events
  for all to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
```

### 5.2 Aturan

- RLS **aktif di semua tabel**, dan tidak ada policy tulis untuk `anon`.
- `service_role` hanya ada di `lib/supabase/admin.ts` (`import "server-only"`) untuk `auth.admin.inviteUserByEmail` dan menonaktifkan user. Semua mutasi konten memakai klien sesi user, jadi RLS tetap berlaku.
- Auth CMS:
  - Signup publik dimatikan (`enable_signup = false`). Akun hanya lewat undangan admin.
  - Metode: email + password, dan Google OAuth (PKCE). Login Google hanya berhasil untuk email yang sudah diundang (identitas di-link otomatis ke user yang ada).
  - Password minimal 10 karakter. Rate limit bawaan Supabase Auth aktif.
  - Redirect URL yang diizinkan: `${NEXT_PUBLIC_SITE_URL}/admin/auth/callback` dan `/admin/auth/confirm` per environment.
- `/admin/*` selalu `noindex` (metadata + `robots.ts`) dan `Cache-Control: private, no-store`.
- `/api/revalidate`:
  - Hanya menerima `POST`.
  - Header `x-revalidate-secret` dibandingkan dengan `timingSafeEqual`.
  - Body `{ table }` divalidasi zod terhadap daftar tabel yang dikenal.
- Header keamanan diatur di `next.config.ts`:
  - CSP: `img-src` mengizinkan host Supabase; `connect-src` mengizinkan Supabase (Auth CMS) dan Vercel Insights; `frame-ancestors 'none'`.
  - `X-Content-Type-Options: nosniff`.
  - `Referrer-Policy: strict-origin-when-cross-origin`.
- Semua link keluar memakai `rel="noopener noreferrer"`.

---

## 6. Data Flow

### 6.1 Render landing

```mermaid
sequenceDiagram
  participant B as Browser
  participant V as Vercel CDN
  participant P as (site)/page.tsx
  participant Q as lib/queries
  participant S as Supabase
  B->>V: GET /
  alt cache valid
    V-->>B: HTML
  else miss / tag invalid
    V->>P: render
    P->>Q: getLandingData() — Promise.all
    Q->>S: SELECT (anon, RLS)
    S-->>Q: rows
    Q-->>P: view models
    P-->>V: HTML + RSC payload
    V-->>B: HTML
  end
```

- Query non-kritis (partners, slides) yang gagal: section disembunyikan dan error di-log; halaman tetap tampil.
- Query `site_settings` yang gagal memakai fallback dari `src/content/fallback-links.ts`, supaya CTA WhatsApp tidak pernah mati.

### 6.2 Update konten

Pengurus mengubah konten lewat CMS:


```mermaid
sequenceDiagram
  participant B as Browser (pengurus)
  participant F as Form (client)
  participant A as Server Action
  participant S as Supabase (RLS)
  participant N as Cache situs publik
  B->>F: submit
  F->>A: FormData
  A->>A: requireStaff() · zod.safeParse
  alt input tidak valid
    A-->>F: { ok:false, fieldErrors }
  else valid
    A->>S: insert/update/delete (sesi user)
    S-->>A: ok / error RLS / constraint
    A->>N: revalidateTag(table)
    A-->>F: { ok:true }
    F-->>B: Toast + refresh list
  end
```

Jaring pengaman untuk perubahan di luar CMS (migrasi, seed, perbaikan darurat oleh engineer lewat Studio): Database Webhook (`insert/update/delete` pada T-01 – T-11) → `POST /api/revalidate` `{ table }` → `revalidateTag(table)`. Fallback terakhir `export const revalidate = 3600`.

### 6.3 Autentikasi CMS

1. `GET /admin/*` → `proxy.ts` me-refresh sesi. Tanpa sesi → redirect `/admin/login?next=<path>`.
2. Login email + password (`signInWithPassword`) atau Google (`signInWithOAuth` → `/admin/auth/callback` → `exchangeCodeForSession`).
3. Undangan & reset password: link email → `/admin/auth/confirm?token_hash&type` → `verifyOtp` → `/admin/reset-password` untuk set password.
4. Layout `(cms)` memanggil `requireStaff()`. Sesi ada tapi tanpa `profiles` aktif → sign out + pesan "Akun kamu belum punya akses CMS".
5. Halaman khusus admin memanggil `requireAdmin()` → `notFound()` untuk editor.

### 6.4 Interaksi klien

| Interaksi | Komponen | State |
|-----------|----------|-------|
| Buka/tutup menu | C-02 | `useState`, scroll-lock body, focus trap |
| Ganti slide | C-12 | Index lokal; swipe via pointer events; tanpa library |
| Ganti tab webinar | C-19 + C-21 | Kategori aktif lokal; filter array dari props |
| Buka/tutup FAQ | C-26 | `<details>`/`<summary>` native atau state lokal |
| Klik CTA | C-05 | `track('cta_click', …)` dari `lib/analytics.ts` |
| Form CMS | C-35 FormDialog / C-36 FormPage + Server Action | `useTransition`; error per field dari zod (`ActionResult.fieldErrors`) |
| Urutkan item CMS | C-31 SortButtons | Tombol ↑ ↓ → Server Action `move<Entity>` (tukar `sort_order` dengan tetangga) |

---

## 7. Kontrak Data-Akses

### 7.1 Publik (`src/lib/queries`)

| Fungsi | Return (view model) | Tag | Fitur |
|--------|--------------------|-----|-------|
| `getSiteLinks()` | `{ whatsappUrl, instagramUrl, instagramHandle, linkedinUrl, adminWhatsappUrl }` | `site_settings` | F-01, F-02, F-06, F-09, F-11, F-21, F-22 |
| `getHeroData()` | `{ stats: Stat[]; slides: Slide[] }` (`scope = 'home'`) | `site_stats`, `hero_slides` | F-02 |
| `getPartners()` | `Partner[]` (`kind = 'partner'`) | `partners` | F-03 |
| `getSpeakerCompanies()` | `Partner[]` (`kind = 'speaker_company'`) | `partners` | F-03 |
| `getActivities()` | `Activity[]` | `activities` | F-05 |
| `getCommunityGroups()` | `CommunityGroup[]` | `community_groups` | F-05 |
| `getWebinarSection()` | `{ categories; events: WebinarCardData[] (≤6); next: WebinarCardData \| null }` | `events`, `event_categories` | F-06 |
| `getEventListing({ category?, q?, n? })` | `{ categories; upcoming: EventRow[]; past: EventRow[]; total: number; shown: number; stats: Stat[] }` | `events`, `event_categories`, `site_stats` | F-07 |
| `getEventDetail(slug)` | `EventDetail \| null` (termasuk `priceState`, `speakers`, `agenda`, `sessions`, `faqs`, `related`) | `events`, `event_speakers`, `event_agenda_items`, `event_sessions`, `faqs`, `partners` | F-21 |
| `getPublishedEventSlugs()` | `string[]` | `events` | F-12, F-21 |
| `getTemplateListing({ stage? })` | `{ stats: Stat[]; bundle: Bundle \| null; items: TemplateCard[] }` | `templates`, `template_bundles`, `site_stats` | F-22 |
| `getTemplateDetail(slug)` | `TemplateDetail \| null` (termasuk `sections`, `faqs`, `bundle`, `related`) | `templates`, `template_sections`, `template_bundles`, `faqs` | F-22 |
| `getFeaturedTemplates()` | `TemplateCard[]` (≤ 3) | `templates` | F-22 |
| `getPublishedTemplateSlugs()` | `string[]` | `templates` | F-12, F-22 |
| `getTeamMembers()` | `TeamMember[]` | `team_members` | F-08 |
| `getFaqs()` | `Faq[]` (`event_id is null and template_id is null`) | `faqs` | F-10, F-12 |
| `parseListingParams(sp)` | `{ category?: string; q?: string; n: number; stage?: number }` (`lib/queries/listing-params.ts`) | — | F-07, F-22 |

`getLandingData()` menggabungkan query beranda (`links`, `hero`, `partners`, `speakerCompanies`, `activities`, `groups`, `webinar`, `team`, `faqs`, `featuredTemplates`) dengan `Promise.all`. Komponen menerima view model, bukan row DB mentah. Pemetaan row ke view model dilakukan di `lib/queries/mappers.ts` dan diuji unit.

### 7.2 CMS (`src/lib/queries/admin`, Fase CMS)

- Memakai `lib/supabase/server-auth.ts`, **tanpa cache**, dan mengembalikan semua baris (termasuk unpublished) sesuai RLS.
- Satu file per modul: `list<Entity>()`, `get<Entity>(id)`. Contoh: `listEvents({ category?, status?, page })`, `getEvent(id)`, `listAuditLogs({ table?, page })`.
- Mutasi ada di `features/admin/<modul>/actions.ts` (Server Action), bukan di `lib/queries`.

---

## 8. Kualitas & Deploy

| Aspek | Standar |
|-------|---------|
| Package manager | pnpm |
| Lint/format | ESLint (`next/core-web-vitals`, `typescript-eslint` strict) + Prettier (`prettier-plugin-tailwindcss`) |
| TS | `strict`, `noUncheckedIndexedAccess` |
| Test | Vitest (mapper, format tanggal, schema env, schema zod CMS, `can()`) · pgTAP (constraint, RLS per role, storage) · Playwright (UF-1 – UF-5, viewport 390 & 1440) · `@axe-core/playwright` |
| CI | GitHub Actions: lint → typecheck → unit → `supabase db reset` + `supabase test db` → build → e2e terhadap preview |
| Migrasi | `supabase db push` ke staging lewat CI. Production manual setelah review |
| Monitoring | Vercel Analytics + Speed Insights |

---

## 9. CMS (`/admin`)

Fitur PRD: F-16 – F-19. Tampilan, token, templat, dan komponen C-28 – C-40: [design/design-admin.md](design/design-admin.md). CMS wajib ada sebelum launch (AD-3).

### 9.1 Role

| Role | Untuk | Ringkas |
|------|-------|---------|
| `admin` | Ketua / pengelola teknis pengurus | Semua modul, termasuk Pengaturan, Pengguna, Log Aktivitas, Kategori Webinar |
| `editor` | Pengurus lain | Kelola konten (Beranda, Webinar). Tidak bisa ubah pengaturan, kategori, user, atau melihat log |

### 9.2 Navigasi & hierarki

Sidebar dikelompokkan. Item yang tidak boleh diakses role saat ini **tidak ditampilkan**. Sumber tunggal: `features/admin/shell/nav.ts` (`NAV_GROUPS`, tiap item punya `roles`).

```
Header (C-28):  logo "PCI CMS" → /admin · toggle tema · menu akun: Pengaturan (/admin/account — tab Akun Saya, + tab Link & Sosial Media & Pengguna untuk admin) · Lihat Situs ↗ · Keluar (POST /admin/auth/signout)

Sidebar (C-29):
Dashboard                         /admin
Konten Beranda
  ├─ Hero (Slide · Statistik)     /admin/hero              F-02, F-07, F-22 · T-02, T-03
  ├─ Kolaborasi                   /admin/partners          F-03 · T-04
  ├─ Kegiatan                     /admin/activities        F-05 · T-05
  ├─ Grup Komunitas               /admin/groups            F-05 · T-06
  ├─ Pengurus                     /admin/team              F-08 · T-10
  └─ FAQ                          /admin/faqs              F-10, F-21, F-22 · T-11
Webinar
  ├─ Semua Webinar                /admin/events            F-06, F-07, F-21 · T-07, T-20, T-21, T-22
  │   ├─ Tambah                   /admin/events/new
  │   └─ Edit                     /admin/events/[id]
  └─ Kategori            (admin)  /admin/event-categories  F-06 · T-08
Template
  ├─ Semua Template               /admin/templates         F-22 · T-23, T-24
  │   ├─ Tambah                   /admin/templates/new
  │   └─ Edit                     /admin/templates/[id]
  └─ Paket Bundle                 /admin/template-bundles  F-22 · T-25
Log Aktivitas            (admin)  /admin/audit-log         F-19 · T-15
```

Catatan: Link & Sosial Media (`/admin/settings`) dan Pengguna (`/admin/users`) dilipat sebagai tab di halaman **Pengaturan** (`/admin/account`) untuk `admin`; route langsungnya tetap tersedia bila diakses langsung.

Kode `NAV_GROUPS` lengkap (label, ikon, deskripsi kepala halaman, `roles`): [design-admin §3.2](design/design-admin.md#32-sidebar-c-29).

Halaman tanpa sidebar: `/admin/login`, `/admin/forgot-password`, `/admin/reset-password`.

### 9.3 Matriks izin

`R` baca · `C` buat · `U` ubah · `D` hapus · `O` urutkan · `P` publish/unpublish · — tidak ada akses (menu disembunyikan, route `notFound()`).

| Modul | Data | editor | admin | Catatan |
|-------|------|--------|-------|---------|
| Dashboard | ringkasan | R | R | Admin juga melihat 10 log terakhir |
| Hero · Slide | T-03 | R C U D O P | R C U D O P | Upload gambar (C-32) |
| Hero · Statistik | T-02 | R C U D O | R C U D O | Per `scope` (`home`, `events`, `templates`) |
| Kolaborasi | T-04 | R C U D O | R C U D O | `kind`: `partner` \| `speaker_company` |
| Kegiatan | T-05 | R C U D O | R C U D O | Emoji / foto (`image_path`) + `image_caption` |
| Grup Komunitas | T-06 | R C U D O | R C U D O | Upload logo |
| Pengurus | T-10 | R C U D O P | R C U D O P | Upload foto |
| FAQ | T-11 | R C U D O P | R C U D O P | Bercakupan: beranda / per event / per template |
| Webinar | T-07, T-20, T-21, T-22 | R C U D P | R C U D P | Urutan dari `starts_at`, bukan `sort_order`; form bertab (`C-69`) + repeater (`C-67`, `C-68`) |
| Kategori Webinar | T-08 | — | R C U D O | Hapus ditolak bila masih dipakai |
| Template | T-23, T-24 | R C U D O P | R C U D O P | Upload cover + repeater isi template (`C-67`, `C-68`) |
| Paket Bundle | T-25 | R C U D O P | R C U D O P | 7 field (`eyebrow`, `title`, `description`, `price_idr`, `price_original_idr`, `purchase_url`, `is_published`) |
| Link & Sosial Media | T-01 | — | R U | 5 key tetap (termasuk `admin_whatsapp_url`), diakses via tab Pengaturan `/admin/account` |
| Pengguna | T-14 + Auth | — | R C U D | C = undang email + role. U = ganti role / aktif-nonaktif. D = nonaktifkan + `auth.admin.deleteUser`. Tidak bisa menurunkan diri sendiri bila admin terakhir |
| Log Aktivitas | T-15 | — | R | Filter tabel & user, read-only |
| Akun Saya | sesi sendiri | R U | R U | Ganti nama & password, hubungkan Google |

Matriks ini diterjemahkan 1:1 ke `lib/auth/permissions.ts` (`can(role, module, action)`) untuk UI, dan ke RLS (§5.1) untuk enforcement.

### 9.4 Struktur folder CMS

```
src/app/(admin)/admin/
├─ layout.tsx                    # font Plus Jakarta Sans (--font-admin), .admin-shell, metadata noindex, <Toaster/> (sonner)
├─ (auth)/                       # layout polos, kartu tengah
│  ├─ login/page.tsx             # email+password + tombol Google
│  ├─ forgot-password/page.tsx
│  └─ reset-password/page.tsx
├─ auth/
│  ├─ callback/route.ts          # OAuth PKCE: exchangeCodeForSession → redirect `next`
│  ├─ confirm/route.ts           # verifyOtp(token_hash, type) untuk invite & recovery
│  └─ signout/route.ts           # POST
└─ (cms)/                        # layout: requireStaff() + AdminShell (C-28); tiap modul punya loading.tsx (skeleton) & error.tsx
   ├─ page.tsx                   # Dashboard
   ├─ hero/page.tsx              # tab Slide · Statistik
   ├─ partners/page.tsx
   ├─ activities/page.tsx
   ├─ groups/page.tsx
   ├─ team/page.tsx
   ├─ faqs/page.tsx
   ├─ events/page.tsx · events/new/page.tsx · events/[id]/page.tsx
   ├─ event-categories/page.tsx  # requireAdmin()
   ├─ templates/page.tsx · templates/new/page.tsx · templates/[id]/page.tsx
   ├─ template-bundles/page.tsx
   ├─ settings/page.tsx          # requireAdmin()
   ├─ users/page.tsx             # requireAdmin()
   ├─ audit-log/page.tsx         # requireAdmin()
   └─ account/page.tsx           # tab Akun Saya (+ Link & Pengguna untuk admin)

src/features/admin/
├─ shell/        admin-shell.tsx (C-28) · admin-sidebar.tsx (C-29) · page-header.tsx (C-40) · nav.ts
├─ ui/           data-table.tsx (C-30) · sort-buttons.tsx (C-31) · image-upload.tsx (C-32)
│                delete-dialog.tsx (C-33) · table-toolbar.tsx (C-34) · admin-sheet.tsx (C-35)
│                empty-state.tsx (C-38) · row-actions.tsx (C-39) · publish-toggle.tsx (C-70)
│                media-card.tsx (C-71) · admin-fab.tsx (C-72) · components/admin-ui/* (C-73, C-74)
│                action-result.ts (ActionResult, fail, fromZod) · storage.ts (uploadImage, removeImage; server)
│                sort.ts (nextSortOrder) · skeleton.tsx
│                Catatan Dashboard: `getDashboardData()` tidak lagi membaca `audit_logs` (log tetap di `/admin/audit-log`).
│  └─ form/      form-dialog.tsx (C-35) · fields.tsx (C-36) · controls.tsx (C-37)
│                repeater.tsx (C-67 StringListField, C-68 ObjectListField) · tabs-form.tsx (C-69)
├─ auth/         login-form.tsx · google-button.tsx · actions.ts · schema.ts
├─ dashboard/    dashboard-stats.tsx · recent-activity.tsx
└─ <modul>/      hero · partners · activities · groups · team · faqs · events · event-categories
                 templates · template-bundles · settings · users · audit-log · account
   ├─ <modul>-manager.tsx        # client: toolbar + tabel/kartu + dialog (CRUD satu halaman, design-admin §12)
   ├─ <modul>-form.tsx           # hanya modul T2 (Webinar, Pengaturan, Akun)
   ├─ actions.ts                 # "use server": create/update/remove/reorder/togglePublish
   └─ schema.ts                  # zod, dipakai form (client) dan action (server)

src/lib/
├─ auth/session.ts               # getStaff() (cached per request), requireStaff(), requireAdmin()
├─ auth/permissions.ts           # ROLE_PERMISSIONS + can()
└─ queries/admin/<modul>.ts      # list/get untuk CMS (§7.2)
```

### 9.5 Pola Server Action

```ts
"use server";
// features/admin/ui/action-result.ts
export type ActionResult =
  | { ok: true }
  | { ok: false; code: "invalid" | "conflict" | "forbidden" | "error"; message: string; fieldErrors?: Record<string, string> };

// features/admin/faqs/actions.ts
export async function saveFaq(formData: FormData): Promise<ActionResult> {
  await requireStaff();                                   // UX guard; RLS tetap enforce
  const parsed = faqSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fromZod(parsed.error);     // fieldErrors: pesan pertama per field
  const supabase = await createServerAuthClient();
  const { error } = await supabase.from("faqs").update(parsed.data).eq("id", parsed.data.id);
  if (error) return fail(error);                          // 23505 unique, 23503 FK, 23514 check, 42501 RLS → pesan Indonesia
  revalidateTag("faqs");
  return { ok: true };
}
```

- Satu action = satu tabel = satu `revalidateTag` (Next 16: `updateTag(tag)` di Server Action agar perubahan langsung terbaca).
- Contoh lengkap CRUD satu halaman (FAQ, Pengurus, Link & Sosial): [design-admin §12](design/design-admin.md#12-sampel-crud-satu-halaman).
- Hapus selalu lewat C-33 DeleteDialog. Tidak ada soft delete; jejak ada di `audit_logs`.
- Hapus baris yang punya gambar juga menghapus objek storage-nya (setelah baris berhasil dihapus).
