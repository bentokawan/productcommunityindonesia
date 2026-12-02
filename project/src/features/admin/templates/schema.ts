import { z } from "zod";

export const TEMPLATE_FORMAT_VALUES = [
  "notion",
  "google_docs",
  "google_sheets",
  "figma",
  "figjam",
] as const;

export type TemplateFormatValue = (typeof TEMPLATE_FORMAT_VALUES)[number];

export const TEMPLATE_FORMAT_LABELS: Record<TemplateFormatValue, string> = {
  notion: "Notion",
  google_docs: "Google Docs",
  google_sheets: "Google Sheets",
  figma: "Figma",
  figjam: "FigJam",
};

const SLUG_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

export function toTemplateSlug(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

export function ensureUniqueSlug(
  baseSlug: string,
  existingSlugs: Iterable<string>,
): string {
  const taken = new Set(existingSlugs);
  const normalized = baseSlug.slice(0, 80).replace(/-+$/g, "") || "template";
  if (!taken.has(normalized)) return normalized;

  let suffix = 2;
  while (true) {
    const tail = `-${suffix}`;
    const prefix = normalized
      .slice(0, Math.max(1, 80 - tail.length))
      .replace(/-+$/g, "");
    const candidate = `${prefix}${tail}`;
    if (!taken.has(candidate)) return candidate;
    suffix++;
  }
}

export function resolveTemplateSlug(params: {
  slug: string;
  rawSlugInput: string;
  slugEdited: boolean;
  existingSlugs: Iterable<string>;
}): { ok: true; slug: string } | { ok: false; message: string } {
  const autoMode = !params.rawSlugInput.trim() || !params.slugEdited;
  if (autoMode) {
    return {
      ok: true,
      slug: ensureUniqueSlug(params.slug, params.existingSlugs),
    };
  }
  const taken = new Set(params.existingSlugs);
  if (taken.has(params.slug)) {
    return { ok: false, message: "Slug sudah dipakai template lain." };
  }
  return { ok: true, slug: params.slug };
}

export function isValidDateString(value: string): boolean {
  const match = DATE_REGEX.exec(value.trim());
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const check = new Date(Date.UTC(year, month - 1, day));
  return (
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === month - 1 &&
    check.getUTCDate() === day
  );
}

export function todayWibDate(): string {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (type: string) =>
    parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function optionalTrimmedString(max: number) {
  return z.preprocess(
    (v) => {
      if (v === null || v === undefined) return null;
      if (typeof v !== "string") return v;
      const trimmed = v.trim();
      return trimmed.length === 0 ? null : trimmed;
    },
    z
      .string()
      .max(max, `Maksimal ${max} karakter.`)
      .nullable(),
  );
}

function nonNegativeInt(defaultValue: number, label: string) {
  return z.preprocess(
    (v) => {
      if (v === null || v === undefined) return defaultValue;
      if (typeof v === "string") {
        const trimmed = v.trim();
        if (trimmed === "") return defaultValue;
        const parsed = Number(trimmed);
        return Number.isFinite(parsed) ? parsed : Number.NaN;
      }
      return v;
    },
    z
      .number({ message: `${label} harus berupa angka bulat.` })
      .int(`${label} harus berupa angka bulat.`)
      .min(0, `${label} tidak boleh negatif.`),
  );
}

function optionalInt(label: string) {
  return z.preprocess(
    (v) => {
      if (v === null || v === undefined) return null;
      if (typeof v === "string") {
        const trimmed = v.trim();
        if (trimmed === "") return null;
        const parsed = Number(trimmed);
        return Number.isFinite(parsed) ? parsed : Number.NaN;
      }
      return v;
    },
    z
      .number({ message: `${label} harus berupa angka bulat.` })
      .int(`${label} harus berupa angka bulat.`)
      .nullable(),
  );
}

function checkboxBoolean() {
  return z.preprocess(
    (v) => v === "on" || v === "true" || v === true,
    z.boolean(),
  );
}

function defaultTrueBoolean() {
  return z.preprocess(
    (v) =>
      v === undefined || v === null
        ? true
        : v === "on" || v === "true" || v === true,
    z.boolean(),
  );
}

export const templateSectionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Judul isi template wajib diisi.")
    .max(80, "Judul isi template maksimal 80 karakter."),
  description: optionalTrimmedString(200),
});

export const templateFaqSchema = z.object({
  question: z
    .string()
    .trim()
    .min(1, "Pertanyaan wajib diisi.")
    .max(160, "Pertanyaan maksimal 160 karakter."),
  answer: z
    .string()
    .trim()
    .min(1, "Jawaban wajib diisi.")
    .max(1000, "Jawaban maksimal 1000 karakter."),
  is_published: defaultTrueBoolean(),
});

export type TemplateSectionInput = z.infer<typeof templateSectionSchema>;
export type TemplateFaqInput = z.infer<typeof templateFaqSchema>;

const baseTemplateSchema = z.object({
  id: z.string().uuid().optional(),
  title: z
    .string()
    .trim()
    .min(1, "Judul template wajib diisi.")
    .max(80, "Maksimal 80 karakter."),
  slug: z.preprocess(
    (v) => (v === null || v === undefined ? "" : v),
    z.string().trim().max(80, "Slug maksimal 80 karakter."),
  ),
  stage: z.preprocess(
    (v) => {
      if (typeof v === "string") {
        const trimmed = v.trim();
        if (trimmed === "") return Number.NaN;
        const parsed = Number(trimmed);
        return Number.isFinite(parsed) ? parsed : Number.NaN;
      }
      return v;
    },
    z
      .number({ message: "Pilih tahap antara 1 sampai 5." })
      .int("Tahap harus berupa angka bulat 1 sampai 5.")
      .min(1, "Tahap harus antara 1 sampai 5.")
      .max(5, "Tahap harus antara 1 sampai 5."),
  ),
  summary: z
    .string()
    .trim()
    .min(1, "Ringkasan wajib diisi.")
    .max(160, "Maksimal 160 karakter."),
  description: optionalTrimmedString(400),
  price_idr: nonNegativeInt(0, "Harga"),
  formats: z.preprocess(
    (v) => {
      if (Array.isArray(v)) {
        return Array.from(new Set(v.map((item) => String(item).trim()).filter(Boolean)));
      }
      if (typeof v === "string" && v.trim()) {
        return [v.trim()];
      }
      return [];
    },
    z
      .array(
        z.enum(TEMPLATE_FORMAT_VALUES, {
          message: "Format template tidak valid.",
        }),
      )
      .min(1, "Pilih minimal 1 format template.")
      .max(4, "Pilih maksimal 4 format template."),
  ),
  contents_label: optionalTrimmedString(60),
  license_label: optionalTrimmedString(60),
  last_updated_on: z.preprocess(
    (v) => {
      if (v === null || v === undefined) return "";
      return typeof v === "string" ? v.trim() : v;
    },
    z
      .string()
      .refine(
        (val) => val === "" || isValidDateString(val),
        "Format tanggal pembaruan tidak valid (YYYY-MM-DD).",
      ),
  ),
  purchase_url: optionalTrimmedString(500).refine(
    (v) => v === null || v.startsWith("https://"),
    "URL pembelian harus diawali https://",
  ),
  benefits: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Butir manfaat tidak boleh kosong.")
        .max(120, "Setiap butir manfaat maksimal 120 karakter."),
    )
    .max(8, "Manfaat maksimal 8 butir.")
    .default([]),
  audiences: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Butir audiens tidak boleh kosong.")
        .max(40, "Setiap butir audiens maksimal 40 karakter."),
    )
    .max(8, "Audiens maksimal 8 butir.")
    .default([]),
  sections: z
    .array(templateSectionSchema)
    .max(20, "Isi template maksimal 20 bagian.")
    .default([]),
  faqs: z
    .array(templateFaqSchema)
    .max(20, "FAQ template maksimal 20 butir.")
    .default([]),
  is_published: checkboxBoolean(),
  is_featured: checkboxBoolean(),
});

export const templateSchema = baseTemplateSchema
  .superRefine((data, ctx) => {
    const resolvedSlug = data.slug ? data.slug : toTemplateSlug(data.title);
    if (!resolvedSlug) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["slug"],
        message: "Slug wajib diisi atau judul harus memuat huruf/angka.",
      });
      return;
    }
    if (!SLUG_REGEX.test(resolvedSlug)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["slug"],
        message: "Slug hanya boleh huruf kecil, angka, dan tanda hubung.",
      });
    }
  })
  .transform((data) => ({
    ...data,
    slug: data.slug ? data.slug : toTemplateSlug(data.title),
    last_updated_on: data.last_updated_on || todayWibDate(),
  }));

export type TemplateInput = z.infer<typeof templateSchema>;

export const bundleSchema = z
  .object({
    id: z.string().uuid().optional(),
    eyebrow: z
      .string()
      .trim()
      .min(1, "Label atas wajib diisi.")
      .max(60, "Maksimal 60 karakter."),
    title: z
      .string()
      .trim()
      .min(1, "Judul paket wajib diisi.")
      .max(100, "Maksimal 100 karakter."),
    description: z
      .string()
      .trim()
      .min(1, "Deskripsi paket wajib diisi.")
      .max(240, "Maksimal 240 karakter."),
    price_idr: nonNegativeInt(0, "Harga"),
    price_original_idr: optionalInt("Harga coret"),
    purchase_url: optionalTrimmedString(500).refine(
      (v) => v === null || v.startsWith("https://"),
      "URL pembelian harus diawali https://",
    ),
    is_published: checkboxBoolean(),
  })
  .superRefine((data, ctx) => {
    if (
      data.price_original_idr !== null &&
      data.price_original_idr <= data.price_idr
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["price_original_idr"],
        message: "Harga coret harus lebih besar dari harga aktif.",
      });
    }
  });

export type BundleInput = z.infer<typeof bundleSchema>;
