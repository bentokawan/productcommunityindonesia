# CMS Polish: Dashboard, Status Aktif, Kartu Ringkas, shadcn, FAB Mobile — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Status: DISETUJUI (Task 0 selesai)** — migrasi `is_published` + apply ke cloud dan dependency `react-day-picker` + `date-fns` disetujui user pada 2026-12-02.

**Goal:** CMS `/admin` lebih ringkas dan cepat dipakai: dashboard hanya berisi data penting, status aktif/nonaktif satu klik di Hero, Kegiatan, Grup Komunitas, dan Webinar, kartu Hero dan Kegiatan lebih kecil, semua input memakai komponen shadcn/ui, dan di mobile tombol tambah dan filter menjadi FAB dengan bottom sheet.

**Architecture:** Komponen shadcn disalin ke `project/src/components/admin-ui/` (terpisah dari `components/ui/` milik situs, yang sudah punya `button`, `tabs`, `badge`, `accordion`) dan diwarnai token `--admin-*`. Pembungkus yang sudah ada (`AdminInput`, `AdminTextarea`, `AdminSelect`, `CheckboxCard`) dipertahankan namanya tetapi isinya diganti primitif shadcn, supaya pemanggilnya tidak berubah kecuali `AdminSelect`. Status aktif memakai kolom `is_published` (sudah ada di `hero_slides` dan `events`, ditambah ke `activities` dan `community_groups` lewat migrasi baru) dan satu Server Action per modul.

**Tech Stack:** Next.js 16 App Router, Tailwind v4, Radix (`radix-ui` sudah terpasang), shadcn/ui (salin kode, bukan paket), Supabase, zod, vitest.

**Spec:** permintaan user 2026-12-02 (5 poin CMS + screenshot form "Tambah Webinar": select native "Format acara" dan input `datetime-local` "Jadwal mulai (WIB)" harus diganti) · [design-admin](../design/design-admin.md) · [ARCHITECTURE §9](../ARCHITECTURE.md)

## Global Constraints

- Mutasi hanya lewat Server Action `features/admin/<modul>/actions.ts`: `requireStaff()` → zod → klien sesi user → `revalidateTag(<tabel>, "max")` (AGENTS §4.2, ARCHITECTURE §9.5).
- Styling admin hanya token `--admin-*` / utilitas `admin-text-*`; tanpa hex/px literal. Token admin tidak dipakai di situs.
- Kode situs publik tidak import `components/admin-ui`.
- Skema hanya berubah lewat migrasi baru; RLS tetap aktif, tanpa policy tulis `anon`.
- Copy UI Bahasa Indonesia santai; label status persis: **"Aktif"** / **"Nonaktif"** (menggantikan "Tampil" / "Disembunyikan" di modul yang disentuh).
- Selesai = `pnpm --dir project lint && pnpm --dir project typecheck && pnpm --dir project test` (+ `db:test` bila bisa; di mesin ini Docker tidak ada, lihat findings F-13).
- Perubahan komponen/tabel memperbarui design-admin §11, ARCHITECTURE §4/§5/§9, PRD F-17 (Task 8).

## Review Focus

1. **Item dinonaktifkan harus hilang dari situs tanpa deploy**, dan muncul lagi saat diaktifkan (revalidasi tag + filter query publik + RLS anon). Tes: Task 1 (pgTAP anon), Task 2 (unit: action memanggil `revalidateTag` dengan tag tabelnya).
2. **Baris lama tetap tampil setelah migrasi** (default `true`, `not null`). Tes: Task 1.
3. **Form tetap terkirim dengan nama field yang sama** setelah select/checkbox/datetime diganti komponen Radix: `FormData` harus berisi `layout`, `category_id`, `is_published=on`, `starts_at_local=YYYY-MM-DDTHH:mm`. Tes: Task 3 dan Task 4.
4. **Jam WIB tidak bergeser** di date-time picker (23.30 WIB tetap 23.30, bukan hari berikutnya/sebelumnya di zona browser lain). Tes: Task 3.
5. **FAB tidak menutupi baris terakhir atau tombol aksi** di mobile, dan toggle tidak bisa diklik dua kali saat request berjalan. Tes: Task 6 (padding bawah + `disabled` saat pending) dan Task 2.

---

### Task 0: Persetujuan user (tanpa kode)

- [ ] **Step 1:** Minta izin migrasi `activities.is_published` dan `community_groups.is_published` (AGENTS §7.1). Tanpa ini, toggle Kegiatan dan Grup tidak bisa dibuat; Hero dan Webinar tetap bisa.
- [ ] **Step 2:** Minta izin dependency `react-day-picker` dan `date-fns` (dibutuhkan komponen `Calendar` shadcn untuk date picker). Alternatif tanpa dependency: tetap `datetime-local` native yang hanya dirapikan gayanya; poin 4 untuk field tanggal tidak terpenuhi.
- [ ] **Step 3:** Catat keputusan di bagian "Keputusan" di bawah plan ini. Bottom sheet memakai Radix Dialog yang sudah ada (bukan `vaul`), jadi tidak butuh dependency tambahan.

### Task 1: Migrasi status aktif Kegiatan & Grup

**Files:**
- Create: `supabase/migrations/20261202000100_activities_groups_published.sql`
- Create: `supabase/tests/database/05_published_flags.test.sql`
- Modify: `project/src/lib/queries/home.ts:93,116` (filter `.eq("is_published", true)`), `project/src/lib/supabase/database.types.ts` (generate)

**Interfaces:**
- Produces: kolom `activities.is_published boolean not null default true`, `community_groups.is_published boolean not null default true`; policy `activities_select_public` dan `community_groups_select_public` diganti `using (is_published)`; policy staff select tetap melihat semua baris.

- [ ] **Step 1: Write the failing test** `05_published_flags.test.sql` (pgTAP): kolom ada dan default `true`; baris seed lama `is_published = true`; sebagai `anon`, baris dengan `is_published = false` tidak terlihat di kedua tabel; sebagai staff (`request.jwt.claims` editor) baris itu terlihat.
- [ ] **Step 2:** Run `pnpm --dir project db:test`. Expected: FAIL. Bila Docker tidak ada, catat dan lanjut; tes dijalankan di CI.
- [ ] **Step 3:** Tulis migrasi (urutan ARCHITECTURE §3.2: `alter table … add column` → `drop policy` + `create policy … for select to anon using (is_published)` → `comment on column`). Tambah filter di `home.ts`.
- [ ] **Step 4:** Run `db:test` (atau catat terhalang), lalu `pnpm --dir project db:types`. Bila lokal tidak bisa, generate dari cloud lewat Supabase MCP `generate_typescript_types` **hanya setelah** migrasi diterapkan ke cloud dengan izin user.
- [ ] **Step 5: Commit** `feat(db): published flag for activities and community groups (T-05, T-06)`.

### Task 2: Toggle Aktif/Nonaktif di 4 modul

**Files:**
- Create: `project/src/features/admin/ui/publish-toggle.tsx`
- Modify: `project/src/features/admin/media/actions.ts`, `content/actions.ts`, `events/actions.ts`, `media/hero-manager.tsx`, `content/activities-manager.tsx`, `media/groups-manager.tsx`, `events/events-manager.tsx`, `content/schemas.ts`, `media/schemas.ts` (checkbox "Aktif" di form kegiatan & grup)
- Test: `project/tests/unit/publish-toggle.test.tsx`, `project/tests/unit/admin-schemas.test.ts` (tambah)

**Interfaces:**
- Consumes: kolom Task 1; `Switch` dari Task 3 (bila Task 3 belum selesai, pakai `<button role="switch">` lalu diganti di Task 3).
- Produces:
  - `setHeroSlidePublished(id: string, isPublished: boolean): Promise<ActionResult>` (media/actions.ts, tag `hero_slides`)
  - `setCommunityGroupPublished(id, isPublished)` (media/actions.ts, tag `community_groups`)
  - `setActivityPublished(id, isPublished)` (content/actions.ts, tag `activities`)
  - `setEventPublished(id, isPublished)` (events/actions.ts, tag `events`)
  - `<PublishToggle checked: boolean; pending: boolean; onCheckedChange(next: boolean): void; label: string />`; teks status "Aktif" / "Nonaktif", `aria-label={`Status ${label}`}`, `disabled` saat `pending`.

- [ ] **Step 1: Write the failing tests.** `publish-toggle.test.tsx`: render `checked` → ada `role="switch"`, `aria-checked="true"`, teks "Aktif"; `checked={false}` → "Nonaktif"; `pending` → atribut `disabled`. `admin-schemas.test.ts`: `publishToggleSchema.parse({ id: "x", isPublished: true })` gagal (id bukan uuid); uuid valid lolos.
- [ ] **Step 2:** Run `pnpm --dir project vitest run tests/unit/publish-toggle.test.tsx tests/unit/admin-schemas.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement. Satu `publishToggleSchema = z.object({ id: z.uuid(), isPublished: z.boolean() })` di `features/admin/ui/publish.ts`, dipakai keempat action (pola `toggleTemplatePublished` di `templates/actions.ts:285`). Toggle tampil di kartu Hero/Kegiatan (Task 5), di baris tabel Grup, dan di kartu Webinar. Toast: `"<nama>" diaktifkan.` / `"<nama>" dinonaktifkan.` Form kegiatan & grup memuat `CheckboxCard` "Aktif" (default tercentang) dengan `name="is_published"`.
- [ ] **Step 4:** Run tes yang sama + `pnpm --dir project typecheck`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(admin): active/inactive toggle for hero, activities, groups, events (F-17)`.

### Task 3: Fondasi shadcn/ui untuk admin

**Files:**
- Create: `project/components.json` (aliases `ui` → `@/components/admin-ui`, `utils` → `@/lib/utils`, `tailwind.css` → `src/app/globals.css`, `rsc: true`, `iconLibrary: lucide`)
- Create via `pnpm dlx shadcn@latest add input textarea select checkbox switch label popover calendar`: `project/src/components/admin-ui/{input,textarea,select,checkbox,switch,label,popover,calendar}.tsx`
- Create: `project/src/components/admin-ui/date-time-picker.tsx`
- Modify: `project/src/app/globals.css` (jangan biarkan CLI menimpa `@theme` situs; kelas komponen diganti ke token admin)
- Test: `project/tests/unit/admin-ui.test.tsx`

**Interfaces:**
- Produces:
  - `<DateTimePicker name: string; defaultValue?: string /* "YYYY-MM-DDTHH:mm" WIB */; required?: boolean; id?: string; invalid?: boolean />` — Popover + Calendar untuk tanggal, input jam `HH:mm` (step 5 menit), dan `<input type="hidden" name={name}>` berisi `YYYY-MM-DDTHH:mm` WIB. Tanggal diolah sebagai string kalender, tidak lewat `Date` zona browser.
  - `joinWibLocal(date: string /* YYYY-MM-DD */, time: string /* HH:mm */): string` dan `splitWibLocal(v: string): { date: string; time: string }` di file yang sama.
  - Komponen shadcn memakai `--admin-*`: field `h-12 rounded-full bg-admin-surface border-admin-line`, fokus `ring-admin-ink/25`, invalid `border-admin-danger bg-admin-rose-soft` (nilai sama dengan `adminFieldClass` di `features/admin/ui/styles.ts`).

- [ ] **Step 1: Write the failing tests** di `admin-ui.test.tsx`: `joinWibLocal("2026-11-04","23:30") === "2026-11-04T23:30"`; `splitWibLocal("2026-11-04T23:30")` → `{ date: "2026-11-04", time: "23:30" }`; render `<DateTimePicker name="starts_at_local" defaultValue="2026-11-04T23:30" />` → HTML berisi `name="starts_at_local"` dan `value="2026-11-04T23:30"`, dan tombol tanggal bertuliskan `4 Nov 2026`; `<Select name="layout" defaultValue="single">` merender `<select` tersembunyi dengan `name="layout"` (Radix menyediakannya untuk form).
- [ ] **Step 2:** Run `pnpm --dir project vitest run tests/unit/admin-ui.test.tsx`. Expected: FAIL.
- [ ] **Step 3:** Jalankan CLI shadcn, lalu restyle setiap file ke token admin; hapus variabel tema shadcn (`--background`, `--primary`, …) yang ditambahkan CLI ke `globals.css`. Locale Calendar `id` dari `date-fns/locale`.
- [ ] **Step 4:** Run tes yang sama + lint + typecheck. Expected: PASS.
- [ ] **Step 5: Commit** `feat(admin): shadcn/ui primitives themed with admin tokens (C-41…)`.

### Task 4: Ganti semua input form ke shadcn

**Files:**
- Modify: `project/src/features/admin/ui/form/controls.tsx` (`AdminInput`→`Input`, `AdminTextarea`→`Textarea`, `CheckboxCard`→`Checkbox` + `Label`, `AdminSelect` jadi `AdminSelect({ name, options: { value: string; label: string }[], defaultValue?, value?, onValueChange?, placeholder?, required?, id?, "aria-invalid"? })`)
- Modify pemanggil `AdminSelect`: `audit-log/audit-log-viewer.tsx`, `content/partners-manager.tsx`, `events/{event-form,events-manager,sessions-editor,speakers-editor}.tsx`, `faqs/faq-manager.tsx`, `media/hero-manager.tsx`, `templates/{template-form,templates-manager}.tsx`, `ui/form/repeater.tsx`, `users/users-manager.tsx`
- Modify: `events/event-form.tsx` (`datetime-local` → `DateTimePicker name="starts_at_local"`), `events/sessions-editor.tsx` (sesi class), `ui/table-toolbar.tsx` (search → `Input`)
- Test: `project/tests/unit/admin-controls.test.tsx`

**Interfaces:**
- Consumes: Task 3.
- Produces: nama field `FormData` tidak berubah. Tidak boleh tersisa `<select`, `<textarea`, atau `type="datetime-local"` mentah di `features/admin/**` kecuali di `components/admin-ui` dan `image-upload.tsx` (`type="file"`).

- [ ] **Step 1: Write the failing tests:** `CheckboxCard name="is_published" defaultChecked` merender `role="checkbox"` dan input tersembunyi `name="is_published"` bernilai `on` (dibaca `z.preprocess(v === "on")` di `events/schema.ts:203`); `AdminSelect name="category_id" options=[…] required` merender `<select` tersembunyi dengan `name="category_id"` dan `required`; satu tes grep: `rg -n "<select|<textarea|datetime-local" project/src/features/admin` hanya mengembalikan nol baris (jalankan lewat `node:child_process` di tes, atau sebagai langkah verifikasi Step 4).
- [ ] **Step 2:** Run `pnpm --dir project vitest run tests/unit/admin-controls.test.tsx`. Expected: FAIL.
- [ ] **Step 3:** Implement pembungkus, lalu ubah tiap pemanggil `AdminSelect` dari anak `<option>` ke prop `options`. Opsi "Format acara" tetap: `single` → "Webinar (1 sesi)", `multi_session` → "Class (Multi-sesi)".
- [ ] **Step 4:** Run tes + `rg -n "<select|<textarea|datetime-local" project/src/features/admin` (Expected: kosong) + lint + typecheck + `pnpm --dir project test`. Expected: PASS.
- [ ] **Step 5:** Buka `/admin/events/new` di 1280 dan 390: pilih format, kategori, tanggal 4 Nov 2026 23.30, simpan; buka lagi, nilai sama. (Butuh login staff; bila tidak ada akun lokal, catat sebagai tidak terverifikasi.)
- [ ] **Step 6: Commit** `refactor(admin): replace native form controls with shadcn/ui (F-17)`.

### Task 5: Kartu ringkas Hero & Kegiatan + dashboard

**Files:**
- Create: `project/src/features/admin/ui/media-card.tsx`
- Modify: `media/hero-manager.tsx:162-215` (grid slide), `content/activities-manager.tsx` (tabel → grid kartu), `app/(admin)/admin/(cms)/page.tsx`, `lib/queries/admin/dashboard.ts`
- Test: `project/tests/unit/admin-dashboard.test.ts`, `project/tests/unit/media-card.test.tsx`

**Interfaces:**
- Consumes: `PublishToggle` (Task 2), `SortButtons`, `RowActions`.
- Produces:
  - `<MediaCardGrid>` = `grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5`
  - `<MediaCard imageUrl: string | null; fallback?: ReactNode /* emoji */; title: string; subtitle?: string; footer: ReactNode; inactive?: boolean />` — gambar `aspect-4/3`, judul `admin-text-label` satu baris, subtitle `admin-text-chip` satu baris, footer berisi toggle + urut + aksi; `inactive` menurunkan opacity gambar.
  - `getDashboardData()` mengembalikan `{ nextWebinar, metrics: { upcomingEvents, publishedEvents, publishedTemplates, inactiveItems }, incompleteItems }` — **tanpa** `recentLogs`, tanpa query `audit_logs`, tanpa parameter `role`.

- [ ] **Step 1: Write the failing tests.** `admin-dashboard.test.ts`: fungsi murni `summarizeDashboard(rows, now)` (diekstrak dari `getDashboardData`) menghitung `upcomingEvents` hanya event `is_published` dengan `starts_at > now`; `inactiveItems` = jumlah baris `is_published=false` di hero_slides, events, templates, activities, community_groups; objek hasil tidak punya kunci `recentLogs`. `media-card.test.tsx`: tanpa `imageUrl` merender `fallback`; `inactive` menambah kelas `opacity-50` pada gambar.
- [ ] **Step 2:** Run kedua file. Expected: FAIL.
- [ ] **Step 3:** Implement. Dashboard: baris atas = kartu "Webinar berikutnya" (tetap) + 4 metrik di atas: "Webinar akan datang", "Webinar terbit", "Template terbit", "Konten nonaktif" (tautan ke modul pertama yang punya item nonaktif); baris bawah = "Perlu dilengkapi" lebar penuh. Hapus panel "Aktivitas terbaru" dan import yang tidak terpakai. Hero dan Kegiatan memakai `MediaCardGrid` yang sama.
- [ ] **Step 4:** Run tes + lint + typecheck. Buka `/admin`, `/admin/hero`, `/admin/activities` di 1280: 5 kartu per baris, tidak ada kartu dalam kartu.
- [ ] **Step 5: Commit** `feat(admin): compact media cards and focused dashboard (F-17)`.

### Task 6: Mobile — FAB dan bottom sheet

**Files:**
- Create: `project/src/features/admin/ui/admin-fab.tsx`
- Modify: `ui/table-toolbar.tsx`, `ui/admin-sheet.tsx`, `ui/form/form-dialog.tsx`, `shell/admin-shell.tsx` (padding bawah konten)
- Test: `project/tests/unit/admin-fab.test.tsx`

**Interfaces:**
- Consumes: `TableToolbarProps` yang ada (`addLabel`, `onAdd`, `addHref`, `filters`).
- Produces:
  - `<AdminFab actions: { label: string; icon: "add" | "filter"; onClick?: () => void; href?: string; badge?: number }[] />` — `fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 flex flex-col gap-3 md:hidden`; tombol bulat `size-14`, aksi utama (add) `bg-admin-ink`, filter `bg-admin-canvas border`; label teks lewat `aria-label` dan `title`.
  - `TableToolbar` di `<md`: tombol tambah dan blok `filters` disembunyikan dari bar; muncul sebagai FAB "Tambah" dan FAB "Filter" (badge = jumlah filter aktif, prop baru `activeFilterCount?: number`). FAB Filter membuka `AdminSheet` judul "Filter" berisi `filters` + tombol "Terapkan" yang menutup sheet. Search tetap di bar.
  - `AdminSheet` & `FormDialog` di `<md`: bottom sheet `max-h-[90dvh]`, handle `h-1 w-10 rounded-full bg-admin-line` di atas, tombol aksi form menempel di bawah (`sticky bottom-0`) dengan `pb-[env(safe-area-inset-bottom)]`.
  - `admin-shell` menambah `pb-28 md:pb-0` pada area konten agar FAB tidak menutupi baris terakhir.

- [ ] **Step 1: Write the failing tests:** `AdminFab` dengan `[{label:"Tambah Kegiatan",icon:"add"},{label:"Filter",icon:"filter",badge:2}]` merender dua tombol dengan `aria-label` tersebut, kelas `md:hidden`, dan teks badge `2`; `badge: 0` tidak merender badge; `TableToolbar` dengan `addLabel` merender tombol tambah desktop dengan kelas `hidden md:inline-flex`.
- [ ] **Step 2:** Run `pnpm --dir project vitest run tests/unit/admin-fab.test.tsx`. Expected: FAIL.
- [ ] **Step 3:** Implement. Modul tanpa filter (Kegiatan, Grup) hanya mendapat FAB Tambah.
- [ ] **Step 4:** Run tes + lint + typecheck. Buka `/admin/events`, `/admin/activities`, `/admin/hero` di 390×844: FAB tidak menutupi aksi baris terakhir setelah scroll ke bawah; sheet Filter bisa ditutup dengan Esc dan geser fokus kembali ke FAB.
- [ ] **Step 5: Commit** `feat(admin): mobile FAB and bottom-sheet filters (F-17)`.

### Task 7: Terapkan ke cloud (dengan izin)

- [ ] **Step 1:** Setelah user menyetujui, terapkan migrasi Task 1 ke project Supabase `impeqvklmocnpryzyogi` lewat MCP `apply_migration`, lalu `generate_typescript_types` dan bandingkan dengan `database.types.ts`.
- [ ] **Step 2:** Revalidasi tag `activities` dan `community_groups`; cek beranda masih menampilkan 4 kegiatan dan 4 grup.

### Task 8: Dokumen & verifikasi akhir

**Files:** `docs/design/design-admin.md` (§11 komponen baru: `PublishToggle`, `MediaCard`, `AdminFab`, `DateTimePicker`, primitif shadcn; §3 dashboard), `docs/ARCHITECTURE.md` (§4 kolom baru T-05/T-06, §5.1 RLS, §9 dashboard tanpa audit log), `docs/PRD.md` (F-17)

- [ ] **Step 1:** Perbarui dokumen di atas.
- [ ] **Step 2:** Run `pnpm --dir project lint && pnpm --dir project typecheck && pnpm --dir project test && pnpm --dir project build && pnpm --dir project test:e2e`. Expected: semua lulus; laporkan apa adanya.
- [ ] **Step 3: Commit** `docs: sync CMS polish (F-17)`.

## Keputusan (diisi di Task 0)

- Migrasi `is_published` kegiatan & grup: **Disetujui** — tambah kolom `is_published` ke `activities` & `community_groups` dan terapkan ke Supabase Cloud di Task 7.
- Dependency `react-day-picker` + `date-fns`: **Disetujui** — dipasang di `project/` untuk komponen `Calendar` / `DateTimePicker` shadcn.
- Bottom sheet mobile: memakai Radix Dialog yang sudah ada (tanpa `vaul`).

## Risiko

- CLI shadcn bisa menulis variabel tema ke `globals.css` dan bentrok dengan token situs; Task 3 Step 3 menghapusnya.
- Radix `Select` merender `<select>` tersembunyi hanya bila prop `name` diberikan; pemanggil yang lupa `name` akan mengirim form tanpa nilai. Tes Task 4 mengunci kasus ini.
- Login staff lokal belum ada (findings F-12), jadi cek manual Task 4–6 mungkin hanya sebatas render tanpa simpan.
