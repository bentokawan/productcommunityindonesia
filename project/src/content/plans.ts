export interface PlanTier {
  id: string;
  badge: string;
  title: string;
  priceLabel: string;
  priceNote: string;
  description: string;
  items: readonly string[];
  highlighted: boolean;
  ctaLabel: string;
  ctaTarget: "whatsapp" | "webinar";
  secondaryLabel?: string;
  secondaryHref?: string;
}

export const PLANS_CONTENT = {
  eyebrow: "YANG KAMU DAPET",
  titlePrefix: "Mulai gratis, lanjut ",
  titleAccent: "sesuai kebutuhan.",
  description:
    "Gabung komunitasnya gratis. Kalau butuh belajar lebih dalam atau pakai template siap pakai, kamu bisa pilih sesuai kebutuhanmu.",
  tiers: [
    {
      id: "komunitas",
      badge: "GRATIS",
      title: "Komunitas PCI",
      priceLabel: "Rp0",
      priceNote: "Gratis selamanya",
      description:
        "Pintu masuk buat kenalan, diskusi harian, dan ikut kegiatan rutin bareng praktisi product Indonesia.",
      items: [
        "Grup WhatsApp utama & sub-grup (Job Akses, Akses Belajar, Bagi-Bagi Project, Forum Jual Beli)",
        "Sharing Session rutin bareng praktisi product lintas perusahaan",
        "Akses template gratis per tahap product development",
        "Info gathering offline dan kolaborasi komunitas",
      ],
      highlighted: false,
      ctaLabel: "Gabung Grup WhatsApp",
      ctaTarget: "whatsapp",
    },
    {
      id: "program",
      badge: "BAYAR PER PROGRAM",
      title: "Class, Workshop & Template",
      priceLabel: "Sesuai kebutuhan",
      priceNote: "Tanpa langganan",
      description:
        "Buat kamu yang mau belajar terstruktur bareng mentor atau langsung pakai template lengkap di kerjaan.",
      items: [
        "Workshop & Class multi-sesi dengan studi kasus nyata",
        "Template berbayar & bundle lengkap 5 tahap logo PCI",
        "Rekaman sesi, slide materi, dan e-certificate peserta",
        "Diskusi langsung dan feedback dari praktisi & mentor",
      ],
      highlighted: true,
      ctaLabel: "Lihat Webinar & Class",
      ctaTarget: "webinar",
      secondaryLabel: "Lihat Template",
      secondaryHref: "/template",
    },
  ] satisfies readonly PlanTier[],
} as const;
