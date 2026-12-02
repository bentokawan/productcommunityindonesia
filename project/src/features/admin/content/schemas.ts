import { z } from "zod";

export const PARTNER_KINDS = ["partner", "speaker_company"] as const;
export type PartnerKind = (typeof PARTNER_KINDS)[number];

export const PARTNER_KIND_LABELS: Record<PartnerKind, string> = {
  partner: "Kolaborasi",
  speaker_company: "Praktisi yang sharing",
};

const optionalTrimmedString = (max: number, label: string) =>
  z
    .preprocess(
      (v) => (typeof v === "string" && v.trim() === "" ? null : v),
      z.string().trim().max(max, `${label} maksimal ${max} karakter.`).nullable(),
    )
    .optional()
    .default(null);

export const activitySchema = z
  .object({
    id: z.string().uuid().optional(),
    emoji: optionalTrimmedString(8, "Emoji"),
    title: z
      .string()
      .trim()
      .min(1, "Judul wajib diisi.")
      .max(60, "Maksimal 60 karakter."),
    description: z
      .string()
      .trim()
      .min(1, "Deskripsi wajib diisi.")
      .max(200, "Maksimal 200 karakter."),
    image_path: z
      .preprocess(
        (v) => (typeof v === "string" && v.trim() === "" ? null : v),
        z
          .string()
          .trim()
          .max(300, "Path gambar maksimal 300 karakter.")
          .refine(
            (p) => !p.startsWith("/") && !p.includes(".."),
            "Path gambar tidak valid.",
          )
          .nullable(),
      )
      .optional()
      .default(null),
    image_caption: optionalTrimmedString(60, "Caption foto"),
    has_new_image: z
      .preprocess((v) => v === "true" || v === true, z.boolean())
      .optional()
      .default(false),
    is_published: z.preprocess(
      (v) => v === "on" || v === "true" || v === true,
      z.boolean(),
    ),
  })
  .superRefine((data, ctx) => {
    const hasEmoji = Boolean(data.emoji && data.emoji.trim().length > 0);
    const hasImage =
      Boolean(data.image_path && data.image_path.trim().length > 0) ||
      data.has_new_image;
    if (!hasEmoji && !hasImage) {
      ctx.addIssue({
        code: "custom",
        path: ["emoji"],
        message: "Isi emoji atau unggah foto kegiatan (minimal salah satu).",
      });
    }
  });

export const partnerSchema = z.object({
  id: z.string().uuid().optional(),
  kind: z.enum(PARTNER_KINDS).default("partner"),
  name: z
    .string()
    .trim()
    .min(1, "Nama partner wajib diisi.")
    .max(60, "Maksimal 60 karakter."),
  url: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? null : v),
    z
      .string()
      .trim()
      .regex(/^https:\/\//, "URL harus diawali https://.")
      .nullable(),
  ),
});

export const eventCategorySchema = z.object({
  id: z.string().uuid().optional(),
  name: z
    .string()
    .trim()
    .min(1, "Nama kategori wajib diisi.")
    .max(40, "Maksimal 40 karakter."),
  slug: z
    .string()
    .trim()
    .min(1, "Slug wajib diisi.")
    .max(40, "Maksimal 40 karakter.")
    .regex(
      /^[a-z0-9]+(-[a-z0-9]+)*$/,
      "Slug hanya boleh huruf kecil, angka, dan tanda hubung.",
    ),
});
