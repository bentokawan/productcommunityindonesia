# Halaman Figma, Struktur Database, dan CMS — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Status: DRAFT — menunggu persetujuan user.** Belum ada migrasi, kode, atau perubahan Figma yang dibuat. Yang sudah ada hanya [docs/database.md](../database.md).

**Goal:** Menjadikan situs PCI identik dengan 6 section di Figma page *Web Ready To dev*, dengan struktur data yang mendukungnya, dan CMS yang bisa mengelola semua kontennya.

**Architecture:** Skema v0.4 diperluas lewat 6 migrasi baru (events diperkaya, 6 tabel baru, FAQ bercakupan). State harga/selesai diturunkan di query layer, bukan disimpan. Halaman baru (`/webinar` listing, `/webinar/[slug]`, `/template`, `/template/[slug]`) adalah Server Component statis + cache bertag; CMS memakai kit admin yang ada, ditambah satu komponen daftar-berulang (repeater).

**Tech Stack:** Next.js 16 App Router, Tailwind v4, Supabase (Postgres/RLS/pgTAP), zod, vitest, Playwright.

**Spec:** [docs/database.md](../database.md) (data) · Figma `bJ868M567aVbqftHEQFMyB` page *Web Ready To dev* `2841:442` (visual) · [PRD](../PRD.md) · [ARCHITECTURE](../ARCHITECTURE.md)

## Keputusan yang diambil dari instruksi user (mohon dikoreksi bila salah)

1. **Figma menang.** Visual mengikuti Figma Copy (gelap + mint = token v0.4 yang sudah ada di kode). Arah "Playful Canvas" ([design-web v0.5 DRAFT](../design/design-web.md)) dan [plan restrukturisasi homepage](2026-12-01-homepage-restructure.md) **ditunda**; Task 13 menandainya begitu di dokumen.
2. **"Perbaiki CMS" = dua hal:** (a) CMS bisa mengelola semua data baru, (b) cacat yang ditemukan Task 0. Cacat belum diketahui: `node_modules` dan `pnpm` tidak ada di mesin ini, jadi lint/typecheck/test belum pernah saya jalankan.
3. **Sumber Figma = page *Web Ready To dev*** (id `2841:`/`2851:`/`2852:`). Page *Cover* berisi salinan 6 section yang sama dengan id `4301:` (dipakai `docs/design/figma-spec/`). Task 6 mengecek keduanya identik.
4. Migrasi hanya dibuat dan diuji **lokal**. Push ke staging/production butuh izin terpisah (AGENTS §7.1).

## Peta Figma (hasil studi semua page)

| Page | Isi | Dipakai plan ini |
|---|---|---|
| **Web Ready To dev** | 6 section web (di bawah) | **Ya, sumber utama** |
| Cover | Salinan 6 section yang sama (id `4301:`) + frame uji `MCP-TEST` buatan saya (`4307:996`) | Hapus frame uji (Task 0) |
| Landing page website PCI | Moodboard 1–3 + MVP Komunitas v1–v3 (riwayat iterasi) | Tidak |
| Style Design System, Archive, Content Post, Company Profile, Logo Exploration | Logo, konten IG, poster, deck partnership, kaos/tumbler | Tidak (aset brand; logo dipakai dari `public/`) |
| Page 12, `---`, `--` | Kosong / pemisah | Tidak |

| Section (Web Ready To dev) | Node | Frame | Halaman |
|---|---|---|---|
| MVP Komunitas | `2841:443` | Desktop `2841:444` · Tablet `2841:708` · Mobile `2841:970` · Menu Open `2841:1201` | `/` |
| Semua Webinar & Class | `2851:4052` | `2851:4053` · `2851:4203` · `2851:4321` | `/webinar` |
| Detail Event | `2851:3277` | `2851:3278` · `2851:3465` · `2851:3598` · Sticky `2851:3721` · State harga `2851:3849` | `/webinar/[slug]` |
| Detail Class | `2851:4553` | `2851:4554` · `2851:4746` · `2851:4936` · Sticky `2851:5126` | `/webinar/[slug]` (`multi_session`) |
| Template (listing) | `2852:5487` | `2852:5488` · `2852:5979` · `2852:6467` | `/template` |
| Template (detail) | `2852:7147` | `2852:7148` · `2852:7486` · `2852:7776` · Sticky `2852:8028` | `/template/[slug]` |

**Selisih Figma terhadap kode/PRD saat ini:** navbar + "Template"; strip Kolaborasi + baris "Praktisi yang sharing"; kartu Kegiatan berfoto + caption; section Webinar jadi "WEBINAR, CLASS & WORKSHOP" dengan 5 tab, chip harga, dan tautan **ke halaman detail** (bukan Instagram); section **Template** dan **Yang Kamu Dapet** baru; Pengurus jadi **5** orang; seluruh halaman `/webinar`, `/webinar/[slug]`, `/template*` baru.

## Global Constraints

- Server Component default; data hanya lewat `src/lib/queries`; mutasi hanya lewat Server Action `features/admin/<modul>/actions.ts` (AGENTS §4.2).
- Styling hanya token design system, tanpa hex/px literal di komponen. Token admin `--admin-*` tidak dipakai di situs.
- `SUPABASE_SERVICE_ROLE_KEY` hanya di `lib/supabase/admin.ts`. RLS tidak boleh dimatikan; tidak ada policy tulis `anon`.
- Skema berubah hanya lewat migrasi baru di `supabase/migrations/`, satu domain per file, migrasi lama tidak diedit.
- Copy UI Bahasa Indonesia santai ("kamu") dan **persis** dari Figma; kode & commit Bahasa Inggris, Conventional Commits + ID (`feat(events): … (F-21, T-20)`).
- Aplikasi di `project/`; docs di `docs/`; migrasi di `supabase/`.
- Selesai = `pnpm --dir project lint && pnpm --dir project typecheck && pnpm --dir project test`, ditambah `pnpm --dir project db:test` bila menyentuh DB.
- Perubahan fitur/komponen/tabel memperbarui PRD, design-web/design-admin, ARCHITECTURE sekaligus (Task 13).

## Kontrak lintas-task

```ts
// project/src/lib/events/state.ts  (Task 3)
export const EVENT_END_GRACE_HOURS = 3;
export type EventPriceState = "berbayar" | "gratis" | "penuh" | "selesai";
export function getEventEndsAt(e: { startsAt: string; sessionStarts: string[] }): Date;
export function isEventEnded(endsAt: Date, now?: Date): boolean;
export function getEventPriceState(
  e: { priceIdr: number; capacity: number | null; participantCount: number; endsAt: Date },
  now?: Date,
): EventPriceState;

// project/src/lib/utils.ts  (Task 3)
export function formatPriceIdr(n: number): string;   // 49000 -> "Rp49.000"
export function priceChipLabel(n: number): string;   // 0 -> "GRATIS", else formatPriceIdr

// project/src/content/stages.ts  (Task 3)
export const STAGES: readonly { n: 1 | 2 | 3 | 4 | 5; slug: string; name: string }[]; // Kenali masalah, Rumuskan, Rancang, Bangun, Belajar
export function stageLabel(n: number): string;       // 2 -> "TAHAP 02 · RUMUSKAN"

// project/src/lib/queries/events.ts + templates.ts  (Task 4)
export function getEventListing(a: { category?: string; q?: string; n?: number }): Promise<EventListing>;
export function getEventDetail(slug: string): Promise<EventDetail | null>;   // null = 404, juga untuk unpublished
export function getTemplateListing(a: { stage?: number }): Promise<TemplateListing>;
export function getTemplateDetail(slug: string): Promise<TemplateDetail | null>;
export function getFeaturedTemplates(): Promise<TemplateCard[]>;             // ≤ 3
```

Komponen situs baru (didaftarkan di design-web §3 oleh Task 13): C-51 Breadcrumb · C-52 ListingHero (judul + stat) · C-53 SearchField · C-54 EventRow · C-55 PriceBox (4 state) · C-56 StickyCtaBar · C-57 NumberedList (agenda/kurikulum/isi template) · C-58 BenefitList · C-59 ChipList · C-60 SpeakerBlock · C-61 SessionStrip · C-62 TemplateCard · C-63 StageFilter · C-64 BundleBanner · C-65 PlansSection ("Yang Kamu Dapet") · C-66 LoadMoreLink.

## Review Focus

Masukan yang tidak disebut spec tapi paling mungkin merusak. Tiap baris punya tes di task pemiliknya.

1. **Slug tak dikenal / event atau template unpublished** → 404, bukan error 500 (Task 7, 8).
2. **Event tanpa pembicara/agenda/benefit/FAQ/kuota** → bagian itu hilang total, tidak ada heading kosong atau "Kuota 0" (Task 7).
3. **`?n=`, `?kategori=`, `?q=`, `?tahap=` tidak valid** (negatif, huruf, 10.000, berisi `%` `,` `(`) → nilai default aman, filter PostgREST tidak rusak (Task 4, 6).
4. **Angka tak masuk akal:** `price_original_idr <= price_idr`, `participant_count > capacity`, `capacity = 0` ditolak DB; form CMS menampilkan pesan per field (Task 1, 10).
5. **`layout=multi_session` tanpa sesi**, atau event pukul 23.30 WIB: halaman jatuh ke layout `single` tanpa crash, tanggal tetap benar di zona Asia/Jakarta (Task 3, 7).

---

## Fase A — Fondasi & data

### Task 0: Baseline lingkungan dan audit CMS

**Files:**
- Create: `docs/plan/2026-12-01-figma-pages-database-cms-findings.md` (daftar cacat CMS)

**Interfaces:**
- Produces: daftar cacat berprioritas yang dikerjakan Task 10–12. Tanpa daftar ini, "perbaiki CMS" tidak terukur.

- [ ] **Step 1:** Aktifkan pnpm dan pasang dependency. Run: `corepack enable; corepack prepare pnpm@latest --activate; pnpm --dir project install`. Expected: `project/node_modules` ada, `pnpm --version` tercetak.
- [ ] **Step 2:** Run `pnpm --dir project lint; pnpm --dir project typecheck; pnpm --dir project test`. Catat setiap kegagalan apa adanya di file findings (jangan diperbaiki dulu).
- [ ] **Step 3:** Run `pnpm --dir project db:start; pnpm --dir project db:reset; pnpm --dir project db:test`. Catat hasil. Jika Docker tidak tersedia, catat dan pakai project Supabase Cloud staging hanya untuk baca.
- [ ] **Step 4:** Telusuri CMS di `pnpm --dir project dev` sebagai `admin` dan `editor` lokal (seed `90_local_dev_users.sql`): login, tiap modul di sidebar, tambah/edit/hapus/urutkan, unggah gambar, logout. Catat cacat per modul beserta langkah reproduksi. Titik curiga dari pembacaan kode: navigasi `nav.ts` tidak punya grup "Pengaturan" seperti [ARCHITECTURE §9.2](../ARCHITECTURE.md#92-navigasi--hierarki) (Link & Pengguna dilipat ke tab `/admin/account`); `events-manager` tanpa paginasi.
- [ ] **Step 5:** Hapus frame uji `MCP-TEST (hapus saja)` (`4307:996`, page Cover) lewat `figma_execute` setelah user menyetujui. Commit findings: `docs: add CMS baseline findings`.

### Task 1: Migrasi 1–4 (skema) + pgTAP

**Files:**
- Create: `supabase/migrations/20261201000100_site_content_v2.sql`, `…0200_events_detail.sql`, `…0300_templates.sql`, `…0400_faqs_scoped.sql`
- Create: `supabase/tests/database/03_schema_v2.test.sql`
- Test: `pnpm --dir project db:test`

**Interfaces:**
- Consumes: [database.md §4–§5](../database.md#4-perubahan-tabel-yang-sudah-ada) sebagai definisi kolom, constraint, dan urutan file; `private.set_updated_at()`.
- Produces: tabel `event_speakers`, `event_agenda_items`, `event_sessions`, `templates`, `template_sections`, `template_bundles`; enum `event_layout`, `template_format`; fungsi `private.is_text_list(text[], int, int)`; kolom baru pada `site_settings/site_stats/partners/activities/events/faqs`.

- [ ] **Step 1: Write the failing test** `03_schema_v2.test.sql` (pgTAP, `plan(N)`), minimal: `price_original_idr = price_idr` ditolak (`23514`); `participant_count > capacity` ditolak; `capacity = 0` ditolak; `benefits` berisi 9 butir ditolak; `event_sessions.stage = 6` ditolak; `faqs` dengan `event_id` **dan** `template_id` ditolak; `site_stats.scope = 'x'` ditolak; `site_settings` menerima key `admin_whatsapp_url` dengan nilai `http://…` → ditolak; `activities` tanpa emoji dan tanpa `image_path` ditolak; menghapus event ikut menghapus `event_speakers` (cascade); `events.partner_id` menjadi `null` saat partner dihapus.
- [ ] **Step 2:** Run `pnpm --dir project db:reset; pnpm --dir project db:test`. Expected: FAIL (kolom/tabel belum ada).
- [ ] **Step 3:** Tulis keempat migrasi sesuai database.md, urutan isi file mengikuti [ARCHITECTURE §3.2](../ARCHITECTURE.md#32-database-supabase) (`create type` → tabel → index → trigger `set_updated_at` → `enable row level security` → policy SELECT anon → `comment on`). Tabel anak memakai `exists (select 1 from public.events e where e.id = event_id)` untuk policy anon. `grant execute on function private.is_text_list to authenticated`. Migrasi 2 juga: `update public.event_categories set slug='collaboration', name='Collaboration' where slug='riung-class'`; `instagram_url drop not null`. Migrasi 1: ganti `site_settings_key_check` dan `site_settings_url_check`.
- [ ] **Step 4:** Run `pnpm --dir project db:reset; pnpm --dir project db:test`. Expected: semua PASS termasuk `01_` dan `02_` lama (belum ada regresi).
- [ ] **Step 5: Commit** `feat(db): extend events and add templates schema (T-20…T-25)`.

### Task 2: Policy staff, audit, storage, seed, tipe

**Files:**
- Create: `supabase/migrations/20261201000500_cms_write_policies_v2.sql`, `…0600_storage_media_folders_v2.sql`
- Modify: `supabase/seeds/02_site_stats.sql`, `04_partners.sql`, `05_activities.sql`, `07_event_categories.sql`, `08_events.sql`, `09_team_members.sql`
- Create: `supabase/seeds/11_event_details.sql`, `12_templates.sql`, `13_site_stats_scopes.sql`, `91_sample_paid_class.sql` (lokal saja)
- Create: `supabase/tests/database/04_rls_v2.test.sql`
- Modify: `project/src/lib/supabase/database.types.ts` (generated)

**Interfaces:**
- Consumes: tabel Task 1; pola policy `…0900_cms_write_policies.sql` dan `…001100_audit_logs.sql`.
- Produces: staff (editor & admin) bisa CRUD semua tabel baru; trigger `<tabel>_audit`; upload ke folder `templates/`, `speakers/`, `activities/`; data seed dari Figma.

- [ ] **Step 1: Write the failing test** `04_rls_v2.test.sql`: sebagai `anon` → `event_speakers` event unpublished tidak terlihat; `templates` unpublished tidak terlihat; INSERT ke tabel baru ditolak. Sebagai `editor` → INSERT/UPDATE/DELETE ke 6 tabel baru berhasil dan menulis baris `audit_logs`. Sebagai user tanpa profil → semua ditolak. Upload `media/templates/a.png` oleh staff diterima, `media/other/a.png` ditolak.
- [ ] **Step 2:** Run `pnpm --dir project db:test`. Expected: FAIL.
- [ ] **Step 3:** Tulis kedua migrasi (storage: `drop policy` lalu buat ulang dengan 7 folder). Perbarui seed: 4 kategori (upsert by slug), 5 pengurus, 8+/10+/1000+ dan 9/5/4 pada `scope`, baris `partners.kind='speaker_company'` (6 nama dari Figma), caption kegiatan, 9 template + bundle dari listing Figma. Nilai yang Figma tandai contoh hanya di `91_sample_paid_class.sql`. Jangan mengarang: kolom yang tidak ada di Figma dibiarkan `null`.
- [ ] **Step 4:** Run `pnpm --dir project db:reset; pnpm --dir project db:test; pnpm --dir project db:types`. Expected: PASS; `database.types.ts` memuat `event_sessions` dan `templates`.
- [ ] **Step 5: Commit** `feat(db): staff policies, storage folders and seed for v2 schema`.

---

## Fase B — Logika & komponen bersama

### Task 3: Aturan turunan (state harga, label, tahap)

**Files:**
- Create: `project/src/lib/events/state.ts`, `project/src/content/stages.ts`
- Modify: `project/src/lib/utils.ts`
- Test: `project/tests/unit/event-state.test.ts`, `project/tests/unit/price-format.test.ts`

**Interfaces:**
- Produces: persis kontrak lintas-task di atas.

- [ ] **Step 1: Write the failing tests.** `event-state.test.ts`: `getEventPriceState` → `"penuh"` saat `capacity 50, participantCount 50`; `"gratis"` saat `priceIdr 0`; `"berbayar"` saat `49000` dan kuota `null`; `"selesai"` mengalahkan `"penuh"`; `isEventEnded` false pada `endsAt + 2 jam`, true pada `+3 jam 1 menit`; `getEventEndsAt` memakai sesi terakhir untuk class dan `startsAt` bila `sessionStarts` kosong (**Review Focus 5**). `price-format.test.ts`: `formatPriceIdr(49000) === "Rp49.000"`, `formatPriceIdr(1250000) === "Rp1.250.000"`, `priceChipLabel(0) === "GRATIS"`; tanggal `2026-11-04T16:30:00Z` (23.30 WIB) diformat `formatEventDate` sebagai "Rabu, 4 Nov 2026".
- [ ] **Step 2:** Run `pnpm --dir project vitest run tests/unit/event-state.test.ts tests/unit/price-format.test.ts`. Expected: FAIL (modul belum ada).
- [ ] **Step 3:** Implement sesuai signature. `stageLabel(2)` mengembalikan `"TAHAP 02 · RUMUSKAN"`; nilai di luar 1–5 melempar `RangeError`. Gunakan `Intl.NumberFormat("id-ID")`.
- [ ] **Step 4:** Run perintah yang sama. Expected: PASS.
- [ ] **Step 5: Commit** `feat(events): derive price state and labels (F-21)`.

### Task 4: Query & mapper halaman baru

**Files:**
- Modify: `project/src/lib/queries/events.ts`, `mappers.ts`, `home.ts`, `index.ts`, `project/src/app/api/revalidate/route.ts`
- Create: `project/src/lib/queries/templates.ts`
- Test: `project/tests/unit/mappers.test.ts` (tambah), `project/tests/unit/listing-params.test.ts`

**Interfaces:**
- Consumes: Task 3; `database.types.ts` Task 2.
- Produces: `getEventListing/getEventDetail/getTemplateListing/getTemplateDetail/getFeaturedTemplates`; view model `EventRow`, `EventDetail` (memuat `priceState`, `speakers`, `agenda`, `sessions`, `faqs`, `related`), `TemplateCard`, `TemplateDetail`, `Bundle`; `parseListingParams(sp): { category?: string; q?: string; n: number; stage?: number }` di `lib/queries/listing-params.ts`.

- [ ] **Step 1: Write the failing tests.** `listing-params.test.ts` (**Review Focus 3**): `n=-5`, `n=abc`, `n=10000` → `12`/`12`/`96`; `n=24` → `24`; `q` dipotong 80 karakter dan `%`, `,`, `(`, `)` dibuang; `stage=9` → `undefined`; `kategori` selain `[a-z0-9-]` → `undefined`. `mappers.test.ts`: `mapEventDetail` menghasilkan `priceState`, menyembunyikan `capacity` bila `null`, mengurutkan agenda/sesi menurut `sort_order`, dan meng-fallback `layout` ke `single` bila `multi_session` tanpa sesi.
- [ ] **Step 2:** Run `pnpm --dir project vitest run tests/unit/listing-params.test.ts tests/unit/mappers.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement. `getEventDetail` satu query dengan relasi (`event_speakers`, `event_agenda_items`, `event_sessions`, `faqs`, `partners`) + 3 "sesi lainnya"; `getEventListing` mencari `ilike` pada `title/speakers/edition_label` lewat `.or()` dengan nilai yang sudah dibersihkan, memisah `upcoming`/`past` memakai `isEventEnded`. `getLandingData` diperluas dengan `featuredTemplates`, `stats(scope=home)`, partner per `kind`, dan FAQ beranda difilter `event_id is null and template_id is null`. Tag cache: `events`, `event_speakers`, `event_agenda_items`, `event_sessions`, `templates`, `template_sections`, `template_bundles`, `faqs`, `partners`, `site_stats`. Perluas daftar tabel di `/api/revalidate` (zod).
- [ ] **Step 4:** Run perintah yang sama. Expected: PASS. Run juga `pnpm --dir project typecheck`.
- [ ] **Step 5: Commit** `feat(queries): listing and detail queries for events and templates (F-07, F-21, F-22)`.

### Task 5: Komponen bersama (C-51 – C-66)

**Files:**
- Create: `project/src/components/ui/{breadcrumb,chip-list,benefit-list,numbered-list,search-field}.tsx`
- Create: `project/src/features/webinar/{event-row,price-box,sticky-cta-bar,speaker-block,session-strip,load-more-link}.tsx`
- Create: `project/src/features/template/{template-card,stage-filter,bundle-banner}.tsx`
- Modify: `project/src/app/_dev/ui/page.tsx` (galeri komponen)
- Test: `project/tests/unit/components.test.tsx`

**Interfaces:**
- Consumes: view model Task 4; token v0.4 di `globals.css`.
- Produces: komponen murni (tanpa fetch). `PriceBox` menerima `{ state: EventPriceState; ... }` dan merender 4 varian persis frame `2851:3849`. `StickyCtaBar` adalah satu-satunya Client Component baru (muncul di mobile saat `PriceBox` keluar viewport, `IntersectionObserver`).

- [ ] **Step 1: Write the failing test.** Render `PriceBox` untuk keempat state dan assert teks Figma persis: `"Daftar sekarang"` + `"Rp49.000"` (berbayar), `"Daftar gratis"` (gratis), `"Masuk waiting list"` + `"50 / 50 peserta"` (penuh), `"Sesi ini udah selesai"` + `"Lihat jadwal berikutnya"` (selesai). `BenefitList`/`ChipList` dengan array kosong tidak merender apa pun (**Review Focus 2**). `EventRow` selesai menampilkan "Selesai".
- [ ] **Step 2:** Run `pnpm --dir project vitest run tests/unit/components.test.tsx`. Expected: FAIL.
- [ ] **Step 3:** Implement komponen dengan `cva` + token. Ukur nilai pixel dari node Figma lewat `figma_execute` (padding, radius, font) lalu petakan ke token; nilai yang tidak punya token ditandai **(est.)** di design-web. Tombol dan tautan eksternal memakai `Button external`.
- [ ] **Step 4:** Run tes; buka `/_dev/ui` pada 390/768/1440 dan bandingkan dengan screenshot node Figma (`figma_capture_screenshot`). Expected: PASS + kecocokan visual dicatat.
- [ ] **Step 5: Commit** `feat(ui): event and template components (C-51…C-66)`.

---

## Fase C — Halaman

Setiap task halaman diakhiri dengan menulis spesifikasi fakta section-nya ke `docs/design/figma-spec/0N-<halaman>/` (pola yang sudah dipakai `01-mvp-komunitas/`), memakai id node *Web Ready To dev*.

### Task 6: Beranda `/`

**Files:**
- Modify: `project/src/app/(site)/page.tsx`, `components/layout/{site-navbar,mobile-menu}.tsx`, `features/home/{hero-section,activities-section,team-section}.tsx`, `features/webinar/{webinar-section,webinar-card}.tsx`
- Create: `project/src/features/home/{template-section,plans-section}.tsx`, `project/src/content/plans.ts`
- Test: `project/tests/e2e/site.spec.ts` (tambah)

**Interfaces:**
- Consumes: `getLandingData()` Task 4; C-52…C-65 Task 5.
- Produces: beranda berurutan Hero · Kolaborasi · Tentang · Kegiatan · Webinar · Template · Pengurus · Yang Kamu Dapet · CTA · FAQ · Footer, memakai copy Figma `2841:444`.

- [ ] **Step 1:** Cek Cover vs Web Ready To dev identik: bandingkan teks dan ukuran 6 section lewat `figma_execute`; selisih dicatat di `docs/design/figma-spec/README.md` dan jadi keputusan user bila ada.
- [ ] **Step 2: Write the failing e2e** (viewport 390 dan 1440): navbar memuat tautan "Template"; section Webinar punya 5 tab (Semua, Sharing Session, Collaboration, Workshop, Class); kartu webinar menaut ke `/webinar/<slug>` dan memuat chip "GRATIS"; terlihat 5 pengurus; section "Yang Kamu Dapet" memuat "Mulai gratis, lanjut sesuai kebutuhan."; tidak ada scroll horizontal di 360px; axe 0 violation.
- [ ] **Step 3:** Run `pnpm --dir project test:e2e -g "beranda"`. Expected: FAIL.
- [ ] **Step 4:** Implement perubahan. `plans.ts` menyimpan copy "Yang Kamu Dapet" (statis, pola `about.ts`). Strip Kolaborasi merender dua baris dari `partners.kind`. Kartu Kegiatan merender `image_path` + `image_caption`. Grid Pengurus mengikuti Figma untuk 5 kartu (ukur node `2841:635`).
- [ ] **Step 5:** Run e2e + lint/typecheck/test. Expected: PASS. **Commit** `feat(home): align landing with Figma web-ready page (F-01, F-03, F-05, F-06, F-08)`.

### Task 7: `/webinar` (listing) dan `/webinar/[slug]` (detail)

**Files:**
- Modify: `project/src/app/(site)/webinar/page.tsx`
- Create: `project/src/app/(site)/webinar/[slug]/page.tsx`, `project/src/features/webinar/{event-listing,event-detail-single,event-detail-class}.tsx`
- Modify: `project/src/app/sitemap.ts`, `project/src/lib/seo.ts`, `project/src/lib/analytics.ts`
- Test: `project/tests/e2e/webinar.spec.ts`

**Interfaces:**
- Consumes: `getEventListing`, `getEventDetail` (null → `notFound()`), komponen Task 5.
- Produces: `/webinar?kategori=&q=&n=` dan `/webinar/[slug]` (layout menurut `layout`); JSON-LD `Event` dibangun dari objek di kode; sitemap memuat semua slug published; event `cta_click` dengan `location` baru `price_box` | `sticky_bar` | `event_row`.

- [ ] **Step 1: Write the failing e2e.** Listing: kosong "Akan datang" menampilkan "Jadwal berikutnya lagi disiapin."; mengetik "Hadian" di pencarian mengecilkan daftar; "Muat lebih banyak" menambah baris dan teks "Menampilkan x dari y sesi" ikut berubah; `?n=abc&q=%25` tidak membuat 500 (**Review Focus 3**). Detail: `/webinar/slug-tidak-ada` → 404 (**Review Focus 1**); event tanpa pembicara/agenda tidak merender heading "Pembicara"/"Yang bakal dibahas" (**Review Focus 2**); event `multi_session` tanpa sesi tampil sebagai `single` (**Review Focus 5**); sticky bar terlihat di 390 dan tidak di 1440.
- [ ] **Step 2:** Run `pnpm --dir project test:e2e -g "webinar"`. Expected: FAIL.
- [ ] **Step 3:** Implement. Pencarian = `<form method="get">` (tanpa JS). `EventDetail` memilih `event-detail-class` hanya bila `layout === "multi_session" && sessions.length > 0`. Kotak harga mengambil tombol dari `registrationUrl`; "Tanya admin via WhatsApp ↗" dari `site_settings.admin_whatsapp_url` (sembunyikan bila kosong).
- [ ] **Step 4:** Bandingkan dengan frame Figma di 390/768/1440 untuk Detail Event, Detail Class, State harga; Run e2e + `pnpm --dir project lint; … typecheck; … test`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(webinar): listing, event and class detail pages (F-07, F-21)`.

### Task 8: `/template` dan `/template/[slug]`

**Files:**
- Create: `project/src/app/(site)/template/page.tsx`, `project/src/app/(site)/template/[slug]/page.tsx`, `project/src/features/template/{template-listing,template-detail}.tsx`
- Modify: `project/src/app/sitemap.ts`, `project/src/lib/seo.ts`
- Test: `project/tests/e2e/template.spec.ts`

**Interfaces:**
- Consumes: `getTemplateListing({ stage })`, `getTemplateDetail`, komponen Task 5.
- Produces: `/template?tahap=1..5` (filter via tautan, tanpa JS) dan `/template/[slug]`; JSON-LD `Product`.

- [ ] **Step 1: Write the failing e2e.** `/template?tahap=2` hanya memuat kartu "TAHAP 02 · RUMUSKAN"; `?tahap=9` → semua template (**Review Focus 3**); `/template/tidak-ada` → 404 (**Review Focus 1**); template tanpa `cover_path` tetap tampil dengan placeholder; template tanpa FAQ tidak merender "Pertanyaan yang sering muncul" (**Review Focus 2**); label "Urutkan: Terpopuler ↓" statis (DQ-3); "Ambil bundle 5 tahap · Rp199.000" muncul hanya bila bundle published ada.
- [ ] **Step 2:** Run `pnpm --dir project test:e2e -g "template"`. Expected: FAIL.
- [ ] **Step 3:** Implement. "Template lainnya" mengikuti aturan melingkar di database.md §6. Tombol beli memakai `purchase_url`; bila `null`, tombol diganti "Tanya admin via WhatsApp ↗".
- [ ] **Step 4:** Bandingkan dengan frame Figma 390/768/1440; run e2e + lint/typecheck/test. Expected: PASS.
- [ ] **Step 5: Commit** `feat(template): listing and detail pages (F-22)`.

---

## Fase D — CMS

### Task 9: Kit CMS: repeater, navigasi, izin

**Files:**
- Create: `project/src/features/admin/ui/form/repeater.tsx`, `project/src/features/admin/ui/form/tabs-form.tsx`
- Modify: `project/src/features/admin/shell/nav.ts`, `project/src/lib/auth/permissions.ts`, `project/src/lib/queries/admin/dashboard.ts`, `project/src/app/(admin)/admin/(cms)/page.tsx`
- Test: `project/tests/unit/permissions.test.ts`, `project/tests/unit/admin-schemas.test.ts` (tambah)

**Interfaces:**
- Produces: `<StringListField name label max itemMax />` (daftar teks berurutan, tambah/hapus/naik-turun, serial ke `FormData` sebagai `name[]`); `<ObjectListField<T> name fields />` untuk agenda/sesi/isi template; `parseList(formData, name)`; entri `NAV_GROUPS` baru "Template" (`/admin/templates`, `/admin/template-bundles`) dan modul permission `templates`, `template_bundles`; kartu dashboard "Template".

- [ ] **Step 1: Write the failing tests.** `permissions.test.ts`: `can("editor","templates","update")` true, `can("editor","template_bundles","delete")` true, `can("editor","settings","update")` tetap false. `admin-schemas.test.ts`: `parseList` mengubah `benefits[0]=a&benefits[1]=` menjadi `["a"]` (butir kosong dibuang), menolak 9 butir dan butir > batas dengan pesan Indonesia.
- [ ] **Step 2:** Run `pnpm --dir project vitest run tests/unit/permissions.test.ts tests/unit/admin-schemas.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement repeater (Client Component, tombol ↑ ↓ sesuai `SortButtons`, fokus terlihat, `aria-label` per butir) dan perbarui nav + izin + dashboard. Perbaiki cacat prioritas tinggi dari Task 0 yang menyentuh kit bersama.
- [ ] **Step 4:** Run perintah yang sama + lint/typecheck. Expected: PASS.
- [ ] **Step 5: Commit** `feat(admin): repeater fields, nav and permissions for templates (F-17)`.

### Task 10: Modul Webinar yang diperluas

**Files:**
- Modify: `project/src/features/admin/events/{schema,actions,event-form,events-manager}.tsx|ts`, `project/src/lib/queries/admin/content.ts`
- Create: `project/src/features/admin/events/{speakers-editor,agenda-editor,sessions-editor}.tsx`
- Test: `project/tests/unit/admin-schemas.test.ts` (tambah)

**Interfaces:**
- Consumes: Task 9; kolom & tabel anak Task 1.
- Produces: form webinar bertab **Info · Harga & Kuota · Konten · Pembicara · Kurikulum** (tab Kurikulum dan Mentor hanya bila `layout = multi_session`); `saveEvent(formData): Promise<ActionResult>` menulis `events` + tabel anak dalam satu RPC/transaksi sisi server dan memanggil `updateTag` untuk tiap tabel yang berubah; daftar webinar menampilkan chip harga/state dan `participant_count / capacity`.

- [ ] **Step 1: Write the failing tests** di `admin-schemas.test.ts` (**Review Focus 4**): `eventSchema` menolak `price_original_idr <= price_idr` dengan pesan pada field `price_original_idr`; menolak `participant_count > capacity`; menolak `capacity = 0`; mengisi `speakers` otomatis dari daftar pembicara bila kosong (DB-6); mengonversi `starts_at_local` 23.30 ke ISO WIB yang benar.
- [ ] **Step 2:** Run `pnpm --dir project vitest run tests/unit/admin-schemas.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement schema zod yang mencerminkan constraint DB persis, lalu form dan editor anak. Penyimpanan anak: hapus-lalu-sisipkan menurut urutan form di satu fungsi SQL `security invoker` agar RLS tetap berlaku (tambahkan sebagai migrasi `…0700_event_save_children.sql` bila perlu; **itu perubahan skema, minta izin user dulu**). Unggah foto pembicara ke `speakers/` lewat `uploadImage`.
- [ ] **Step 4:** Jalankan CMS lokal sebagai `editor`: buat event gratis, event berbayar dengan harga coret, class dengan 5 sesi; lihat hasilnya di `/webinar/<slug>` ≤ 60 detik tanpa deploy. Run lint/typecheck/test. Expected: PASS.
- [ ] **Step 5: Commit** `feat(admin): full event editor with pricing, speakers, agenda and sessions (F-17)`.

### Task 11: Modul Template dan Bundle

**Files:**
- Create: `project/src/app/(admin)/admin/(cms)/templates/{page.tsx,new/page.tsx,[id]/page.tsx}`, `…/template-bundles/page.tsx`
- Create: `project/src/features/admin/templates/{schema,actions,template-form,templates-manager,bundle-manager}.tsx|ts`, `project/src/lib/queries/admin/templates.ts`
- Test: `project/tests/unit/admin-schemas.test.ts` (tambah)

**Interfaces:**
- Consumes: Task 9; T-23 – T-25.
- Produces: daftar template (filter tahap, tampil/sembunyi, unggulan, urut), form template (formats multi-pilih, cover upload, daftar "Isi template", benefit, audiens, FAQ khusus template), modul Bundle (CRUD satu halaman).

- [ ] **Step 1: Write the failing tests:** `templateSchema` menolak `formats` kosong dan `stage = 6`; menerima `price_idr = 0`; `bundleSchema` menolak `price_original_idr <= price_idr`; slug otomatis dari judul dan unik.
- [ ] **Step 2:** Run `pnpm --dir project vitest run tests/unit/admin-schemas.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement mengikuti pola FAQ/Pengurus di [design-admin §12](../design/design-admin.md#12-sampel-crud-satu-halaman); semua mutasi lewat Server Action dengan `requireStaff()`.
- [ ] **Step 4:** Jalankan lokal sebagai `editor`; template baru muncul di `/template` dan, bila diberi `is_featured`, di beranda. Run lint/typecheck/test. Expected: PASS.
- [ ] **Step 5: Commit** `feat(admin): template and bundle modules (F-17)`.

### Task 12: Modul beranda yang diperluas

**Files:**
- Modify: `project/src/features/admin/media/hero-manager.tsx` (statistik per `scope`), `features/admin/content/{partners-manager,activities-manager}.tsx`, `features/admin/faqs/faq-manager.tsx`, `features/admin/settings/settings-form.tsx`, `features/admin/content/schemas.ts`
- Test: `project/tests/unit/admin-schemas.test.ts` (tambah)

**Interfaces:**
- Consumes: Task 9; kolom baru T-01, T-02, T-04, T-05, T-11.
- Produces: tab Statistik memilih `scope` (Beranda · Webinar · Template, maks 4 per scope); Kolaborasi memilih `kind`; Kegiatan mengunggah foto + caption (emoji opsional); FAQ punya filter "Beranda / Event tertentu / Template tertentu"; Pengaturan memuat `admin_whatsapp_url`.

- [ ] **Step 1: Write the failing tests:** skema kegiatan menolak data tanpa emoji **dan** tanpa gambar; skema statistik menolak item ke-5 dalam `scope` yang sama tetapi menerima item pertama di `scope` lain; skema pengaturan menolak `admin_whatsapp_url` yang bukan `https://`.
- [ ] **Step 2:** Run `pnpm --dir project vitest run tests/unit/admin-schemas.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement. Perbaiki cacat prioritas sedang/rendah dari Task 0 yang tersisa di modul-modul ini.
- [ ] **Step 4:** Telusuri ulang seluruh CMS sebagai `admin` dan `editor` (daftar langkah Task 0 Step 4); semua cacat di file findings bertanda selesai atau dialihkan eksplisit. Run lint/typecheck/test + `db:test`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(admin): stats scopes, partner kinds, activity images, scoped FAQs (F-17, F-18)`.

---

## Fase E — Dokumen & QA

### Task 13: Sinkronisasi dokumen

**Files:**
- Modify: `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/design/design-web.md`, `docs/design/design-admin.md`, `docs/design/figma-spec/README.md`, `docs/README.md`, `docs/plan/2026-12-01-homepage-restructure.md` (banner "Ditunda")
- Create: `docs/design/figma-spec/{02-semua-webinar,03-detail-event,04-detail-class,05-template-listing,06-template-detail}/` (diisi tiap task halaman)

**Interfaces:**
- Produces: dokumen konsisten dengan kode.

- [ ] **Step 1:** PRD: tambah F-21 (Detail Event & Class), F-22 (Template listing & detail); ubah F-01 (navbar + Template), F-05 (foto kegiatan), F-06 (5 tab, chip harga, tautan detail), F-07 (listing berdesain, P1 → P0), F-08 (5 pengurus), F-15 (lokasi analitik baru), F-17 (modul baru); catat DQ-1 – DQ-4 sebagai Q-12 – Q-15; perbarui §3 IA, §7 matriks.
- [ ] **Step 2:** ARCHITECTURE: AD-4 diganti ("detail webinar kini ada; registrasi internal tetap Phase 2"), §3.2 daftar migrasi, §4.3 tabel mengacu `docs/database.md`, §5.1 matriks RLS, §7 daftar query, §9.2/§9.3 navigasi + izin (selaraskan dengan kenyataan `nav.ts` dari Task 0).
- [ ] **Step 3:** design-web: daftarkan C-51 – C-66 dan section baru di §3/§4; tandai v0.5 DRAFT "ditunda, digantikan Figma Web Ready To dev". design-admin: C-41… untuk repeater.
- [ ] **Step 4:** Verifikasi tautan dokumen dan ID: `rg "F-2[12]|C-5[1-9]|C-6[0-6]|T-2[0-5]" docs` mengembalikan definisi sekaligus pemakaian untuk tiap ID.
- [ ] **Step 5: Commit** `docs: sync PRD, architecture and design docs with Figma web-ready pages`.

### Task 14: QA akhir

**Files:**
- Modify: `project/tests/e2e/*.spec.ts` (lengkapi)

- [ ] **Step 1:** Run `pnpm --dir project lint; pnpm --dir project typecheck; pnpm --dir project test; pnpm --dir project db:test; pnpm --dir project build`. Expected: semua hijau; laporkan hasil apa adanya.
- [ ] **Step 2:** Run `pnpm --dir project test:e2e` pada 390 dan 1440 (+ tablet 768 untuk 4 halaman baru). Expected: PASS, axe 0 violation, tidak ada scroll horizontal di 360px.
- [ ] **Step 3:** Bandingkan tiap halaman × 3 viewport dengan frame Figma (`figma_capture_screenshot` vs screenshot Playwright); selisih > toleransi dicatat dan diperbaiki atau diangkat ke user.
- [ ] **Step 4:** Keyboard-only: tab, accordion, sticky bar, repeater CMS. Lighthouse mobile ≥ 90 untuk `/`, `/webinar`, `/webinar/[slug]`, `/template`.
- [ ] **Step 5:** Laporan akhir: apa yang diubah, apa yang belum diverifikasi, status DQ-1 – DQ-4. **Jangan** push migrasi ke staging/production tanpa izin user.

---

## Self-review

- **Cakupan spec:** 6 section Figma → Task 6, 7, 8 (detail class ikut Task 7); skema → Task 1–2 + database.md; CMS → Task 0, 9–12; dokumen → Task 13. Frame Menu Open ditangani Task 6 (tautan "Template" di `mobile-menu.tsx`).
- **Konsistensi tipe:** `EventPriceState`, `getEventPriceState`, `formatPriceIdr`, `priceChipLabel`, `stageLabel`, `parseListingParams`, dan 5 fungsi query dipakai dengan nama yang sama di Task 3 – 8.
- **Review Focus:** 1 → Task 7, 8 · 2 → Task 5, 7, 8 · 3 → Task 4, 7, 8 · 4 → Task 1, 10, 11 · 5 → Task 3, 4, 7.
- **Risiko:**
  - Figma tidak konsisten (harga template beranda vs listing, "Menampilkan 6 dari 8 sesi" padahal 6 baris): DQ-1, DQ-2.
  - Mock cover template tidak bisa digenerate, butuh gambar dari pengurus (DB-11).
  - Task 10 mungkin butuh migrasi ketujuh (simpan anak atomik); perlu izin sebelum dibuat.
  - Mengabaikan v0.5 membuang kerja desain draft; hanya ditandai, tidak dihapus.
  - Docker/Supabase lokal belum terverifikasi di mesin ini (Task 0 Step 3).
