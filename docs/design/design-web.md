# design-web — Design System Situs Publik

> [!WARNING]
> **v0.5 DRAFT ("Playful Canvas") Ditunda — digantikan oleh Figma *Web Ready To dev*.**
> Implementasi situs publik aktif mengikuti token v0.4 (§8) dan 6 section di Figma `bJ868M567aVbqftHEQFMyB` page *Web Ready To dev* (`2841:442`) beserta komponen `C-51` – `C-66` (§3.6, §4.1). Lihat [plan 2026-12-01-figma-pages-database-cms.md](../plan/2026-12-01-figma-pages-database-cms.md) dan [figma-spec](figma-spec/README.md).

| Atribut | Nilai |
|---------|-------|
| Status | **v0.4 + Web Ready To dev (aktif)** · v0.5 DRAFT ("Playful Canvas") **ditunda — digantikan oleh Figma *Web Ready To dev*** |
| Sumber aktif | Figma `bJ868M567aVbqftHEQFMyB` page *Web Ready To dev* (`2841:442`, 6 section). Referensi v0.4 awal: Figma `SHwk8txsKDV19XXgaBqiGk` section `1:23`. *(Arsip v0.5 DRAFT: Figma `qscvIdONEHCEr8uBZui8e9`)* |
| Struktur halaman | Aktif: [plan 2026-12-01-figma-pages-database-cms.md](../plan/2026-12-01-figma-pages-database-cms.md). Ditunda: [plan 2026-12-01-homepage-restructure.md](../plan/2026-12-01-homepage-restructure.md) |
| Implementasi | Tailwind CSS v4 (`@theme` di `src/app/globals.css`) + `src/components/ui` + `src/features/{home,webinar,template}` |
| Dokumen terkait | [PRD](../PRD.md) · [design-admin](design-admin.md) · [ARCHITECTURE](../ARCHITECTURE.md) · [AGENTS](../AGENTS.md) · [figma-spec](figma-spec/README.md) |

---

## 0. Arah Desain & Target Pasar

**Target:** product people Indonesia 18–35 th — mahasiswa, fresh grad, career switcher, PM/PO,
designer, engineer ([PRD §2](../PRD.md#2-persona--kebutuhan)). Mereka terbiasa dengan UI produk
modern (Notion, Linear, Figma community, Dribbble) dan menilai komunitas dari "vibe"-nya.

**Kenapa ganti gaya.** v0.4 memakai ritme gelap/terang ala situs korporat-tech. Brief komunitas
([brief-gpt](../brief-gpt.md)) menekankan *belonging* dan *suasana*: pengunjung harus bisa
membayangkan diri ada di dalam. Gaya v0.5 lebih hangat, playful, dan "terasa dibuat oleh
product people", tanpa kehilangan kesan kredibel.

**Yang diadopsi dari referensi:**

| Elemen referensi | Terjemahan untuk PCI |
|---|---|
| Kanvas abu terang dengan frame membulat besar | Halaman = `canvas`; Hero dibungkus **frame** `paper` radius 40 dengan inset dari tepi layar |
| Headline campur **light** + **bold** ("Frog Sound, / **Today**") | H1/H2 memakai DM Sans 300 untuk bagian pembuka + 700 untuk frasa kunci (pengganti `<em>` berwarna) |
| Blok warna saturasi tinggi (kuning, oranye-merah) sebagai panggung visual | Blok **mint** (brand), **sun** (kuning — sama dengan chip di carousel IG PCI), **coral** (aksen hangat) yang memuat **foto kegiatan nyata** |
| Ilustrasi keluar dari blok (overflow) | Foto/cut-out boleh keluar dari tepi blok (`overflow: visible`), mis. foto IPC 2026 |
| Widget UI mengambang (player, kontrol) | **Floating widget**: kartu "Webinar berikutnya", pill statistik, deretan avatar pengurus/pembicara |
| Tombol hitam pill + link teks bergaris bawah | CTA primary = **ink pill**; CTA sekunder = **text link underline** |
| Nav dengan pemisah `|` | Nav desktop: `Tentang | Kegiatan | Aturan | FAQ` |
| Counter "01/03" + dots | Counter + dots untuk hero slider |
| Swatch vertikal | Rail thumbnail vertikal untuk memilih slide hero (desktop) |
| Dua kolom fitur kecil di kanan bawah | Dua "value note" pendek di hero (judul 16/700 + 2 baris) |

**Yang tidak diadopsi:** ilustrasi kartun maskot (PCI belum punya aset; prinsip "konten nyata"
tetap), ukuran teks body 12–13px (di bawah batas keterbacaan; minimum tetap 15/16px), ikon cart.

---

## 1. Prinsip Visual

1. **Kanvas terang, blok berwarna sebagai panggung.** Latar halaman selalu `canvas`. Warna kuat
   hanya muncul sebagai **blok** (kartu besar radius 32–40) yang membingkai konten penting. Maksimal
   **2 warna blok** dalam satu viewport.
2. **Ink = aksi.** Tombol primary berwarna `ink-900` (hitam pill). Mint bukan lagi warna tombol,
   melainkan warna identitas di blok, chip, dan highlight.
3. **Kontras tipografi, bukan kontras warna.** Penekanan heading memakai lompatan weight
   300 → 700, bukan warna. Warna teks hampir selalu `ink-900` / `stone-600`.
4. **Konten nyata di atas warna.** Foto kegiatan, poster webinar, dan foto pengurus diletakkan di
   atas blok warna; boleh menembus tepi blok. Tanpa overlay gelap.
5. **Lapisan & kedalaman ringan.** Widget mengambang memakai `--shadow-soft`; selebihnya flat.
6. **Satu momen gelap.** Hanya section Kegiatan (panel `ink`) dan Footer yang gelap, untuk ritme.

---

## 2. Design Tokens

### 2.1 Warna — primitif

| Token | Hex | Pemakaian |
|-------|-----|-----------|
| `canvas` | `#EAEAE7` | Latar `<body>` di luar frame |
| `paper` | `#F4F4F1` | Latar frame hero & latar section default |
| `white` | `#FFFFFF` | Kartu, widget mengambang, pill |
| `ink-900` | `#1A1A19` | Teks utama, tombol primary, panel Kegiatan, footer |
| `ink-800` | `#262624` | Kartu di atas panel ink |
| `stone-600` | `#5E5E59` | Teks sekunder di permukaan terang |
| `stone-300` | `#B3B3AE` | Teks sekunder di permukaan gelap |
| `stone-200` | `#E2E2DD` | Border kartu, divider, pemisah nav `|` |
| `brand-500` | `#02D6A6` | **Mint** — blok hero, blok Cara Gabung, chip, progress, tab aktif di panel ink |
| `brand-700` | `#017057` | Teks aksen kecil di permukaan terang (link "LinkedIn ↗") |
| `brand-100` | `#CFF6EC` | Latar chip/ikon lembut |
| `sun-400` | `#FFD84A` | **Sun** — blok Cerita, chip status ("WEBINAR BERIKUTNYA"), sticker |
| `coral-500` | `#F0522B` | **Coral** — kartu vertikal hero, nomor aturan, aksen ilustratif |

Alpha (jadikan token): `white/8`, `white/10`, `white/35` (dipakai di panel ink), `ink/8` (border
widget), `ink/60` (teks di atas blok sun/mint bila perlu muted).

**Aturan kontras (WCAG 2.2 AA):**
- `ink-900` di atas `brand-500`, `sun-400`, `coral-500`, `paper`, `white`: semua ≥ 4.5:1 ✔.
- `white` di atas `coral-500` ≈ 3.5:1 → **hanya** untuk teks ≥ 24px bold. Teks kecil di coral = `ink-900`.
- `stone-600` di atas `paper` ≈ 5.9:1 ✔. Jangan pakai `brand-500` / `sun-400` sebagai warna teks di permukaan terang.

### 2.2 Warna — semantik

Komponen **hanya** memakai token semantik. `Section tone` dan `Block color` menukar nilainya.

| Token | `canvas` (default) | `ink` |
|-------|--------------------|-------|
| `--color-bg` | `paper` | `ink-900` |
| `--color-surface` (kartu) | `white` | `ink-800` |
| `--color-fg` | `ink-900` | `white` |
| `--color-fg-muted` | `stone-600` | `stone-300` |
| `--color-border` | `stone-200` | `white/8` |
| `--color-primary` (fill tombol) | `ink-900` | `brand-500` |
| `--color-on-primary` | `white` | `ink-900` |
| `--color-accent` (chip/garis aksen) | `brand-500` | `brand-500` |
| `--color-focus` | `ink-900` | `brand-500` |

Blok (`Block color`): `brand` · `sun` · `coral` · `white` · `ink`. Di dalam blok `brand`/`sun`/`coral`,
`--color-fg` = `ink-900`, `--color-fg-muted` = `ink/60` (cek ≥ 4.5:1 per warna; bila gagal pakai `ink-900`).

### 2.3 Tipografi

| Token | Nilai |
|-------|-------|
| `--font-sans` | **DM Sans** (tetap, tanpa dependency baru). Tambah weight **300** dan style **italic** di `next/font` (`weight: ["300","400","500","600","700"]`, `style: ["normal","italic"]`) |
| `--font-mono` | **DM Mono** 400 — counter "01/04", caption |

| Token | Desktop | Tablet (est.) | Mobile (est.) | Weight | LH | Tracking | Pemakaian |
|-------|---------|---------------|---------------|--------|----|----------|-----------|
| `display` | 80px | 60px | 42px | 300 / **700** | 1.02 | -0.03em | H1: baris pembuka 300 (boleh italic), frasa kunci 700 |
| `h2` | 52px | 40px | 30px | 300 / **700** | 1.08 | -0.025em | Judul section, pola sama dengan H1 |
| `h3` | 32px | 28px | 24px | 700 | 1.15 | -0.02em | Judul blok (Cara Gabung, Cerita) |
| `title` | 22px | 20px | 19px | 700 | 1.25 | -0.01em | Judul kartu, nama pengurus |
| `quote` | 26px | 22px | 20px | 300 italic | 1.4 | -0.01em | Kutipan founder |
| `stat` | 40px | 36px | 30px | 700 | 1 | -0.02em | "1000+", "8+" |
| `lead` | 19px | 18px | 16px | 400 | 1.55 | 0 | Sub hero, intro section |
| `body` | 17px | 16px | 16px | 400 | 1.55 | 0 | Paragraf, butir aturan |
| `nav` | 15px | — | 26px (menu) | 500 / 700 | 1 | 0 | Link navbar / menu mobile |
| `button` | 16px | 16px | 16px | 600 | 1 | 0 | Tombol |
| `meta` | 15px | 14px | 14px | 400 / 500 | 1.4 | 0 | Pembicara, tanggal, label stat |
| `small` | 14px | 14px | 14px | 400 | 1.45 | 0 | Deskripsi grup, value note, copyright |
| `eyebrow` | 13px | 13px | 12px | 600 | 1 | 0.12em UPPERCASE | Label section — dipasang di **chip** (lihat C-06) |
| `chip` | 13px | 13px | 12px | 700 | 1 | 0.04em | Chip edisi/status |
| `mono` | 13px | 13px | 12px | 400 | 1 | 0.04em | Counter, caption foto |

Penekanan heading: `<span class="font-light">Belajar & Bertumbuh Bersama</span> <strong>Komunitas Product Indonesia</strong>`.
Copy tetap persis PRD; hanya pembagian weight yang berubah. Minimum teks 14px.

### 2.4 Layout & Spacing (basis 4px)

| Token | Desktop 1440 | Tablet 768 | Mobile 390 |
|-------|--------------|------------|------------|
| `--frame-inset` (jarak frame hero ke tepi viewport) | 32px | 16px | 8px |
| `--container` | 1200px | 688px | 350px |
| `--gutter` | 120px | 40px | 20px |
| `--section-y` | 112px | 88px (est.) | 64px (est.) |
| `--block-pad` (padding dalam blok warna) | 56px | 40px | 24px |
| `--grid-gap` | 24px | 20px | 12px |
| Heading → konten | 48px | 40px | 28px |
| Navbar | tinggi 72, di dalam frame | sama | tinggi 64 |

Grid per section:

| Section | Desktop | Tablet | Mobile |
|---------|---------|--------|--------|
| Hero | 3 zona: kiri 320 (teks) · tengah 560 (blok mint + widget) · kanan 220 (kartu coral + value notes) | 2 zona: teks atas, blok mint + coral berdampingan | 1 kolom: teks → blok mint → coral jadi strip horizontal |
| Untuk Siapa | 2 kolom (heading 480 · chip cloud 640) | 1 kolom | 1 kolom |
| Cerita | Blok sun penuh: timeline 4 langkah horizontal + kutipan | timeline 2×2 | timeline vertikal |
| Kegiatan (panel ink) | tabs · grid webinar 3 × 384 · galeri momen bento (1 besar + 2 kecil) | 2 kolom | 1 kolom, 3 webinar |
| Manfaat (grup) | 4 × 282 | 2 × 334 | 2 × 169 |
| Pengurus | 4 × 282 | 2 × 332 | 2 × 169 |
| Aturan Main | 2 kolom (nilai 4 kartu · aturan list) | 1 kolom | 1 kolom |
| Cara Gabung | Blok mint: 3 langkah horizontal + tombol | 3 langkah vertikal | vertikal |
| FAQ | 400 kiri + 720 kanan | 1 kolom | 1 kolom |

### 2.5 Radius

| Token | Nilai | Pemakaian |
|-------|-------|-----------|
| `--radius-sm` | 10px | Chip |
| `--radius-md` | 16px | Widget kecil, item rail thumbnail |
| `--radius-lg` | 24px | Kartu (kegiatan, grup, webinar, pengurus, FAQ) |
| `--radius-xl` | 32px | Blok warna (sun, mint, coral), panel ink |
| `--radius-2xl` | 40px | Frame hero |
| `--radius-full` | 9999px | Tombol, pill, avatar, dots |

### 2.6 Border, Shadow, Ornamen

- Border kartu 1px `--color-border`. Tombol outline dihapus — sekunder memakai text link underline.
- `--shadow-soft: 0 12px 32px rgb(26 26 25 / 0.12)` — **hanya** widget mengambang dan tombol bulat.
- Ornamen: tidak ada lingkaran dekoratif v0.4. Penggantinya "sticker" kecil (chip sun/mint miring ±4°)
  dan foto yang menembus tepi blok. Semua dekoratif `aria-hidden`.

### 2.7 Motion

| Token | Nilai | Pemakaian |
|-------|-------|-----------|
| `--duration-fast` | 150ms | Hover, fokus |
| `--duration-base` | 250ms | Accordion, menu, tab, slide |
| `--ease-out` | `cubic-bezier(0.2, 0, 0, 1)` | Transisi masuk |

Widget mengambang boleh naik 4px saat hover. Hanya `transform`/`opacity`. Jika
`prefers-reduced-motion`: tanpa autoplay, tanpa smooth scroll, tanpa animasi masuk.

### 2.8 Ikon & Gambar

- Ikon UI: **lucide-react** (sudah dipakai). Emoji tetap boleh untuk kartu kegiatan, `aria-hidden`.
- Foto: `next/image`, `alt` deskriptif. Cut-out (PNG transparan) opsional untuk foto yang menembus blok.

| Gambar | Rasio | Ukuran desktop |
|--------|-------|----------------|
| Hero foto utama (di blok mint) | 4:3, boleh overflow atas 40px | 560×420 |
| Hero kartu coral | 9:16 | 220×380 |
| Rail thumbnail | 1:1 | 48×48 |
| Poster webinar | 1:1 | 384×384 |
| Momen (bento) | 3:2 besar, 1:1 kecil | 588×392 / 282×282 |
| Foto pengurus | 1:1 dalam kartu, atau avatar 56 | 282×282 |
| Logo grup | 1:1 lingkaran | 64×64 |

---

## 3. Komponen

ID `C-xx` dirujuk oleh [PRD §7](../PRD.md#7-matriks-keterlacakan). Path relatif terhadap `src/`.
Komponen v0.4 dipertahankan ID-nya; yang berubah ditandai **(v0.5)**.

### 3.1 Primitif (`components/ui`)

| ID | Komponen | Spesifikasi v0.5 | Fitur |
|----|----------|------------------|-------|
| C-03 | `Logo` | Tetap. Varian **gelap** (di frame terang) dan putih (footer) | F-01, F-11 |
| C-05 | `Button` **(v0.5)** | Pill `px-6 py-3.5`, teks `button`. Varian: **primary** (fill `--color-primary`, teks `--color-on-primary`, opsional ikon kiri) · **link** (tanpa fill, underline 1px offset 4, `--color-fg`) · **round** (bulat 56px `white` + `--shadow-soft`, ikon saja, `aria-label` wajib). Varian `outline` & `dark` v0.4 **(deprecated)**. Props `fullWidth`, `asChild`, `external` | F-01, F-02, F-06, F-09 |
| C-06 | `Badge` **(v0.5)** | **chip**: fill `white`, border `ink/8`, radius-sm, `eyebrow` (label section) · **status**: fill `sun-400`, teks `ink-900`, `chip` ("WEBINAR BERIKUTNYA", "CERITA KOMUNITAS") · **edition**: fill `brand-500`/15 di panel ink, teks `brand-500` · **sticker**: chip sun/mint dirotasi ±4°, dekoratif | F-02, F-06 |
| C-07 | `SectionHeading` **(v0.5)** | Badge chip (eyebrow) → `h2` dengan pola light/bold → `lead` muted. `align: left` default; `center` untuk Kegiatan | semua section |
| C-08 | `Card` **(v0.5)** | `tone`: **surface** (fill `--color-surface`, radius-lg, border) · **block** (props `color: brand \| sun \| coral \| ink`, radius-xl, padding `--block-pad`, `overflow-visible`) · **muted** (fill `paper`, radius-lg — FAQ) | semua |
| C-19 | `Tabs` **(v0.5)** | Pill `px-5 py-2.5`, teks 15/600. Non-aktif: transparan, teks muted. Aktif: fill `--color-primary`. Di panel ink aktif = mint. Pola ARIA tablist | F-06, F-07 |
| C-22 | `Pagination` | Gaya Tabs | F-07 |
| C-26 | `Accordion` | Item Card muted radius-lg, padding 24. Tombol ikon bulat 36 fill `ink-900` | F-10 |
| C-41 | `Dots` | Indikator dots 6px (aktif 18px pill `ink-900`) + counter `mono` "01/04" | F-02 |
| C-15, C-16, C-27 | *(P2)* | Belum ada desain | F-13, F-14 |

### 3.2 Layout (`components/layout`)

| ID | Komponen | Spesifikasi v0.5 | Fitur |
|----|----------|------------------|-------|
| C-01 | `SiteNavbar` **(v0.5)** | Di dalam frame hero, latar transparan. Logo gelap kiri · tengah link `nav` dipisah `|` `stone-200`, link aktif 700 · kanan Button primary "Gabung Komunitas" + Button round kecil ikon Instagram. < lg: Logo + hamburger 48 | F-01 |
| C-02 | `MobileMenu` **(v0.5)** | Fullscreen `paper`. Link 26/700 `ink-900` + panah →, divider `stone-200`. Button primary full-width + Button link "Follow Instagram". Tagline di bawah | F-01 |
| C-04 | `SiteFooter` | Tetap `ink-900` (satu dari dua momen gelap). Tambah link Linktree bila disetujui | F-11 |
| C-42 | `Frame` | Pembungkus hero: margin `--frame-inset`, fill `paper`, radius-2xl. `<body>` = `canvas` | F-02 |
| — | `Container` | `--container` + `--gutter` | semua |
| — | `Section` **(v0.5)** | Props `tone: canvas \| ink`, `id`. `ink` = panel radius-xl yang di-inset `--frame-inset` (bukan full-bleed) | semua |

### 3.3 Komposit (`features/*`)

| ID | Komponen | Anatomi v0.5 | Fitur |
|----|----------|--------------|-------|
| C-10 | `HeroSection` **(v0.5)** | Frame (C-42). **Kiri:** rail thumbnail (C-43, desktop) → Dots (C-41) → H1 `display` light/bold → `lead` → Button primary "Gabung Grup WhatsApp ↗" + Button link "Lihat Kegiatan". **Tengah:** Card block `brand` berisi foto kegiatan (overflow atas) + widget mengambang: NextEventWidget (C-44, kiri atas), AvatarStack (C-45, kanan atas), StatPill (C-11, bawah), Button round next slide (tepi kanan). **Kanan:** Card block `coral` vertikal (foto + "Sharing Session rutin" + Button round →) dan 2 value note | F-02 |
| C-11 | `StatPill` **(v0.5, dulu StatItem)** | Widget `white` radius-full `--shadow-soft`, 2–4 stat dipisah divider vertikal; angka `stat`, label `meta`. Mobile: scroll horizontal | F-02 |
| C-12 | `HeroSlider` **(v0.5)** | Logika tetap (autoplay 5s, pause hover/focus, reduced-motion). Visual: gambar di dalam blok mint; kontrol = Dots (C-41) + rail (C-43) + Button round. Pola ARIA carousel | F-02 |
| C-13 | `PartnerStrip` **(v0.5)** | Di `paper` tepat di bawah frame. Label `small` muted lalu nama partner 18/700 `ink-900`/60 dipisah `|` | F-03 |
| C-14 | `AboutSection` **(v0.5 → "Untuk Siapa")** | Kiri: SectionHeading. Kanan: AudienceChips (C-46). Visi/Misi pindah ke C-47 | F-04 |
| C-17 | `ActivityCard` | Card surface di panel ink. Emoji dalam kotak `brand-500`/15 | F-05 |
| C-18 | `GroupCard` | Card surface, logo 64 bulat, nama `title`, deskripsi `small`. Dipakai di section Manfaat | F-05 |
| C-20 | `NextWebinarBanner` **(deprecated di landing)** | Digantikan C-44 di hero; tetap dipakai di `/webinar` | F-06, F-07 |
| C-21 | `WebinarCard` | Card `ink-800` radius-lg, poster 1:1, chip edition, judul, pembicara, tanggal, "Lihat di IG ↗" `brand-500` | F-06, F-07 |
| C-24 | `TeamCard` **(v0.5)** | Card surface: foto 1:1 radius-lg → nama → peran → "LinkedIn ↗" `brand-700` | F-08 |
| C-25 | `CtaBanner` **(v0.5 → "Cara Gabung")** | Card block `brand`: Badge status → `h3` → JoinSteps (C-49) → Button primary (ink) "Gabung Grup WhatsApp ↗" + Button link "Follow Instagram" | F-09 |
| C-43 | `ThumbRail` | Pill vertikal `white` radius-full berisi thumbnail bulat 48 (slide hero), tombol ↑/↓; item aktif ring 2px `ink-900`. Hanya desktop | F-02 |
| C-44 | `NextEventWidget` | Widget `white` radius-md `--shadow-soft`, maks 300px: Badge status sun → judul `meta` 700 → tanggal → "Lihat di IG ↗". Tidak dirender jika tidak ada event mendatang. Mobile: strip penuh di bawah hero | F-06 |
| C-45 | `AvatarStack` | 3–4 avatar bulat 56 (pengurus/pembicara), border 3px `white`, label `small` di bawah. Hiasan sosial, `alt` nama | F-02, F-08 |
| C-46 | `AudienceChips` | Pill persona besar (`title` 600) dengan warna bergantian white/brand/sun/coral, sedikit rotasi ±2° (desktop) | F-04 |
| C-47 | `StoryTimeline` | Card block `sun`: 4 langkah bernomor (lingkaran `ink-900` teks putih) + kutipan founder `quote` + atribusi. Disclosure "Visi & misi kami" (Accordion C-26) | F-04 |
| C-48 | `MomentGallery` | Bento di panel ink: 1 foto besar + 2 kecil, caption `mono` di chip | F-05 |
| C-49 | `JoinSteps` | 3 langkah: nomor besar `stat` `ink-900` + judul + 1 baris | F-09 |
| C-50 | `GuidelineList` | Kiri: 4 kartu nilai (white). Kanan: daftar aturan bernomor dengan lingkaran `coral-500` teks `ink-900` | F-20 |
| C-23 | `EventMeta` *(P2)* | Belum ada desain | F-13 |

ID `C-09` dicadangkan. `TestimonialCard` **ditunda** (testimoni on hold).

### 3.4 State wajib

| State | Aturan |
|-------|--------|
| Hover | Primary: opacity 90% + ikon ↗ geser 2px. Link: underline menebal 2px. Widget: naik 4px. `--duration-fast` |
| Focus-visible | Ring 2px `--color-focus` offset 3px. Di blok berwarna ring = `ink-900` |
| Active (tab) | Fill `--color-primary` + `aria-selected="true"` |
| Disabled | Opacity 50%, `aria-disabled` |
| Empty | Section/widget tanpa data **tidak dirender** (NextEventWidget, MomentGallery). Tab kosong: teks muted di tengah grid |

Target sentuh ≥ 44×44.

### 3.5 CMS

Token & komponen CMS ada di [design-admin.md](design-admin.md); tidak terpengaruh redesign ini.

### 3.6 Komponen Figma *Web Ready To dev* (aktif, C-51 – C-66)

Komponen yang dipakai pada implementasi aktif berbasis token v0.4 (§8) untuk beranda yang diperluas, `/webinar`, `/webinar/[slug]`, `/template`, dan `/template/[slug]`:

| ID | Komponen | Path (`src/`) | Spesifikasi singkat | Fitur |
|----|----------|---------------|---------------------|-------|
| C-51 | `Breadcrumb` | `components/ui/breadcrumb.tsx` | Jejak navigasi halaman detail (`Beranda / Webinar / …` atau `Beranda / Template / …`) | F-21, F-22 |
| C-52 | `ListingHero` | `components/layout/listing-hero.tsx` | Header gelap halaman listing (`/webinar`, `/template`) dengan judul, sub, dan baris statistik `site_stats` | F-07, F-22 |
| C-53 | `SearchField` | `components/ui/search-field.tsx` | Input pencarian server (`?q=`) di `/webinar` dengan tombol reset | F-07 |
| C-54 | `EventRow` | `features/webinar/event-row.tsx` | Baris kartu horizontal event pada `/webinar` dan rekomendasi sesi lainnya (poster, chip edisi & harga, judul, pembicara, tanggal, status selesai) | F-07, F-21 |
| C-55 | `PriceBox` | `features/webinar/price-box.tsx` | Kotak harga & CTA dengan 4 state turunan (`berbayar`, `gratis`, `penuh`, `selesai`) sesuai frame `2851:3849` | F-21, F-22 |
| C-56 | `StickyCtaBar` | `features/webinar/sticky-cta-bar.tsx` | Client Component mobile yang muncul saat `PriceBox` keluar viewport (`IntersectionObserver`) | F-21, F-22 |
| C-57 | `NumberedList` | `components/ui/numbered-list.tsx` | Daftar bernomor (`01`, `02`, …) untuk agenda event (`T-21`), kurikulum, atau isi template (`T-24`) | F-21, F-22 |
| C-58 | `BenefitList` | `components/ui/benefit-list.tsx` | Daftar butir manfaat dengan ikon centang; tidak merender apa pun bila array kosong | F-21, F-22 |
| C-59 | `ChipList` | `components/ui/chip-list.tsx` | Kumpulan chip "Cocok untuk" (`audiences`); tidak merender apa pun bila array kosong | F-21, F-22 |
| C-60 | `SpeakerBlock` | `features/webinar/speaker-block.tsx` | Kartu profil pembicara/mentor (`T-20`: `kind`, `photoUrl`, `name`, `roleTitle`) | F-21 |
| C-61 | `SessionStrip` | `features/webinar/session-strip.tsx` | Daftar jadwal sesi untuk event `multi_session` (`T-22`: nomor sesi, judul, tanggal WIB, label tahap) | F-21 |
| C-62 | `TemplateCard` | `features/template/template-card.tsx` | Kartu template (`T-23`: label tahap, pratinjau, judul, deskripsi, format, chip harga, tautan ke `/template/[slug]`) | F-22 |
| C-63 | `StageFilter` | `features/template/stage-filter.tsx` | Filter pill 5 tahap product lifecycle (`?tahap=1..5`) di `/template` | F-22 |
| C-64 | `BundleBanner` | `features/template/bundle-banner.tsx` | Banner promosi paket bundle (`T-25`) dengan harga hemat, daftar benefit, dan CTA | F-22 |
| C-65 | `PlansSection` | `features/home/plans-section.tsx` | Section "Yang Kamu Dapet" di beranda (perbandingan akses komunitas gratis vs program/template) | F-22 |
| C-66 | `LoadMoreLink` | `features/webinar/load-more-link.tsx` | Tautan paginasi bertahap (`?n=`, naik 12, maks 96) pada daftar `/webinar` | F-07 |

**Skala tipografi diperkecil (permintaan user, 2026-12-02):** satu tingkat di bawah ukuran Figma, fluid dengan `clamp(rem + vw)`. Maksimum di desktop: display 48px · h2 32 · h3 26 · h4 20 · title 18 · stat 28 · lead 16 · body 15 · tab 14. Nilai acuan ada di `globals.css`. Padding section 48/64/72px; hero halaman dalam memakai padding sendiri.

**Navbar (2026-12-02):** `SiteNavbar` menempel di atas; tersembunyi saat scroll ke bawah dan muncul lagi saat scroll ke atas, dengan latar gelap tembus setelah lewat 80px.

**Penyederhanaan & motion (permintaan user, 2026-12-02), beda dari Figma:** navbar lebih ringkas (nav 13px, logo kecil); hero tanpa pill bergaris, ornamen samping, dan garis pemisah statistik; kontrol slider di bawah foto; strip partner berlatar putih: judul di antara dua garis tipis, nama dalam satu baris rata tengah; pemberitahuan "Sesi berikutnya" jadi satu baris di bawah grid webinar. Motion: intro hero + parallax (`HeroIntro`), angka berhitung (`CountUp`), garis progres baca dan `data-reveal` / `data-reveal-group` (`ScrollStory`). Semua mati saat `prefers-reduced-motion`.

**Selaras Figma 2026-12-02:** `BundleBanner` memakai kartu gelap (bukan permukaan brand); `PriceBox` punya `footnote` (metode bayar) di bawah tombol; `Tabs` punya `align`; `EventRow` menampilkan label edisi, lalu tanggal, harga, dan status di kolom kanan; `TemplateCard` menaruh harga di footer. Cover template, foto kegiatan, dan foto pembicara hasil ekspor Figma ada di `project/public/images/` dan bisa diganti lewat CMS.

---

## 4. Urutan Section & Halaman

### 4.1 Struktur Aktif — Figma *Web Ready To dev* (6 section)

| Halaman / Route | Section Figma (*Web Ready To dev*) | Node | Komponen utama |
|-----------------|------------------------------------|------|----------------|
| `/` (Beranda) | MVP Komunitas (Hero · Kolaborasi + Praktisi · Tentang · Kegiatan berfoto · Webinar 5 tab · Template preview · Pengurus 5 · Yang Kamu Dapet · CTA Gabung · FAQ · Footer) | `2841:443` | C-01..C-26, C-62, C-65 |
| `/webinar` | Semua Webinar & Class | `2851:4052` | C-52, C-19, C-53, C-54, C-66 |
| `/webinar/[slug]` (`single`) | Detail Event (Webinar / Workshop / Collaboration) | `2851:3277` | C-51, C-55, C-56, C-57, C-58, C-59, C-60, C-26, C-54 |
| `/webinar/[slug]` (`multi_session`) | Detail Class (template) | `2851:4553` | C-51, C-55, C-56, C-61, C-57, C-58, C-59, C-60, C-26, C-54 |
| `/template` | Template (listing) | `2852:5487` | C-52, C-63, C-62, C-64 |
| `/template/[slug]` | Template (detail) | `2852:7147` | C-51, C-55, C-56, C-57, C-58, C-59, C-26, C-64, C-62 |

### 4.2 Urutan Section Landing v0.5 DRAFT *(Ditunda — digantikan §4.1)*

| # | Section (`id`) | Tone / Blok | Komponen | Figma |
|---|----------------|-------------|----------|-------|
| 1 | Hero (dalam Frame) | canvas + blok brand & coral | C-42, C-01, C-10, C-41, C-43, C-12, C-44, C-45, C-11 | belum ada |
| 2 | Kolaborasi | canvas | C-13 | belum ada |
| 3 | Untuk Siapa `#tentang` | canvas | C-07, C-46 | belum ada |
| 4 | Cerita Komunitas | blok sun | C-47 | belum ada |
| 5 | Kegiatan `#kegiatan` (+ anchor `#webinar`) | panel ink | C-07, C-17, C-19, C-21, C-48 | belum ada |
| 6 | Yang Kamu Dapat | canvas | C-07, C-18 | belum ada |
| — | ~~Testimoni~~ | — | **ditunda** | — |
| 7 | Pengurus `#pengurus` | canvas | C-07, C-24 | belum ada |
| 8 | Aturan Main `#aturan` | canvas | C-07, C-50 | belum ada |
| 9 | Cara Gabung | blok brand | C-25, C-49 | belum ada |
| 10 | FAQ `#faq` | canvas | C-07, C-26 | belum ada |
| 11 | Footer | ink | C-04 | belum ada |

Sketsa hero desktop:

```
┌ canvas ─────────────────────────────────────────────────────────────┐
│ ┌ frame paper (radius 40) ────────────────────────────────────────┐ │
│ │ [PCI logo]     Tentang | Kegiatan | Aturan | FAQ   (Gabung) (IG)│ │
│ │ ┌rail┐     ┌ blok mint ─────────────────────┐   ┌ coral ─────┐ │ │
│ │ │ ◯  │     │[Webinar berikutnya]  (◯◯◯ avatar)│   │  foto      │ │ │
│ │ │ ◉  │     │        FOTO KEGIATAN (overflow) │(→)│            │ │ │
│ │ │ ◯  │     │                                 │   │ Sharing    │ │ │
│ │ └────┘     └───[ 1000+ | 8+ | 4 grup | IPC ]─┘   │ Session (→)│ │ │
│ │ ● ○ ○  01/04                                     └────────────┘ │ │
│ │ Belajar & Bertumbuh Bersama        Value note 1   Value note 2  │ │
│ │ **Komunitas Product Indonesia**                                 │ │
│ │ (■ Gabung Grup WhatsApp ↗)  Lihat Kegiatan                      │ │
│ └─────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
```

## 5. Breakpoint

| Tailwind | Min width | Perubahan utama |
|----------|-----------|-----------------|
| base | 0 | Frame inset 8, 1 kolom, rail hilang, widget hero jadi strip di bawah blok, CTA full-width |
| `md` | 768 | Frame inset 16, hero 2 zona, grid 2 kolom |
| `lg` | 1024 | Navbar inline |
| `xl` | 1280 | Hero 3 zona, grid 3–4 kolom |

Uji di 360, 390, 768, 1024, 1440.

## 6. Aturan Konsistensi

1. Hex/px literal hanya di `globals.css`. Komponen memakai token.
2. Satu `h1` per halaman, section `h2`, kartu `h3`. Penekanan heading lewat weight, bukan warna.
3. Semua tombol lewat `Button`. Satu Button primary per area pandang; sisanya varian `link`/`round`.
4. Maksimal 2 warna blok per viewport; blok `coral` maksimal 1 per halaman selain aturan.
5. Teks kecil di atas blok berwarna selalu `ink-900`.
6. Copy santai "kamu". Teks CTA mengikuti PRD persis.
7. Komponen baru wajib ID `C-xx` di §3 dan dipetakan di [PRD §7](../PRD.md#7-matriks-keterlacakan).
8. Setelah v0.5 final, Figma kembali menjadi sumber kebenaran visual; perubahan token melalui Figma dulu.

## 7. Implementasi Token (v0.5)

```css
/* src/app/globals.css */
@import "tailwindcss";

@theme {
  --color-canvas: #eaeae7;
  --color-paper: #f4f4f1;
  --color-ink-900: #1a1a19;
  --color-ink-800: #262624;
  --color-stone-600: #5e5e59;
  --color-stone-300: #b3b3ae;
  --color-stone-200: #e2e2dd;
  --color-brand-100: #cff6ec;
  --color-brand-500: #02d6a6;
  --color-brand-700: #017057;
  --color-sun-400: #ffd84a;
  --color-coral-500: #f0522b;

  --font-sans: var(--font-dm-sans), system-ui, sans-serif;
  --font-mono: var(--font-dm-mono), ui-monospace, monospace;

  --radius-sm: 10px;
  --radius-md: 16px;
  --radius-lg: 24px;
  --radius-xl: 32px;
  --radius-2xl: 40px;

  --shadow-soft: 0 12px 32px rgb(26 26 25 / 0.12);
  --ease-out: cubic-bezier(0.2, 0, 0, 1);
}

:root, [data-tone="canvas"] {
  --color-bg: var(--color-paper);
  --color-surface: var(--color-white);
  --color-fg: var(--color-ink-900);
  --color-fg-muted: var(--color-stone-600);
  --color-border: var(--color-stone-200);
  --color-primary: var(--color-ink-900);
  --color-on-primary: var(--color-white);
  --color-accent: var(--color-brand-500);
  --color-focus: var(--color-ink-900);
}

[data-tone="ink"] {
  --color-bg: var(--color-ink-900);
  --color-surface: var(--color-ink-800);
  --color-fg: var(--color-white);
  --color-fg-muted: var(--color-stone-300);
  --color-border: rgb(255 255 255 / 0.08);
  --color-primary: var(--color-brand-500);
  --color-on-primary: var(--color-ink-900);
  --color-focus: var(--color-brand-500);
  color-scheme: dark;
}

[data-block="brand"], [data-block="sun"], [data-block="coral"] {
  --color-fg: var(--color-ink-900);
  --color-fg-muted: var(--color-ink-900);
  --color-primary: var(--color-ink-900);
  --color-on-primary: var(--color-white);
  --color-focus: var(--color-ink-900);
}
```

---

## 8. Lampiran — Ringkasan v0.4 (berlaku untuk kode saat ini sampai v0.5 final)

- Ritme: Hero + Kolaborasi gelap → Tentang putih → Kegiatan krem → Webinar gelap → Pengurus putih → CTA kartu mint → FAQ putih → Footer gelap.
- Primary button = fill `brand-500` teks `ink-900`; outline button border `ink-900`/`white/35`.
- Token v0.4: `ink-900 #1A1A19`, `ink-800 #262624`, `stone-500 #6B6B66`, `stone-300 #B3B3AE`, `stone-200 #E7E7E3`, `stone-100 #F4F4F1`, `brand-50 #E3F8F2`, `brand-500 #02D6A6`, `brand-700 #017057`; radius 6/8/16/20/24/32; `--shadow-float` di hero slider.
- Tipografi: DM Sans 400–700, `display` 64, `h2` 44; highlight heading lewat `<em>` berwarna accent.
- Urutan section & node Figma: Hero `1:25` · Kolaborasi `1:67` · Tentang `1:75` · Kegiatan `1:98` · Webinar `1:140` · Pengurus `1:215` · CTA `1:239` · FAQ `1:249` · Footer `1:273`.
- Detail lengkap v0.4: lihat riwayat git file ini (commit sebelum 2026-12-01).
