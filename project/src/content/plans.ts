export interface PlanTier {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  items: readonly string[];
  highlighted: boolean;
  ctaLabel: string;
  ctaTarget: "whatsapp" | "instagram";
}

export const PLANS_CONTENT = {
  eyebrow: "YANG KAMU DAPET",
  titlePrefix: "Mulai gratis, lanjut ",
  titleAccent: "sesuai kebutuhan.",
  description:
    "Gabung komunitas nggak dipungut biaya. Beberapa program dan kelas kolaborasi berbayar, infonya selalu diumumin di grup dan Instagram.",
  tiers: [
    {
      id: "komunitas",
      eyebrow: "KOMUNITAS",
      title: "Gratis",
      description:
        "Buat siapa aja yang tertarik sama dunia product, dari yang baru mulai sampai yang udah lama di industri.",
      items: [
        "Grup WhatsApp komunitas",
        "Sharing Session bareng praktisi",
        "Job Akses: info lowongan di bidang product",
        "Akses Belajar: materi dan resource",
        "Bagi-Bagi Project dan Forum Jual Beli",
      ],
      highlighted: false,
      ctaLabel: "Gabung Grup WhatsApp",
      ctaTarget: "whatsapp",
    },
    {
      id: "program",
      eyebrow: "PROGRAM & KELAS KOLABORASI",
      title: "Per program",
      description:
        "Kelas bareng partner, kayak Riung Class. Sebagian berbayar, harga dan detailnya diumumin tiap program.",
      items: [
        "Materi lebih dalam dan terstruktur",
        "Sesi live bareng praktisi",
        "Kelas kolaborasi bareng partner",
        "Info duluan di grup dan Instagram",
      ],
      highlighted: true,
      ctaLabel: "Pantau di Instagram",
      ctaTarget: "instagram",
    },
  ] satisfies readonly PlanTier[],
} as const;
