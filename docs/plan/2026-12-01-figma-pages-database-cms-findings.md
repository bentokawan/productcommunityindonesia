# Findings: baseline lingkungan dan audit CMS (2026-12-01)

Dihasilkan oleh Task 0 plan `figma-pages-database-cms`. Tidak ada cacat yang diperbaiki di task ini; daftar ini jadi masukan Task 10-12.

Batasan lingkungan: Windows, tanpa Docker dan tanpa Postgres lokal. Penelusuran CMS lewat browser (Step 4) tidak bisa dilakukan karena butuh login ke database; diganti audit tingkat kode. Tidak ada tulis ke Supabase Cloud. Cacat bertanda "kode" belum direproduksi di runtime.

## Baseline

| Perintah | Hasil |
|----------|-------|
| `corepack enable` | Gagal: `EPERM: operation not permitted, open 'C:\Program Files\nodejs\pnpx'` (tanpa hak admin). Diganti `npm install -g pnpm` -> pnpm 12.25.1 (Node v22.21.0). |
| `pnpm --dir project install` | Lulus (489 paket, 1m36s). `project/node_modules` ada. |
| `pnpm --dir project lint` | Lulus, 0 error / 0 warning. |
| `pnpm --dir project typecheck` | Lulus, 0 error. |
| `pnpm --dir project test` | Lulus: 7 file, 25 tes lulus, 0 gagal. Peringatan Vite: `vitest.config.ts` memakai ESM di file CommonJS (set `"type": "module"` atau ganti ke `.mjs`). |
| `pnpm --dir project build` | Lulus (exit 0), seluruh rute `/admin/*` terbentuk. Dijalankan dengan `project/.env` yang sudah ada; `.env` tidak diubah. |
| `pnpm --dir project db:start` | Gagal: `{"code":"DockerLifecycleInspectError","message":"failed to inspect container health: docker: command not found (podman also not found) ..."}` |
| `pnpm --dir project db:reset` | Tidak dijalankan (bergantung pada `db:start`; Docker tidak ada). |
| `pnpm --dir project db:test` | Gagal: `DbConnectError ... dial error (connect ECONNREFUSED 127.0.0.1:54322)`, saran: "Make sure Docker is running, then run: supabase start". |

Catatan tambahan baseline:
- `supabase/seeds/` hanya berisi `01`-`10`; file `90_local_dev_users.sql` yang disebut brief Task 0 tidak ada. Login lokal sebagai admin/editor belum punya seed (lihat F-12).
- `supabase/tests/database/` hanya `01_schema_constraints` dan `02_rls_anon`; tidak ada tes RLS untuk staff/admin/editor (F-11).

## Daftar cacat

### Ringkasan status (diperbarui Task 12 — 2026-12-02)

| ID | Status | Catatan |
|----|--------|---------|
| F-01 | Dialihkan | Label "Log Aktivitas" diselaraskan (Task 9); tab Pengaturan di `/admin/account` dipertahankan agar tidak mengubah UX akun saat ini. |
| F-02 | Selesai (Task 10) | Paginasi 12 item/halaman ditambahkan di `EventsManager`. |
| F-03 | Dialihkan | Di luar modul Task 10–12; jadwalkan di iterasi perbaikan Log Aktivitas. |
| F-04 | Selesai (Task 10) | Validasi format & tanggal kalender WIB sebelum `wibLocalToIso` + unit test. |
| F-05 | Dialihkan | Task 12 menambahkan `swapSortOrderInRows` untuk reorder per-scope (`site_stats`, `partners`, `faqs`); RPC SQL atomik butuh migrasi baru. |
| F-06 | Selesai (Task 12) | Blokir hapus, nonaktifkan, dan turunkan role akun sendiri di `users/actions.ts` dan `users-manager.tsx`. |
| F-07 | Selesai sebagian (Task 12) | Validasi UUID di `removeCmsUser` selesai; menampilkan kolom email dari `auth.users` dialihkan ke iterasi berikutnya. |
| F-08 | Dialihkan | Cleanup objek baru saat tulis DB gagal sudah mencakup `activities/`; cron pembersih objek yatim di luar cakupan. |
| F-09 | Dialihkan | Skeleton induk `(cms)/loading.tsx` dipakai bersama; tambah skeleton per-modul saat polish UX. |
| F-10 | Dialihkan | Revalidasi `revalidateTag(tag, "max")` konsisten di semua aksi CMS; evaluasi `updateTag` di iterasi caching. |
| F-11 | Dialihkan | Terhalang F-13 (Docker/Postgres lokal tidak tersedia untuk menjalankan pgTAP). |
| F-12 | Dialihkan | Terhalang F-13 (Docker/Postgres lokal tidak tersedia untuk menguji seed dev lokal). |
| F-13 | Dialihkan | Kendala lingkungan Windows tanpa Docker/Podman; jalankan `db:test` di CI. |
| F-14 | Selesai sebagian (Task 12) | Whitelist OTP `type` (`recovery\|invite\|email\|magiclink`) di `auth/confirm/route.ts` & batas maks 4 stat per scope selesai; validasi host URL spesifik dialihkan karena DB hanya mensyaratkan `^https://`. |
| F-15 | Dialihkan | Di luar modul Task 10–12; jadwalkan di iterasi perbaikan Dashboard. |
| F-16 | Selesai (Task 10) | Empty state filter webinar dibedakan + tombol "Reset filter" di `EventsManager`. |

### F-01 Navigasi tidak punya grup "Pengaturan"
- Modul: shell / nav
- Lokasi: `project/src/features/admin/shell/nav.ts:178-261`, `admin-shell.tsx:68`, `(cms)/settings/page.tsx`, `(cms)/users/page.tsx`
- Severity: medium
- Bukti: `NAV_GROUPS` hanya Dashboard, Konten Beranda, Webinar, "User Activity". ARCHITECTURE §9.2 mengharuskan grup "Pengaturan (admin)" berisi Link & Sosial Media, Pengguna, Log Aktivitas. Sekarang `/admin/settings` dan `/admin/users` hanya `redirect` ke `/admin/account?tab=links|users`, sidebar disembunyikan di `/admin/account` (`hideSidebar`), dan Log Aktivitas dilabeli "User Activity" sebagai grup tersendiri.
- Saran: tambah grup `settings` (roles admin) dengan 3 item sesuai §9.2 + `design-admin §3.2`, jadikan `/admin/settings` dan `/admin/users` halaman sungguhan atau selaraskan docs; ganti label "User Activity" jadi "Log Aktivitas"; update `resolveNavMeta` (judul "Pengaturan" di `/admin/account` jadi "Akun Saya").

### F-02 Daftar webinar tanpa paginasi
- Modul: Webinar
- Lokasi: `project/src/lib/queries/admin/content.ts:90` (`listEvents`), `events-manager.tsx:34-63,110`
- Severity: medium
- Bukti: `listEvents()` mengambil semua baris tanpa `range/limit`; filter dan pencarian hanya di klien; semua kartu dirender sekaligus. Makin banyak edisi, payload dan DOM membengkak.
- Saran: paginasi server-side (`range`, `count: "exact"`) dengan `searchParams` (`page`, `q`, `category`, `status`); filter dipindah ke query.

### F-03 Log Aktivitas: batas 100 tanpa paginasi, tanpa kolom/filter pengguna
- Modul: Log Aktivitas
- Lokasi: `project/src/lib/queries/admin/admin-modules.ts:24-31`, `audit-log-viewer.tsx:442-531`
- Severity: medium
- Bukti: `listAuditLogs` hard `limit(100)`, tidak ada halaman berikutnya, jadi log lama tidak terjangkau. `audit_logs.actor_id` ada (migrasi `20261124001100_audit_logs.sql:6`) tetapi viewer tidak menampilkan siapa pelakunya dan hanya punya filter tabel. ARCHITECTURE §9.3 menyebut "Filter tabel & user".
- Saran: paginasi server-side, join nama dari `profiles` (admin boleh membaca semua profil), tambah filter pengguna dan rentang tanggal.

### F-04 `wibLocalToIso` melempar RangeError pada input tidak valid
- Modul: Webinar (form)
- Lokasi: `project/src/features/admin/events/schema.ts:48-53` (dipakai `events/actions.ts` saat `saveEvent`)
- Severity: medium
- Bukti: `starts_at_local` hanya divalidasi `min(1)`. Nilai selain `YYYY-MM-DDTHH:mm` (mis. kiriman manual FormData `abc`) membuat `new Date(...).toISOString()` melempar `RangeError: Invalid time value`, jadi Server Action 500 alih-alih `fieldErrors`.
- Saran: validasi regex/`refine` pada skema (parse tanggal valid) sebelum `wibLocalToIso`; tambah unit test (valid, invalid, 16 vs 19 karakter).

### F-05 Reorder tidak atomik dan rawan balapan
- Modul: semua modul berurutan (hero, statistik, partner, kegiatan, grup, pengurus, FAQ, kategori)
- Lokasi: `project/src/features/admin/ui/sort.ts:15-64`
- Severity: low
- Bukti: `swapSortOrder` mengambil seluruh tabel lalu melakukan dua `update` terpisah; bila update kedua gagal, dua baris memiliki `sort_order` sama. `nextSortOrder` baca-lalu-tulis (dua editor bersamaan bisa dapat nomor sama). Saat `i === -1` (id tidak ada) fungsi diam-diam `ok: true`.
- Saran: pindah ke fungsi SQL (RPC) yang menukar dalam satu transaksi, kembalikan error bila id tidak ditemukan; opsional constraint unik deferrable.

### F-06 Hapus pengguna: tanpa pengaman hapus diri sendiri, ganti role/nonaktif diri sendiri tanpa peringatan
- Modul: Pengguna
- Lokasi: `project/src/features/admin/users/actions.ts:75-93,95-120` (aksi) , `users-manager.tsx:313,356-387`
- Severity: medium
- Bukti: aksi Hapus muncul untuk baris milik sendiri (`currentUserId` hanya dipakai untuk label "(Kamu)"). Bila ada admin lain, admin bisa menghapus atau menonaktifkan dirinya sendiri; trigger `guard_last_admin` hanya melindungi admin terakhir. Sesi sendiri baru mati di request berikutnya tanpa penjelasan. Juga `removeCmsUser` menghapus profil lalu `auth.admin.deleteUser`; bila langkah kedua gagal, profil sudah hilang tetapi akun auth yatim tertinggal (pesan error saja, tanpa rollback). ARCHITECTURE §9.3 menyatakan "D = nonaktifkan + `auth.admin.deleteUser`".
- Saran: sembunyikan/blokir Hapus dan "Akun aktif" untuk `userId === staff.userId` di UI dan server action; urutkan: nonaktifkan dulu, `deleteUser`, baru hapus profil (atau dokumentasikan kompensasi).

### F-07 Pengguna: Server Action tidak memvalidasi `userId` hapus; tidak ada email di tabel
- Modul: Pengguna
- Lokasi: `project/src/features/admin/users/actions.ts:95` (`removeCmsUser(userId: string)`), `users-manager.tsx:267-300`
- Severity: low
- Bukti: `userId` argumen mentah tidak divalidasi `z.string().uuid()` (query tetap aman via parameter, tetapi tidak konsisten dengan `updateUserSchema`). Tabel pengguna tidak menampilkan email, sehingga dua orang bernama sama tidak dapat dibedakan; email hanya ada di `auth.users`.
- Saran: validasi UUID di awal aksi; ambil email lewat service client (server-only) dan tampilkan.

### F-08 Kegagalan bisa menyisakan objek storage yatim
- Modul: Hero, Grup, Pengurus, Webinar (unggah gambar)
- Lokasi: `project/src/features/admin/media/actions.ts:77-141,173-233,268-334`, `events/actions.ts:15-84` dan `86-102`
- Severity: low
- Bukti: urutan "upload baru -> update DB -> hapus lama". Jika proses mati/gagal setelah update DB berhasil tetapi sebelum `removeImage(oldPath)`, atau `removeImage` gagal (hanya `console.error` di `storage.ts:130-142`), objek lama tertinggal tanpa pembersihan. Pada hapus baris (`removeHeroSlide` dst.) baris dihapus dulu, baru `removeImage`; kegagalan storage tidak dilaporkan ke pengguna. Tidak ada job pembersih objek yatim.
- Saran: laporkan/telemetri kegagalan `removeImage` (toast peringatan), tambah script/cron pembersih objek `media` yang tidak dirujuk tabel; tes integrasi untuk alur ganti dan hapus.

### F-09 Folder `loading.tsx` dan `error.tsx` hanya di level `(cms)`
- Modul: semua modul
- Lokasi: `project/src/app/(admin)/admin/(cms)/` (hanya `loading.tsx`, `error.tsx` induk, dan `faqs/loading.tsx`)
- Severity: low
- Bukti: ARCHITECTURE §9.4 menyatakan "tiap modul punya `loading.tsx` (skeleton) & `error.tsx`". Hanya `faqs` punya `loading.tsx` sendiri; modul lain jatuh ke skeleton tabel induk (`TableSkeleton rows=4`) yang tidak cocok untuk kartu webinar, form event, atau dashboard. `error.tsx` induk tidak menangkap error sebagai `error` (parameter tidak dipakai, tidak ada log) dan tidak membedakan 403.
- Saran: tambah `loading.tsx` per modul (kartu untuk events, form untuk events/new dan events/[id], dashboard); atau perbarui ARCHITECTURE bila skeleton tunggal memang diterima. Log `error.digest` di `error.tsx`.

### F-10 Revalidasi memakai `revalidateTag(tag, "max")`, tidak ada `updateTag`
- Modul: semua Server Action konten
- Lokasi: `project/src/features/admin/content/actions.ts`, `events/actions.ts:81,99`, `faqs/actions.ts:15`, `media/actions.ts`, `settings/actions.ts:52`
- Severity: low
- Bukti: setelah mutasi, halaman publik yang memakai `unstable_cache` (`lib/queries/home.ts`, `events.ts`, `site.ts`, `revalidate: 3600`) dibasikan dengan semantik stale-while-revalidate; editor yang membuka situs langsung setelah menyimpan bisa masih melihat versi lama untuk satu request. Tag sudah konsisten (events, event_categories, site_stats, hero_slides, partners, activities, community_groups, team_members, faqs, site_settings). Tidak ada aksi tulis tanpa revalidasi yang ditemukan.
- Saran: pertimbangkan `updateTag` (read-your-own-writes) untuk aksi CMS; konfirmasi perilaku di build lokal dan dokumentasikan keputusan di ARCHITECTURE §9.

### F-11 Tes DB tidak mencakup RLS role staff/admin/editor
- Modul: Database / RLS
- Lokasi: `supabase/tests/database/` (hanya `01_schema_constraints.test.sql`, `02_rls_anon.test.sql`); kebijakan di `supabase/migrations/20261124000900_cms_write_policies.sql`, `20261124001000_storage_media_write.sql`, `20261124000800_auth_roles_profiles.sql`
- Severity: medium
- Bukti: matriks izin (§9.3) hanya diuji di UI dan kode; tidak ada tes bahwa editor ditolak menulis `event_categories`/`site_settings`/`profiles`/`audit_logs`, bahwa `guard_last_admin` bekerja, atau bahwa storage `media` menolak folder di luar `hero|events|groups|team`. `db:test` juga tidak bisa dijalankan di lingkungan ini (F-13).
- Saran: tambah `03_rls_staff.test.sql` (pgTAP) yang menyetel `request.jwt.claims` untuk admin, editor, anon; jalankan di CI dengan Docker.

### F-12 Seed pengguna dev lokal tidak ada
- Modul: Database seed / DX
- Lokasi: `supabase/seeds/` (tidak ada `90_local_dev_users.sql`); `supabase/config.toml` (periksa daftar seed)
- Severity: medium
- Bukti: brief Task 0 dan alur dev mengasumsikan seed `90_local_dev_users.sql` untuk akun admin/editor lokal; file tidak ada, jadi tidak ada cara login lokal tanpa membuat user manual lewat Studio. Bertentangan dengan AGENTS.md ("pengurus tidak memakai Supabase Studio") untuk proses dev.
- Saran: buat seed berisi `auth.users` + `auth.identities` + `profiles` untuk satu admin dan satu editor (password uji hanya di file seed, bukan di chat), dan daftarkan di `config.toml` `[db.seed]`.

### F-13 `db:*` tidak bisa jalan di lingkungan ini dan tidak ada CI untuk DB
- Modul: Tooling
- Lokasi: `project/package.json` scripts `db:start`, `db:reset`, `db:test`
- Severity: low
- Bukti: lihat Baseline (Docker/Podman tidak terpasang). Tidak ada alternatif tanpa Docker dan verifikasi migrasi baru Task berikutnya tidak bisa dijalankan lokal.
- Saran: pasang Docker Desktop atau Podman sebelum Task yang menyentuh `supabase/migrations/`; atau jalankan `db:test` di CI.

### F-14 Pengaman ringan pada flow admin yang bisa diperkuat
- Modul: Auth, Statistik hero, Pengaturan
- Lokasi: `project/src/app/(admin)/admin/auth/confirm/route.ts:8` (cast `type as EmailOtpType` tanpa validasi), `media/actions.ts:20-52` (batas 4 statistik hanya di aplikasi), `settings/actions.ts:13-34` (field `instagram_url` hanya diperiksa `https://`, bukan host Instagram)
- Severity: low
- Bukti: parameter `type` dari query diteruskan ke `verifyOtp` tanpa whitelist; batas 4 statistik tidak ditegakkan di DB (balapan dua editor bisa melewati 4); URL Instagram/LinkedIn/WhatsApp tidak divalidasi host.
- Saran: whitelist `type` (`recovery|invite|email|magiclink`); constraint/trigger DB untuk maks 4; validasi host (`instagram.com`, `linkedin.com`, `wa.me|chat.whatsapp.com`).

### F-15 Dashboard mengabaikan error query
- Modul: Dashboard
- Lokasi: `project/src/lib/queries/admin/dashboard.ts:9-28`
- Severity: low
- Bukti: `Promise.all` dengan lima query; hasil hanya memakai `.data ?? []`, `error` diabaikan, sehingga kegagalan RLS/jaringan tampil sebagai angka 0 tanpa tanda kesalahan.
- Saran: periksa `error` tiap hasil dan lempar (ditangkap `error.tsx`) atau tampilkan state "gagal memuat".

### F-16 Empty state pencarian webinar menyesatkan
- Modul: Webinar
- Lokasi: `project/src/features/admin/events/events-manager.tsx:104-108`
- Severity: low
- Bukti: bila filter/pencarian tidak ada hasil, tampil "Belum ada webinar / Tambahkan webinar baru ..." padahal data ada. Tidak ada tombol reset filter.
- Saran: bedakan "belum ada data" vs "tidak ada hasil untuk filter ini" + tombol "Reset filter".

## Yang sudah diperiksa dan tidak ditemukan masalah
- Semua Server Action di `content`, `events`, `faqs`, `media`, `settings`, `users`, `account` memanggil `requireStaff()` atau `requireAdmin()` di baris pertama; modul admin-only (kategori, pengaturan, pengguna, log) memakai `requireAdmin()` di aksi dan halaman. Halaman `(cms)/layout.tsx` memanggil `requireStaff()`.
- Izin `permissions.ts` konsisten dengan matriks §9.3 dan dengan kebijakan RLS `20261124000900`; kategori admin-only tertulis di RLS (`event_categories_write_admin`), `profiles` lewat trigger `guard_last_admin`.
- Semua tabel konten yang ditulis CMS memanggil `revalidateTag` untuk tag yang dibaca halaman publik.
- Upload gambar: validasi ukuran 2 MB dan magic bytes (`storage.ts`), path acak, pembersihan objek baru saat insert/update DB gagal.
- `next` pada login/callback/confirm dibatasi prefiks `/admin`.
