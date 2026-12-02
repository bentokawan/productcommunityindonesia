# 05 · Template — Desktop 1440

| Atribut | Nilai |
|---|---|
| Node | `4301:277` "Template" |
| Ukuran | 1440 × 1006 · y offset halaman: 5162 |
| Latar | `#ffffff` |
| Anchor | `#template` |
| Sumber data | Figma console REST (`verbosity: full`), bukan Figma MCP (kuota habis). Nilai tipografi dari properti `style` langsung |

## Header (rata tengah, kolom lebar 820 di x=310 → pusat x=720)

| Elemen | Node | y | Spesifikasi |
|---|---|---|---|
| Eyebrow | `4301:278` | 120 | DM Sans Bold 16px, tracking 2.24px, `#017057`: "TEMPLATE" |
| Judul | `4301:279` | 155 (h 49) | DM Sans Bold 44px, lh 112%, tracking -0.88px, `#1a1a19`. "Kerja lebih rapi pakai " + **`#017057` "template PCI."** |
| Sub | `4301:280` | 220 (h 60) | DM Sans Regular 20px, lh 150% (30px), `#6b6b66`, 2 baris: "PRD, roadmap, sampai retro, disusun dari cara kerja praktisi dan dibagi per tahap sesuai logo PCI. Ada yang gratis, ada yang berbayar." |

## Grid 3 kartu — y=328

Kartu 384 × 460 di x = 120, 528, 936 (gap 24; 3×384 + 2×24 = 1200).
Spesifikasi kartu: fill `#ffffff` · border 1px `#e2e2dd` (inside) · radius 20 · `overflow: clip`.

| Bagian | Posisi (rel. kartu) | Spesifikasi |
|---|---|---|
| Preview | 0,0 · 384 × 253 | Fill `#f4f4f1`, `overflow: clip` |
| · Sheet | 42.24, 30.36 · 299.52 × 253 | Fill putih, border 1px `#e2e2dd`, radius 8, clip. Isi (mockup dokumen) **belum diekstrak** (anak di kedalaman > 3) |
| Label tahap | 24, 275 | DM Mono Medium 11px, tracking .66px, `#017057`, UPPERCASE |
| Nama | 24, 299 · w 336 | DM Sans Bold 20px, lh 125% (25px), `#1a1a19` |
| Deskripsi | 24, 330 · w 336 (h 46) | DM Sans Regular 15px, lh 150% (22.5px), `#6b6b66` |
| Divider | 24, 394 · 336 × 1 | `#e2e2dd` |
| Chip (tool) | y=410 · tinggi 26 | Border 1px `rgba(26,26,25,.15)`, radius 100, padding 10/4, horizontal; teks DM Sans Medium 12px (lh 15.6) `#6b6b66`. Gap antar chip 6px, chip pertama x=24 |
| Badge "GRATIS" | rata kanan, kanan = 360 (24 dari tepi), y≈414 · 51 × 17 | DM Mono Medium 13px, tracking .78px, `#017057` |

| # | Node | Label tahap | Nama | Deskripsi | Chip | Badge | Preview |
|---|---|---|---|---|---|---|---|
| 1 | `4301:281` (x=120) | TAHAP 02 · RUMUSKAN | PRD Template | Struktur PRD yang ringkas dan gampang dibaca engineer. | Notion (60w), Google Docs (94w) | GRATIS | `Preview · doc` |
| 2 | `4301:308` (x=528) | TAHAP 03 · RANCANG | Roadmap Now / Next / Later | Roadmap yang fokus ke masalah, bukan daftar fitur. | Notion, Figma (56w) | GRATIS | `Preview · board` |
| 3 | `4301:346` (x=936) | TAHAP 01 · KENALI MASALAH | Problem Statement Canvas | Petain masalah, siapa yang kena, dan buktinya dalam satu halaman. | FigJam (63w) | GRATIS | `Preview · canvas` |

## Tombol bawah

`Button · Lihat semua template` `4301:374` — x=594, y=828 · 252 × 58 (pusat x=720). Transparan, border 1.5px `rgba(26,26,25,.2)`, radius 100, padding 28/16, gap 10. Teks DM Sans Bold 18px `#1a1a19`: "Lihat semua template".

## Temuan yang perlu dikonfirmasi ke desainer / pemilik konten

1. **Typo di copy:** "Petain masalah…" (kemungkinan "Petakan masalah…"). Jangan diperbaiki diam-diam — copy harus persis Figma (aturan repo); tanyakan dulu.
2. **Urutan kartu vs nomor tahap:** kartu berurutan TAHAP 02, 03, 01. Apakah sengaja, atau seharusnya diurutkan 01–03?
3. **Sub vs badge:** sub berkata "Ada yang gratis, ada yang berbayar", tetapi ketiga kartu berbadge GRATIS.
4. **Isi mockup `Sheet`** di tiap preview belum terbaca. Ekstrak ulang `4301:283`, `4301:310`, `4301:348` (kedalaman 4+) bila ingin 1:1.
5. Tidak ada tujuan link kartu/tombol di Figma (halaman `/template`?).
