# 03 · Tentang — Desktop 1440

| Atribut | Nilai |
|---|---|
| Node | `4301:123` "Tentang" |
| Ukuran | 1440 × 955 · y offset halaman: 1005 |
| Latar | `#ffffff` |
| Anchor | `#tentang` |
| Padding atas | 120 (eyebrow di y=120) · bawah ≈ 120 (konten selesai ≈ y=835) |

Layout dua kolom di container 1200 (x=120): kolom kiri x=120 (lebar 520), kolom kanan x=720 (lebar 600). Gap kolom 80.

## Kolom kiri

| Elemen | Node | x, y | Spesifikasi |
|---|---|---|---|
| Eyebrow | `4301:124` | 120, 120 | DM Sans Bold 16px, tracking 2.24px, `#017057`: "TENTANG KOMUNITAS" |
| H2 | `4301:125` | 120, 155 · w 520 | DM Sans Bold 44px, lh 1.12, tracking -0.88px, `#1a1a19`: "Dari product people, " + `#017057` "untuk product people." |
| Paragraf | `4301:126` | 120, 273 · w 520 | DM Sans Regular 20px, lh 1.55, `#6b6b66`: "Kami adalah komunitas yang terdiri dari ratusan member profesional dengan latar belakang dari perusahaan teknologi terkemuka di Indonesia. Bersama, kami berbagi pengetahuan, pengalaman, dan kolaborasi untuk mendorong pertumbuhan karier dan inovasi di industri teknologi." |

## Kolom kanan

### Kartu Visi `4301:127`
- Posisi 720, 120 · 600 × 279 · fill `#1a1a19` · radius 24 · padding 40.
- Label "VISI" `4301:128` (40, 40): DM Sans Bold 16px, tracking 2.24px, `#02d6a6`.
- Isi `4301:129` (40, 74 · w 520): DM Sans Medium 22px, lh 1.5, putih: "Menjadi wadah utama bagi para pemikir dan pelaku produk digital Indonesia untuk bertumbuh, saling mendukung, dan menguatkan kembali posisi strategis peran Product dalam membangun produk yang berdampak."

### Misi
- Label "MISI" `4301:130` (720, 439): Bold 16px tracking 2.24px `#017057`.
- 5 baris, pitch vertikal **75px**: y bulatan = 478, 553, 628, 703, 778.
- Tiap baris: bulatan 32 × 32 di x=720 (aset SVG `Ellipse`, warna mint muda ≈ `#cff6ec`), angka tengah (Bold 15px `#017057`, center x=736, y = bulatan + 7), teks di x=768, y = bulatan + 3, lebar 552, DM Sans Regular 18px, lh 1.5, `#1a1a19`.

| # | Teks (copy final, jangan diparafrasekan) |
|---|---|
| 1 | Mengedukasi industri tentang peran vital Product Manager, Analyst, dan Specialist dalam kesuksesan produk digital. |
| 2 | Memberdayakan anggota melalui akses belajar, mentoring, diskusi, dan kolaborasi. |
| 3 | Membangun jaringan antar praktisi produk lintas industri untuk berbagi insight dan solusi. |
| 4 | Meningkatkan kesadaran bahwa produk hebat butuh strategi, data, dan pemahaman user, bukan hanya coding dan desain. |
| 5 | Mendukung product builders yang terdampak PHK atau kurang dihargai untuk bangkit dan berkembang kembali. |

Semua butir Misi 2 baris (≈54px) + gap ≈ 21px.

## Catatan

- Aset: `Ellipse` SVG (lingkaran angka) — bisa diganti CSS `border-radius: 50%` + fill `#cff6ec`; verifikasi warna di Figma (aset SVG, bukan token).
- Kolom kiri lebih pendek dari kanan: ruang kosong di bawah paragraf (tidak ada elemen).
- Tidak ada interaksi.
