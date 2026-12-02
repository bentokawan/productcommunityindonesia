import { z } from "zod";

export const SITE_STAT_SCOPES = ["home", "events", "templates"] as const;
export type SiteStatScope = (typeof SITE_STAT_SCOPES)[number];
export const MAX_STATS_PER_SCOPE = 4;

export const SITE_STAT_SCOPE_LABELS: Record<SiteStatScope, string> = {
  home: "Beranda",
  events: "Webinar",
  templates: "Template",
};

export const siteStatSchema = z.object({
  id: z.string().uuid().optional(),
  scope: z.enum(SITE_STAT_SCOPES).default("home"),
  value: z
    .string()
    .trim()
    .min(1, "Angka wajib diisi.")
    .max(8, "Maksimal 8 karakter."),
  label: z
    .string()
    .trim()
    .min(1, "Label wajib diisi.")
    .max(60, "Maksimal 60 karakter."),
});

export function validateStatScopeLimit(params: {
  scope: SiteStatScope;
  existing: ReadonlyArray<{ id: string; scope: string }>;
  editingId?: string;
}): { ok: true } | { ok: false; message: string } {
  const countInScope = params.existing.filter(
    (row) => row.scope === params.scope && row.id !== params.editingId,
  ).length;
  if (countInScope >= MAX_STATS_PER_SCOPE) {
    return {
      ok: false,
      message: `Statistik ${SITE_STAT_SCOPE_LABELS[params.scope]} maksimal ${MAX_STATS_PER_SCOPE} item.`,
    };
  }
  return { ok: true };
}

export const heroSlideSchema = z.object({
  id: z.string().uuid().optional(),
  alt: z
    .string()
    .trim()
    .min(1, "Teks alt wajib diisi.")
    .max(200, "Maksimal 200 karakter."),
  caption: z
    .string()
    .trim()
    .min(1, "Caption pendek wajib diisi.")
    .max(40, "Maksimal 40 karakter."),
  caption_long: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? null : v),
    z.string().trim().max(80, "Maksimal 80 karakter.").nullable(),
  ),
  is_published: z.preprocess(
    (v) => v === "on" || v === "true" || v === true,
    z.boolean(),
  ),
});

export const communityGroupSchema = z.object({
  id: z.string().uuid().optional(),
  name: z
    .string()
    .trim()
    .min(1, "Nama grup wajib diisi.")
    .max(60, "Maksimal 60 karakter."),
  description: z
    .string()
    .trim()
    .min(1, "Deskripsi wajib diisi.")
    .max(200, "Maksimal 200 karakter."),
  is_published: z.preprocess(
    (v) => v === "on" || v === "true" || v === true,
    z.boolean(),
  ),
});

export const teamMemberSchema = z.object({
  id: z.string().uuid().optional(),
  name: z
    .string()
    .trim()
    .min(1, "Nama wajib diisi.")
    .max(60, "Maksimal 60 karakter."),
  role: z
    .string()
    .trim()
    .min(1, "Peran wajib diisi.")
    .max(60, "Maksimal 60 karakter."),
  linkedin_url: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? null : v),
    z
      .string()
      .trim()
      .regex(/^https:\/\//, "URL harus diawali https://.")
      .nullable(),
  ),
  is_published: z.preprocess(
    (v) => v === "on" || v === "true" || v === true,
    z.boolean(),
  ),
});
