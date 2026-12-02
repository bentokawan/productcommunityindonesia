# Restrukturisasi Homepage (Community-first) — 2026-12-01

> [!WARNING]
> **Ditunda** — digantikan oleh implementasi Figma *Web Ready To dev* (lihat [2026-12-01-figma-pages-database-cms.md](2026-12-01-figma-pages-database-cms.md)).

> **Status: DRAFT rev 2 (ditunda).** Rencana ini menyimpang dari Figma `1:23`
> (urutan section, section baru, copy baru, **gaya visual baru**), jadi butuh izin eksplisit sesuai
> [AGENTS §7.1](../AGENTS.md#71-perlu-izin-eksplisit-user). Belum ada kode yang diubah.
>
> **Revisi 2026-12-01 (rev 2):**
> - **Testimoni ditunda (on hold)** — section, tabel `testimonials`, dan komponen tidak dibangun di rencana ini.
> - **Redesign visual "Playful Canvas"** berdasarkan moodboard referensi user: kanvas abu terang + frame
>   membulat, headline light/bold, blok warna mint/sun/coral berisi foto nyata, widget mengambang,
>   tombol hitam pill. Spesifikasi lengkap di [design-web v0.5](../design/design-web.md) (§0 arah desain,
>   §2 token, §3 komponen C-41 – C-50, §4 urutan section).

## Tujuan

Merombak landing page (`/`) agar mengikuti alur psikologis pengunjung website komunitas di
[docs/brief-gpt.md](../brief-gpt.md): **Kenali → Cocok → Percaya → Bergabung**, dan memakai
data nyata yang dimiliki PCI (konten seed saat ini + Instagram `@productcommunityid` + post
cerita founder `instagram.com/p/Df4QfU4ks5T`). Menyentuh F-02 – F-11 dan G-1/G-2.

Masalah utama struktur sekarang (menurut brief):
- **Tentang** berupa Visi + 5 Misi = pola "brosur organisasi" yang disebut brief sebagai kesalahan utama.
- Belum ada jawaban eksplisit untuk **"Apakah ini untuk saya?"** (prioritas #2 brief).
- Bukti "komunitas hidup" (foto kegiatan, cerita, testimoni) tipis; satu-satunya bukti adalah stats + slider.
- Belum ada **aturan/suasana komunitas** (trust & psychological safety) dan **cara gabung** langkah-demi-langkah.
- Anggota lama dan calon anggota memakai jalur yang sama; info "webinar berikutnya" baru muncul di section ke-5.

## Lingkup

- **Termasuk:** urutan & isi section landing, copy baru berbasis data nyata, section baru
  (Untuk Siapa, Cerita, Momen, Testimoni, Aturan Main, Cara Gabung), penyesuaian navbar.
- **Tidak termasuk:** `/webinar` (F-07), Phase 2 (F-13/F-14), login member, forum, feed
  Instagram otomatis (butuh API/token — lihat Risiko).

## Inventaris data yang dimiliki

| Sumber | Data | Dipakai di |
|---|---|---|
| Seed/PRD | Tagline, headline, sub hero, stats `8+ webinar sejak Mei 2025`, `1000+ member` | Hero |
| Seed/PRD | 5 partner (Riung Connect, IPC, Bisain., Coptera, rubythalib.ai) | Strip kolaborasi |
| Seed/PRD | Visi, 5 Misi | Tentang (diringkas) |
| Seed/PRD | 4 kegiatan, 4 grup (Job Akses, Akses Belajar, Bagi-Bagi Project, Forum Jual Beli) | Manfaat |
| Seed/PRD | 6 webinar (Riung Class #1, #SharingSession7–5, #SharingPM4–3), 2 kategori | Aktivitas |
| Seed/PRD | 4 pengurus | Pengurus |
| Seed/PRD | 4 FAQ | FAQ |
| IG profil | Bio "A product community built in Indonesia. Open to collaboration.", "PCI is not affiliated with any other community.", linktree `linktr.ee/productcommunityindonesia` | Footer/trust |
| IG post founder (slide 1–5) | Cerita: berawal dari grup WA → senior & lead ikut berbagi → 3 senior jadi admin | Cerita Komunitas |
| IG post founder (slide 6) | "Dari satu grup WA, sekarang jadi:" 1000+ member (mahasiswa, fresh grad, sampai PM) · 8 webinar sejak Mei 2025 · 4 grup komunitas · Community Partner IPC 2026 | Hero stats, Untuk Siapa |
| IG post founder (slide 7) | Foto bersama di Indonesia Product Conference 2026 | Hero slider / Momen |
| IG post founder (slide 4, 2, 1) | Screenshot sesi online (Zoom), foto ngumpul offline | Momen |
| IG post founder (slide 8) | "Mulai dari keresahan sendiri · Gak harus nunggu jago · Kasih ruang buat orang lain · Konsisten, pelan-pelan" | Nilai komunitas |

## Struktur baru yang diusulkan

Kolom "Tone" di bawah masih memakai istilah v0.4. Pemetaan v0.5 (dipakai saat implementasi):
Hero = frame canvas + blok mint & coral · Next event = widget di dalam hero (bukan strip terpisah;
strip hanya di mobile) · Cerita = blok sun · Kegiatan = panel ink · Cara Gabung = blok mint ·
section lain = canvas · Footer = ink. Lihat [design-web §4](../design/design-web.md#4-urutan-section-landing-v05).

| # | Section (`id`) | Pertanyaan brief | Tone | Isi | Sumber data | Status |
|---|---|---|---|---|---|---|
| 1 | **Hero** | Komunitas ini tentang apa? | dark | Tagline, H1, sub (tetap). CTA "Gabung Grup WhatsApp ↗" + "Lihat Kegiatan". Stats jadi **4**: 1000+ member · 8+ webinar · 4 grup · Community Partner IPC 2026. Slider foto kegiatan nyata. | Seed + IG slide 6–7 | Ubah (F-02) |
| 2 | **Next event bar** *(jalur anggota lama)* | Ada acara apa? | dark | Strip tipis di bawah hero: "Webinar berikutnya: <judul> · <tanggal> · Lihat di IG ↗" — atau disembunyikan bila tidak ada. | `events` (sudah ada) | Pindah dari F-06 |
| 3 | Kolaborasi | Kredibel? | dark | Tetap. | `partners` | Tetap (F-03) |
| 4 | **Untuk Siapa** `#tentang` | Apakah ini untuk saya? | light | H2 "Dari product people, untuk product people." + chip persona: Mahasiswa · Fresh grad · Career switcher · PM/PO · Product analyst · Designer · Engineer. Kalimat "Masih belajar atau udah praktisi, semuanya welcome." | FAQ #2 + IG slide 6 | **Baru** (ganti isi F-04) |
| 5 | **Cerita Komunitas** | Siapa mereka / kenapa ada? | muted | Timeline 4 langkah: Berawal dari grup WA → Senior & lead ikut berbagi → 3 senior jadi admin → 1000+ member & IPC 2026. Kutipan founder "Gue gak bikin komunitas karena udah jago…". Visi & Misi dipindah ke accordion/teks kecil "Visi & misi kami". | IG slide 1–9 + Visi/Misi | **Baru** (F-04 diringkas) |
| 6 | **Kegiatan** `#kegiatan` | Apa yang dilakukan anggota? / masih hidup? | dark | Tabs + grid webinar (C-19/C-21) + **galeri Momen** (3–6 foto: IPC 2026, sesi online, ngumpul offline). "Lihat semua webinar". | `events` + foto IG | Gabung F-05 (4 kartu kegiatan) + F-06 |
| 7 | **Yang Kamu Dapat** | Apa yang akan saya dapatkan? | light | 4 grup komunitas sebagai benefit konkret (Job Akses, Akses Belajar, Bagi-Bagi Project, Forum Jual Beli) + baris "Semua gratis". | `community_groups` + FAQ #1 | Ubah (sisa F-05) |
| 8 | ~~Testimoni~~ | Orang seperti saya merasa terbantu? | — | — | — | **ON HOLD** (keputusan user 2026-12-01) |
| 9 | Pengurus `#pengurus` | Siapa yang menjaga? | light | Tetap; sub disambung ke cerita "3 senior yang turun tangan". | `team_members` | Tetap (F-08) |
| 10 | **Aturan Main** | Aman & nyaman? | light | 4 nilai dari IG slide 8 + aturan dasar grup (mis. no spam/promo tanpa izin, saling menghargai, jual-beli hanya di Forum Jual Beli) + "dimoderasi oleh pengurus". | Nilai: IG. Aturan: **BELUM ADA** | **Baru** |
| 11 | **Cara Gabung** (CTA) | Bagaimana saya bisa ikut? | brand | 3 langkah: 1) Klik Gabung Grup WhatsApp 2) Kenalan singkat di grup 3) Masuk ke grup sesuai kebutuhan. Tombol WA + IG (tetap). | Langkah: **perlu konfirmasi** | Ubah (F-09) |
| 12 | FAQ `#faq` | Sisa keraguan | light | Tetap + tambah "Apakah PCI berafiliasi dengan komunitas lain?" (dari bio IG). | `faqs` | Tetap (F-10) |
| 13 | Footer | — | dark | Tetap + link Linktree (opsional). | `site_settings` | Tetap (F-11) |

Navbar: **Tentang · Kegiatan · Webinar · FAQ** → **Tentang · Kegiatan · Aturan · FAQ** + "Gabung
Komunitas". Anchor `#webinar` tetap ada (di dalam section Kegiatan) agar link lama tidak rusak.

### Alur psikologis

```
Kenali  → 1 Hero, 3 Kolaborasi
Cocok   → 4 Untuk Siapa, 5 Cerita
Percaya → 6 Kegiatan+Momen, 7 Manfaat, 9 Pengurus, 10 Aturan Main   (8 Testimoni: on hold)
Gabung  → 11 Cara Gabung, 12 FAQ
Anggota lama → 2 Next event bar + navbar "Kegiatan"
```

## Yang belum ada / dibutuhkan

### A. Konten (harus disediakan pengurus)
1. ~~**Testimoni anggota**~~ — **on hold**, tidak dikumpulkan dulu.
2. **Aturan komunitas** — daftar aturan resmi grup WA dan siapa/bagaimana moderasinya.
3. **Langkah gabung** — apakah link WA langsung masuk atau perlu approval? Ada template perkenalan? Bagaimana masuk ke 4 sub-grup (link terpisah / diminta ke admin)?
4. **Foto kegiatan resolusi asli** (sudah tercatat Q-2) — minimal: foto IPC 2026, foto ngumpul offline, screenshot sesi online — plus izin dari yang ada di foto.
5. **Daftar lengkap 8 webinar** — seed baru 6; edisi #SharingPM1–2 (atau lainnya) belum ada, plus URL post IG tiap webinar (Q-3).
6. **Webinar/acara berikutnya** — ada jadwal terdekat? (kalau tidak, bar #2 disembunyikan).
7. **Izin pakai cerita founder** (teks & foto dari akun pribadi `@farhanmuhamad22`) di website.
8. **Konfirmasi klaim** "Community Partner IPC 2026" dan siapa "3 senior admin" (apakah sama dengan Co-Founder & Community Partnership di tabel pengurus).
9. URL final WA/IG/LinkedIn (Q-1); apakah Linktree ditampilkan.
10. Logo 4 grup komunitas (Q-2).

### B. Desain
11. **Figma v0.5** untuk seluruh landing (gaya berubah total, bukan hanya section baru): frame hero 3 zona, widget mengambang, blok mint/sun/coral, panel ink Kegiatan, 3 breakpoint. Spesifikasi sumber: [design-web v0.5](../design/design-web.md).
11a. **Aset foto untuk blok**: 1 foto utama hero (landscape, idealnya cut-out PNG transparan agar bisa menembus tepi blok), 1 foto vertikal 9:16 untuk kartu coral, 3 foto momen.
11b. **Logo PCI varian gelap** (untuk navbar di atas kanvas terang) — saat ini hanya ada varian putih.
11c. Keputusan: apakah ingin ilustrasi/maskot seperti referensi? Default rencana ini: **tidak**, pakai foto nyata.

### C. Teknis (setelah A & B disetujui)
12. ~~Tabel `testimonials`~~ — ditunda bersama testimoni.
13. Tabel/konten `moments` (T-16: `image_path`, `alt`, `caption`) **atau** reuse `hero_slides` — keputusan terbuka.
13a. Token & font: tulis ulang `globals.css` sesuai design-web §7 v0.5; tambah DM Sans weight 300 + italic di `layout.tsx` (bukan dependency baru).
13b. Refactor primitif: `Button` (varian `link`, `round`; `outline`/`dark` deprecated), `Badge`, `Card` (tone `block`), `Section` (tone `canvas|ink`), `Tabs`. Semua section lama ikut ter-restyle.
14. Konten statis di kode: `src/content/story.ts`, `src/content/guidelines.ts`, `src/content/join-steps.ts`, `src/content/audience.ts` (copy jarang berubah, mengikuti pola `about.ts`).
15. `site_stats` 2 → 4 baris (cek constraint panjang `label` ≤ 60).
16. FAQ baru (afiliasi) via seed/CMS.
17. Komponen baru C-41 – C-50 (design-web §3): `Dots`, `Frame`, `ThumbRail`, `NextEventWidget`, `AvatarStack`, `AudienceChips`, `StoryTimeline`, `MomentGallery`, `JoinSteps`, `GuidelineList`. Fitur baru: **F-20 Aturan Main**.
18. Analytics F-15: tambah `location` `next_event_bar`, `join_steps`.

## Fase & checklist

### Fase 0 — Keputusan & konten
- [ ] User menyetujui struktur ini (atau revisi)
- [ ] Konten A1–A10 terkumpul / diputuskan dihilangkan
- [ ] Desain B11 dibuat di Figma (atau user mengizinkan menyusun dari komponen design-web lalu review)
**Selesai bila:** tidak ada copy/aset yang perlu dikarang.

### Fase 0.5 — Fondasi visual v0.5
- [ ] User menyetujui arah desain design-web v0.5 (§0) — atau revisi warna/tipografi
- [ ] Figma v0.5 dibuat (atau user mengizinkan kode memimpin lalu Figma menyusul)
- [ ] `globals.css` token v0.5 + font weight 300/italic
- [ ] Refactor primitif (Button, Badge, Card, Section, Tabs) + Frame, Dots
**Selesai bila:** section lama tampil dengan gaya v0.5 tanpa regresi a11y (kontras, fokus).

### Fase 1 — Restruktur tanpa data baru
- [ ] Urutan section baru di `app/(site)/page.tsx`
- [ ] Untuk Siapa, Cerita (timeline + visi/misi ringkas), Next event bar, gabung Kegiatan+Webinar, Manfaat, Cara Gabung, Aturan Main (konten statis)
- [ ] Navbar & footer link update
**Selesai bila:** halaman lengkap kecuali galeri Momen.

### Fase 2 — Data baru
- [ ] Migrasi T-16 `moments` (bila dipilih), seed, pgTAP, webhook revalidasi, modul CMS
- [ ] Galeri Momen (sembunyi bila kosong)
**Selesai bila:** pengurus bisa mengelola momen dari `/admin`.

## Perubahan dokumen
- [ ] PRD §3 (IA/navbar), §4 UF-1, §5 F-02 – F-11 + F baru, §7, §8 (pertanyaan A)
- [x] design-web v0.5 DRAFT: §0 arah desain, §1 prinsip, §2 token, §3 C-41 – C-50, §4 urutan, §7 CSS, §8 lampiran v0.4
- [x] PRD §8: Q-10 (redesign v0.5), Q-11 (testimoni on hold)
- [ ] PRD §5/§7 (F-20, C-41 – C-50) — setelah plan disetujui
- [ ] ARCHITECTURE §4/§5 (T-16 bila dipilih), §7 query
- [ ] AGENTS/docs AGENTS §1 & §2: catat bahwa design-web v0.5 memimpin sampai Figma diperbarui

## Verifikasi
- [ ] `pnpm --dir project lint && pnpm --dir project typecheck && pnpm --dir project test` (+ `db:test` Fase 2)
- [ ] Viewport 390 / 768 / 1440, keyboard-only, axe 0 violation, satu `h1`

## Risiko & pertanyaan terbuka
- Menyimpang dari Figma: perlu keputusan apakah Figma diperbarui dulu atau kode memimpin.
- Halaman jadi lebih panjang (11 section vs 9) — mitigasi: section tanpa data tidak dirender; Kegiatan+Webinar digabung.
- Redesign menyentuh **semua** komponen situs, bukan hanya section baru → Fase 0.5 adalah pekerjaan terbesar.
- Gaya referensi bergantung pada foto berkualitas (cut-out). Tanpa aset bagus, blok warna terasa kosong — mitigasi: foto biasa `object-cover` di dalam blok tetap valid.
- Coral + putih gagal kontras untuk teks kecil — aturan "teks kecil di blok selalu ink" (design-web §6.5).
- Feed Instagram otomatis sengaja tidak diambil: butuh Instagram Graph API + token akun bisnis, rawan rusak; galeri dikurasi manual via CMS lebih stabil.
- Nada copy cerita founder memakai "gue/lo"; situs memakai "kamu" — kutipan langsung tetap "gue" (dalam tanda kutip), narasi situs tetap "kamu".
