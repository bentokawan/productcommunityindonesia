# 01 · Hero — Desktop 1440

| Atribut | Nilai |
|---|---|
| Figma file | `bJ868M567aVbqftHEQFMyB` (PCI Copy) · page "Cover" · section `4301:63` |
| Node | `4301:65` "Hero" (di dalam `4301:64` "PCI · Desktop 1440") |
| Ukuran | 1440 × 839 · y offset di halaman: 0 |
| Latar | `#1a1a19` |
| Layout | Semua anak `absolute` dalam kanvas 1440 (konten ber-container 1200, `left: 120`). Terjemahkan ke flex/grid saat implementasi, jangan salin posisi absolut. |
| Overflow | Elemen dekoratif (Circle, ornament) keluar dari frame → section `overflow: hidden` |

Koordinat `(x, y, w × h)` relatif ke frame Hero. Warna alpha ditulis `rgba`.

## Dekorasi (aria-hidden)

| Layer | Node | x, y | Ukuran | Isi |
|---|---|---|---|---|
| Circle | `4301:66` | 648, -360 | 1296 × 1296 | Elips solid `#232322` (r .137/.137/.133), aset SVG `Circle` |
| ornament-top | `4301:67` | -50, 420 | 100 × 100 | Elips gradient linear mint (setengah keluar kiri) |
| ornament-mid | `4301:68` | 1390, 260 | 100 × 100 | Elips gradient angular abu→putih (setengah keluar kanan) |

## Navbar `4301:69` — 120, 24 · 1200 × 72

| Elemen | Node | x, y (rel. navbar) | Spesifikasi |
|---|---|---|---|
| Logo PCI | `4301:70` | 0, 16 · 281 × 40 | Instance komponen `4301:22`. Ikon baterai+bohlam (100×28) + wordmark 2 baris "Product Community / Indonesia." DM Sans Bold 17.069px, lh 1.18, tracking -0.0853px, putih, x=112.58 |
| Link Tentang | `4301:76` | 443, 24.5 | DM Sans Medium 18px, `rgba(255,255,255,.8)` |
| Link Kegiatan | `4301:75` | 551, 24.5 | idem |
| Link Webinar | `4301:74` | 664, 24.5 | idem |
| Link Template | `4301:77` | 775, 24.5 | idem |
| Link FAQ | `4301:73` | 894, 24.5 | idem |
| CTA "Gabung Komunitas" | `4301:71` | 976, 8.5 · 224 × 55 | Fill `#02d6a6`, radius 100, padding 28/16, teks DM Sans Bold 18px `#1a1a19` |

Jarak antar link nav (kiri→kiri): 108, 113, 111, 119. Lebar teks: Tentang 68, Kegiatan 73, Webinar 71, Template 79, FAQ 34 → gap ≈ 40px antar link.

## Kolom kiri

| Elemen | Node | x, y | Ukuran | Spesifikasi |
|---|---|---|---|---|
| Tagline pill | `4301:78` | 120, 190 | hug 338 × 41 | Border 1.5px `rgba(255,255,255,.22)`, radius 100, padding 16/8, gap 8. Teks `💡  Step by step, sampai idenya nyala` (2 spasi setelah emoji) DM Sans SemiBold 17px `rgba(255,255,255,.9)` |
| H1 | `4301:80` | 120, 255 | w 600 (h 207) | DM Sans Bold 64px, lh 1.08, tracking -1.6px. "Belajar & Bertumbuh Bersama " putih + **"Komunitas Product Indonesia"** `#02d6a6` (3 baris) |
| Sub | `4301:81` | 120, 482 | w 540 (h 90) | DM Sans Regular 20px, lh 1.5, `#b3b3ae`. "Dari diskusi hingga kolaborasi nyata, kami hadir untuk mendukung perjalananmu menjadi praktisi produk yang adaptif dan relevan di industri digital." |
| Tombol primary | `4301:82` | 120, 608 | hug 288 × 55 | Fill `#02d6a6`, radius 100, padding 28/16, DM Sans Bold 18px `#1a1a19`: "Gabung Grup WhatsApp ↗" |
| Tombol outline | `4301:84` | 422, 608 | hug 182 × 58 | Border 1.5px `rgba(255,255,255,.35)`, radius 100, padding 28/16, teks putih Bold 18px: "Lihat Webinar". Gap antar tombol 14px |
| Stats | `4301:86` | 120, 707 | 600 × 70 | Lihat tabel di bawah |

Catatan: tinggi tombol primary 55 vs outline 58 (outline menambah 1.5px border × 2). Saat implementasi samakan tinggi (pakai `box-sizing` + border transparan di primary) atau pertahankan selisih 3px bila ingin 1:1.

### Stats (rel. container Stats)

| Elemen | Node | x, y | Spesifikasi |
|---|---|---|---|
| "8+" | `4301:87` | 0, 0 · 43 × 47 | DM Sans Bold 36px putih |
| Label | `4301:88` | 55, 4 · 97 × 38 | DM Sans Medium 15px lh 1.3 `#b3b3ae`, 2 baris: "webinar sejak" / "Mei 2025" |
| Divider | `4301:89` | 193, 4 · 1.5 × 44 | `rgba(255,255,255,.15)` |
| "1000+" | `4301:90` | 219, 0 · 108 × 47 | idem "8+" |
| Label | `4301:91` | 339, 4 · 114 × 38 | 2 baris: "member di grup" / "komunitas" |

## Kolom kanan — Hero slider `4301:92`

| Properti | Nilai |
|---|---|
| Posisi | 780, 170 · 540 × 600 |
| Fill / border | `#1a1a19` · 1.5px `rgba(255,255,255,.12)` |
| Radius | 24 · `overflow: clip` |
| Shadow | `0 24px 50px rgba(0,0,0,.45)` |
| Slide aktif `4301:93` | 540 × 600, gambar `object-cover`. Crop pada Figma: tinggi 142.86%, lebar 119.05%, left -9.52%, top -38.57% (foto IPC 2026) |
| Caption `4301:94` | 16.5, 550.5 · 119 × 30 · fill putih, radius 8 · teks DM Mono Regular 11px tracking .44px `#1a1a19` "PCI × IPC 2026" (padding kiri 10, atas 8) |
| Controls `4301:96` | 346.5, 540.5 · 174 × 40 |
| · Counter `4301:97` | 0,0 · 78 × 40 · fill `#1a1a19` radius 10 · "01 / 04" DM Mono 12px tracking .48px putih (left 12, top 12) |
| · Prev `4301:99` | 86,0 · 40 × 40 · fill `#1a1a19` radius 10 · "←" DM Sans Bold 17px putih |
| · Next `4301:101` | 134,0 · 40 × 40 · fill `#02d6a6` radius 10 · "→" Bold 17px `#1a1a19` |

### Slider progress `4301:103` — 780, 786 · 540 × 3

4 batang 129 × 3, radius 2, gap 8 (x = 0, 137, 274, 411). Aktif (Bar 1) `#02d6a6`; sisanya `rgba(255,255,255,.18)`.

## Aset

| Aset | Keterangan |
|---|---|
| `Circle` SVG, `ornament-top` SVG, `ornament-mid` PNG, `bulb` SVG | Unduh via `get_design_context` (URL kedaluwarsa 7 hari) ke `project/public/` |
| Slide 01 · IPC 2026 | Foto PNG. Slide 02–04 belum ada di Figma (counter "01 / 04") |
| Logo PCI | Disarankan diekspor sebagai satu SVG (ikon + wordmark) |

## Interaksi (tidak ada di Figma, asumsi)

- Slider: Prev/Next mengganti slide, counter & progress ikut berubah. Slide 2–4 belum tersedia.
- Nav link menggulir ke anchor `#tentang`, `#kegiatan`, `#webinar`, `#template`, `#faq` (cek konsistensi dengan PRD).
