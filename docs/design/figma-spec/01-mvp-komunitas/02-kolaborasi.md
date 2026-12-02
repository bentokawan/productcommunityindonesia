# 02 · Kolaborasi — Desktop 1440

| Atribut | Nilai |
|---|---|
| Node | `4301:108` "Kolaborasi" |
| Ukuran | 1440 × 166 · y offset halaman: 839 |
| Latar | `#1a1a19` (menyambung dengan Hero) |

Layout: dua baris label + daftar nama partner (teks, belum logo). Container 1200 di x=120.

| Elemen | Node | x, y | Spesifikasi |
|---|---|---|---|
| Divider atas | `4301:109` | 120, 0 · 1200 × 1 | `rgba(255,255,255,.10)` |
| Label baris 1 | `4301:110` | 120, 39 | DM Sans SemiBold 15px, tracking .9px, `#b3b3ae`: "Pernah berkolaborasi bareng" |
| Label baris 2 | `4301:116` | 120, 103 | idem: "Praktisi yang sharing" |

Kolom nama mulai di x=399 (label menggunakan lebar tetap ~279 → gap).

## Baris 1 — y=36 (partner, opacity penuh)

DM Sans Bold 20px, warna `rgba(255,255,255,.55)`.

| Nama | Node | x |
|---|---|---|
| Riung Connect | `4301:111` | 399 |
| Indonesia Product Conference | `4301:112` | 579 |
| Bisain. | `4301:113` | 913 |
| Coptera | `4301:114` | 1013 |
| rubythalib.ai | `4301:115` | 1129 |

## Baris 2 — y=100 (praktisi, opacity 72%)

Sama dengan baris 1 tetapi layer `opacity: .72` (warna efektif lebih redup).

| Nama | Node | x |
|---|---|---|
| BCA Digital | `4301:117` | 399 |
| DOKU | `4301:118` | 544 |
| HelloFresh | `4301:119` | 637 |
| Kitahire | `4301:120` | 777 |
| Verita Informatika | `4301:121` | 890 |
| nawaetu.com | `4301:122` | 1102 |

Gap antar nama ≈ 40px (kiri nama berikutnya − kanan nama sebelumnya), jadi gunakan `flex` + `gap: 40px`, bukan posisi absolut.

## Catatan

- Nama ditulis sebagai teks wordmark, bukan logo gambar. Jika nanti diganti logo, ukuran tinggi ≈ 24px.
- Tidak ada link/interaksi.
