# 04 · Kegiatan — Desktop 1440

| Atribut | Nilai |
|---|---|
| Node | `4301:146` "Kegiatan" |
| Ukuran | 1440 × 1058 · y offset halaman: 1960 |
| Latar | `#f4f4f1` |
| Anchor | `#kegiatan` |

## Header (rata tengah, center x=720)

| Elemen | Node | y | Spesifikasi |
|---|---|---|---|
| Eyebrow | `4301:147` | 120 | w 820, Bold 16px tracking 2.24px `#017057`: "KEGIATAN" |
| H2 | `4301:148` | 155 | w 820, Bold 44px lh 1.12 tracking -0.88px `#1a1a19`: "Yang bisa kamu ikutin " + `#017057` "di PCI" |
| Sub | `4301:149` | 220 | w 820, Regular 20px lh 1.5 `#6b6b66`: "Bukan sekadar teori. Semua kegiatan di PCI dirancang buat ngehubungin ilmu dengan praktik di dunia kerja nyata." |

## Grid 4 kartu kegiatan — y=328

Kartu 282 × 330 di x = 120, 426, 732, 1038 (gap 24). Container 1200 = 4×282 + 3×24.

Spesifikasi kartu: fill putih · border 1px `#e2e2dd` · radius 20 · `overflow: clip`.

| Bagian | Spesifikasi |
|---|---|
| Foto | 282 × 190 di (-1, -1) (menutup border), `object-cover` |
| Caption foto | di (11, 155): fill putih, radius 4, padding 8/4, DM Mono Medium 11px tracking .44px `#1a1a19`, UPPERCASE |
| Judul | (23, 211) w 234, DM Sans Bold 22px `#1a1a19` |
| Deskripsi | (23, 248) w 234, DM Sans Regular 16px lh 1.5 `#6b6b66` |

| # | Node | Judul | Deskripsi | Caption foto |
|---|---|---|---|---|
| 1 | `4301:150` | Sharing Session | Webinar rutin bareng praktisi product, terbuka untuk umum. | SHARING SESSION #5 · ZOOM |
| 2 | `4301:156` | Diskusi Grup | Tanya jawab dan ngobrol santai seputar product di grup komunitas. | DISKUSI · ONLINE |
| 3 | `4301:162` | Kolaborasi | Bagi-bagi project dan kerja bareng sesama member lintas perusahaan. | IPC 2025 |
| 4 | `4301:168` | Gathering & Event | Ketemu langsung di event offline dan acara bareng partner komunitas. | IPC 2025 · MAIN STAGE |

Foto: (1) screenshot Zoom grid peserta, (2) foto ponsel menampilkan sesi, (3) foto pembicara di panggung IPC, (4) foto ballroom IPC. Aset `Foto`, `Foto 1–3` PNG.

## Sub-section "Grup di dalam komunitas"

| Elemen | Node | x, y | Spesifikasi |
|---|---|---|---|
| Judul | `4301:174` | 120, 730 | DM Sans Bold 28px, tracking -0.28px, `#1a1a19`: "Grup di dalam komunitas" |
| Sub | `4301:175` | 120, 774 · w 1200 | Regular 18px `#6b6b66`: "Setelah gabung, kamu bisa masuk ke grup-grup ini sesuai kebutuhan." |

4 kartu grup di y=825, ukuran 282 × 113, x = 120, 426, 732, 1038. Fill putih · border 1.5px `#e7e7e3` · radius 20.

| Bagian | Spesifikasi |
|---|---|
| Logo | 72 × 72 di (18.5, 18.5), radius 36 (bulat), `object-cover` |
| Judul | (106.5, 24.5) w 154, Bold 18px `#1a1a19` |
| Deskripsi | (106.5, 51.5) w 154, Regular 14px lh 1.4 `#6b6b66` |

| # | Node | Judul | Deskripsi |
|---|---|---|---|
| 1 | `4301:176` | Job Akses | Info lowongan kerja di bidang product. |
| 2 | `4301:180` | Akses Belajar | Sharing materi dan resource belajar. |
| 3 | `4301:184` | Bagi-Bagi Project | Info project dan peluang kolaborasi. |
| 4 | `4301:188` | Forum Jual Beli | Jual beli antar member komunitas. |

Logo grup: bulatan hitam bertuliskan "Product Community Indonesia" + nama grup (aset PNG `Logo`, `Logo 1–3`).

## Catatan

- Border kartu kegiatan `#e2e2dd` (1px) berbeda dari kartu grup `#e7e7e3` (1.5px) — pertahankan keduanya atau samakan setelah konfirmasi desainer.
- Tidak ada hover/link di Figma.
