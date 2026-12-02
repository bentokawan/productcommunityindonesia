import { z } from "zod";

const httpsUrl = z
  .string()
  .trim()
  .max(500, "Maksimal 500 karakter.")
  .regex(/^https:\/\//, "URL harus diawali https://.");

const optionalHttpsUrl = z
  .preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? null : v),
    httpsUrl.nullable(),
  )
  .optional()
  .default(null);

export const siteLinksSchema = z.object({
  whatsapp_url: httpsUrl,
  admin_whatsapp_url: optionalHttpsUrl,
  instagram_url: httpsUrl,
  instagram_handle: z
    .string()
    .trim()
    .min(1, "Handle Instagram wajib diisi.")
    .max(100, "Maksimal 100 karakter."),
  linkedin_url: httpsUrl,
});

export type SiteLinksInput = z.infer<typeof siteLinksSchema>;
