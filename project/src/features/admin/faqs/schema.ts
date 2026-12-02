import { z } from "zod";

const optionalUuid = z
  .preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? null : v),
    z.string().uuid("Referensi tidak valid.").nullable(),
  )
  .optional()
  .default(null);

export const faqSchema = z
  .object({
    id: z.string().uuid().optional(),
    question: z
      .string()
      .trim()
      .min(1, "Pertanyaan wajib diisi.")
      .max(160, "Maksimal 160 karakter."),
    answer: z
      .string()
      .trim()
      .min(1, "Jawaban wajib diisi.")
      .max(1000, "Maksimal 1000 karakter."),
    is_published: z.preprocess(
      (v) => v === "on" || v === "true" || v === true,
      z.boolean(),
    ),
    event_id: optionalUuid,
    template_id: optionalUuid,
  })
  .superRefine((data, ctx) => {
    if (data.event_id && data.template_id) {
      ctx.addIssue({
        code: "custom",
        path: ["template_id"],
        message:
          "FAQ hanya boleh terhubung ke satu event atau satu template, bukan keduanya.",
      });
    }
  });

export type FaqInput = z.infer<typeof faqSchema>;
