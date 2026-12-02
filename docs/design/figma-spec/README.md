# figma-spec — Spesifikasi Desain dari Figma (hasil ekstraksi)

Spesifikasi per section dan per halaman yang diekstrak dari Figma **PCI Copy** supaya bisa dieksekusi
agen AI lain tanpa membuka Figma. Isinya **hanya fakta dari Figma** (posisi, ukuran, font, warna, copy).
Dokumen ini **tidak** mengubah `design-web.md`.

> **Keputusan aktif:** Implementasi situs mengikuti page ***Web Ready To dev*** (`2841:442`, tema gelap + mint / token v0.4). Arah "Playful Canvas" ([design-web.md](../design-web.md) v0.5 DRAFT) **ditunda**.
>
> **Catatan Figma MCP:** Saat implementasi [plan 2026-12-01-figma-pages-database-cms.md](../../plan/2026-12-01-figma-pages-database-cms.md), Figma MCP tidak tersedia sehingga verifikasi diff langsung antara page *Cover* (`4301:*`) dan *Web Ready To dev* (`2841:*`/`2851:*`/`2852:*`) serta ekstraksi detail node halaman 2–6 masih menunggu ketersediaan Figma MCP.

| Atribut | Nilai |
|---|---|
| Figma file | `bJ868M567aVbqftHEQFMyB` — "Product Community Indonesia (Copy)" |
| Page utama | ***Web Ready To dev*** (`2841:442`) — 6 section halaman (salinan di page `Cover` `2804:3644`, node `4301:*`) |
| Font | DM Sans (400/500/600/700, `opsz 14`), DM Mono (400/500) |
| Token Figma | **Tidak ada** (variabel & style kosong; semua nilai hardcode). Petakan ke token repo saat implementasi |
| Breakpoint | Desktop 1440 · Tablet 768 · Mobile 390 (+ "Mobile 390 · Menu Open") |

## Token yang terlihat (dipakai lintas section)

| Peran | Nilai |
|---|---|
| Latar gelap | `#1a1a19` (r.102/.102/.098) |
| Latar terang | `#ffffff`, `#f4f4f1` |
| Aksen mint | `#02d6a6` |
| Teks aksen di terang | `#017057` |
| Teks sekunder terang / gelap | `#6b6b66` / `#b3b3ae` |
| Border terang | `#e2e2dd`, `#e7e7e3` |
| Border/teks gelap (alpha putih) | .10 · .12 · .15 · .22 · .35 · .55 · .8 · .9 |
| Radius | 4 · 8 · 10 · 20 · 24 · 100 (pill) |
| Container | 1200 di x=120 (desktop 1440) |
| Padding section | 120 atas, kira-kira 120 bawah |
| Tombol | padding 28/16, radius 100, DM Sans Bold 18px |
| Eyebrow | DM Sans Bold 16px, tracking 2.24px, UPPERCASE |
| H2 | DM Sans Bold 44px, lh 1.12, tracking -0.88px |

## Cakupan & status

### Halaman 1 — PCI Website · MVP Komunitas (`4301:63`)

Frame: Desktop `4301:64`, Tablet `4301:503`, Mobile `4301:911`, Menu Open `4301:1285`.

| # | Section | Desktop | Tablet | Mobile | File |
|---|---|---|---|---|---|
| 1 | Hero | ✅ `4301:65` | ⬜ `4301:504` | ⬜ `4301:912` | [01-hero](01-mvp-komunitas/01-hero.md) |
| 2 | Kolaborasi | ✅ `4301:108` | ⬜ `4301:544` | ⬜ `4301:948` | [02-kolaborasi](01-mvp-komunitas/02-kolaborasi.md) |
| 3 | Tentang | ✅ `4301:123` | ⬜ `4301:559` | ⬜ `4301:963` | [03-tentang](01-mvp-komunitas/03-tentang.md) |
| 4 | Kegiatan | ✅ `4301:146` | ⬜ `4301:582` | ⬜ `4301:986` | [04-kegiatan](01-mvp-komunitas/04-kegiatan.md) |
| 5 | Webinar | ⬜ `4301:192` | ⬜ `4301:628` | ⬜ `4301:1032` | — |
| 6 | Template | ✅ `4301:277` (mockup Sheet belum) | ⬜ `4301:713` | ⬜ `4301:1087` | [05-template](01-mvp-komunitas/05-template.md) |
| 7 | Pengurus | ⬜ `4301:376` | ⬜ `4301:784` | ⬜ `4301:1158` | — |
| 8 | Yang Kamu Dapet | ⬜ `4301:405` | ⬜ `4301:813` | ⬜ `4301:1187` | — |
| 9 | CTA Gabung | ⬜ `4301:454` | ⬜ `4301:862` | ⬜ `4301:1236` | — |
| 10 | FAQ | ⬜ `4301:464` | ⬜ `4301:872` | ⬜ `4301:1246` | — |
| 11 | Footer | ⬜ `4301:488` | ⬜ `4301:896` | ⬜ `4301:1270` | — |
| – | Mobile menu open | – | – | ⬜ `4301:1285` | — |

### Halaman 1–6 — Indeks *Web Ready To dev* (`2841:442`)

| # | Direktori | Section Figma (*Web Ready To dev*) | Node (*Web Ready To dev*) | Node (*Cover*) | Route | Status ekstraksi |
|---|---|---|---|---|---|---|
| 1 | [01-mvp-komunitas](01-mvp-komunitas/01-hero.md) | PCI Website · MVP Komunitas | `2841:443` | `4301:63` | `/` | Parsial (Hero, Kolaborasi, Tentang, Kegiatan, Template) |
| 2 | [02-semua-webinar](02-semua-webinar/README.md) | PCI Website · Semua Webinar & Class | `2851:4052` | `4301:1926` | `/webinar` | Ringkasan node & komponen (dump Figma MCP pending) |
| 3 | [03-detail-event](03-detail-event/README.md) | PCI Website · Detail Event (Webinar / Workshop / Collaboration) | `2851:3277` | `4301:1311` | `/webinar/[slug]` (`single`) | Ringkasan node & komponen (dump Figma MCP pending) |
| 4 | [04-detail-class](04-detail-class/README.md) | PCI Website · Detail Class (template) | `2851:4553` | `4301:2308` | `/webinar/[slug]` (`multi_session`) | Ringkasan node & komponen (dump Figma MCP pending) |
| 5 | [05-template-listing](05-template-listing/README.md) | PCI Website · Template (listing) | `2852:5487` | `4301:3001` | `/template` | Ringkasan node & komponen (dump Figma MCP pending) |
| 6 | [06-template-detail](06-template-detail/README.md) | PCI Website · Template (detail) | `2852:7147` | `4301:4077` | `/template/[slug]` | Ringkasan node & komponen (dump Figma MCP pending) |

## Cara melanjutkan ekstraksi

Urutan alat (dari paling akurat):
1. **Figma MCP resmi** — `get_design_context` per frame section (kode React+Tailwind lengkap + screenshot).
   Kuota paket Starter **habis** saat ekstraksi pertama; tunggu reset atau upgrade.
2. **Figma console Cloud** — `figma_get_file_data` dengan `verbosity: "full"` dan `depth: 3` per node section.
   Memberi `style` tipografi (fontSize, lineHeight, letterSpacing), fills, strokes (+opacity), radius,
   padding, `itemSpacing`, `characterStyleOverrides`. Sangat boros token (~25 rb per section desktop);
   jalankan per section, bukan per halaman. Efek (shadow) perlu dicek terpisah.
3. **Figma console Local** — butuh Desktop Bridge terhubung (sesi baru) untuk variabel.

Format tiap file section: Atribut (node, ukuran, y offset, latar) → tabel elemen dengan
`(x, y, w × h)` relatif frame + tipografi + warna → copy final → aset → catatan/temuan.
Tablet & mobile: tulis sebagai **delta** terhadap desktop (urutan elemen, ukuran, kolom → tumpuk),
bukan menyalin ulang.
