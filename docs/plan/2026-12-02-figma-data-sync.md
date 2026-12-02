# Sinkronisasi data & copy dengan Figma — 2026-12-02

## Tujuan
Isi section yang kosong dan samakan copy dengan Figma *Web Ready To dev* (F-01 – F-08, F-21, F-22), serta lengkapi skema cloud agar CMS bisa menulis semua tabel.

## Lingkup
- Termasuk: migrasi `20261201000500` & `…0600` ke cloud, data awal dari Figma, tanggal 6 webinar ikut Figma, foto kegiatan & pengurus ke-5, copy "Yang Kamu Dapet", selisih copy lain.
- Tidak termasuk: data contoh Figma (`91_sample_paid_class.sql`), perubahan skema baru.

## Referensi
- PRD: F-05, F-08, F-22 · design-web: C-65 · ARCHITECTURE: T-01 – T-25 · Figma: `2841:443`, `2851:*`, `2852:*`

## Fase & checklist
- [x] Ekspor foto kegiatan & pengurus dari Figma ke `project/public/images/`
- [x] Seed: 3 template tersisa, path foto
- [x] Copy "Yang Kamu Dapet" persis Figma `2851:3071`
- [x] Terapkan 2 migrasi + data ke cloud (disetujui user 2026-12-02)

- [x] Selaraskan copy & layout `/webinar`, detail event/class, `/template`, detail template

## Perubahan dokumen
- [ ] database.md / design-web bila ada selisih

## Verifikasi
- [x] pnpm lint && pnpm typecheck && pnpm test (db:test tidak bisa: tanpa Docker)
- [ ] Halaman vs frame Figma di browser

## Risiko & pertanyaan terbuka
- Cloud adalah satu-satunya database. Hanya insert dan isi kolom kosong, kecuali tanggal event (disetujui).
- e2e: 12 lulus, 1 gagal (`site.spec.ts` ukuran font tombol hero; hero tidak disentuh plan ini).
- Belum diuji: CMS lewat browser (butuh login), `db:test` (tanpa Docker), tampilan class (datanya hanya contoh).
