import { z } from "zod";

const WIB_LOCAL_REGEX =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/;

export function isValidWibLocal(localValue: string): boolean {
  const match = WIB_LOCAL_REGEX.exec(localValue.trim());
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = match[6] ? Number(match[6]) : 0;

  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  if (hour < 0 || hour > 23) return false;
  if (minute < 0 || minute > 59) return false;
  if (second < 0 || second > 59) return false;

  const check = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
  return (
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === month - 1 &&
    check.getUTCDate() === day &&
    check.getUTCHours() === hour &&
    check.getUTCMinutes() === minute &&
    check.getUTCSeconds() === second
  );
}

export function wibLocalToIso(localValue: string): string {
  const trimmed = localValue.trim();
  if (!isValidWibLocal(trimmed)) {
    throw new Error("Format jadwal WIB tidak valid.");
  }
  const normalized =
    trimmed.length === 16 ? `${trimmed}:00+07:00` : `${trimmed}+07:00`;
  return new Date(normalized).toISOString();
}

export function isoToWibLocal(isoValue: string): string {
  const date = new Date(isoValue);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const get = (type: string) =>
    parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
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

export const eventSpeakerSchema = z.object({
  kind: z.enum(["speaker", "mentor"]).default("speaker"),
  name: z
    .string()
    .trim()
    .min(1, "Nama pembicara wajib diisi.")
    .max(80, "Nama pembicara maksimal 80 karakter."),
  role_title: z
    .string()
    .trim()
    .min(1, "Peran & perusahaan pembicara wajib diisi.")
    .max(120, "Peran pembicara maksimal 120 karakter."),
  photo_path: optionalTrimmedString(300).refine(
    (v) => v === null || (!v.startsWith("/") && !v.includes("..")),
    "Path foto pembicara tidak valid.",
  ),
  upload_key: z.string().trim().max(80).optional(),
});

export const eventAgendaItemSchema = z.object({
  tag: optionalTrimmedString(20),
  title: z
    .string()
    .trim()
    .min(1, "Judul topik agenda wajib diisi.")
    .max(120, "Judul topik maksimal 120 karakter."),
  description: optionalTrimmedString(240),
});

export const eventSessionSchema = z.object({
  stage: optionalInt("Tahap").refine(
    (v) => v === null || (v >= 1 && v <= 5),
    "Tahap harus antara 1 sampai 5.",
  ),
  starts_at_local: z
    .string()
    .trim()
    .min(1, "Jadwal sesi wajib diisi.")
    .refine(isValidWibLocal, "Format jadwal sesi WIB tidak valid."),
  title: z
    .string()
    .trim()
    .min(1, "Judul sesi wajib diisi.")
    .max(120, "Judul sesi maksimal 120 karakter."),
  description: optionalTrimmedString(240),
});

export type EventSpeakerInput = z.infer<typeof eventSpeakerSchema>;
export type EventAgendaItemInput = z.infer<typeof eventAgendaItemSchema>;
export type EventSessionInput = z.infer<typeof eventSessionSchema>;

const baseEventSchema = z.object({
  id: z.string().uuid().optional(),
  layout: z.enum(["single", "multi_session"]).default("single"),
  title: z
    .string()
    .trim()
    .min(1, "Judul webinar wajib diisi.")
    .max(140, "Maksimal 140 karakter."),
  slug: z
    .string()
    .trim()
    .min(1, "Slug wajib diisi.")
    .max(120, "Maksimal 120 karakter.")
    .regex(
      /^[a-z0-9]+(-[a-z0-9]+)*$/,
      "Slug hanya boleh huruf kecil, angka, dan tanda hubung.",
    ),
  category_id: z.string().uuid("Pilih kategori webinar."),
  edition_label: z
    .string()
    .trim()
    .min(1, "Label edisi wajib diisi.")
    .max(40, "Maksimal 40 karakter."),
  speakers: z
    .preprocess(
      (v) => (v === null || v === undefined ? "" : v),
      z.string().trim().max(200, "Maksimal 200 karakter."),
    )
    .default(""),
  starts_at_local: z
    .string()
    .trim()
    .min(1, "Jadwal mulai wajib diisi.")
    .refine(isValidWibLocal, "Format jadwal WIB tidak valid (YYYY-MM-DDTHH:mm)."),
  instagram_url: optionalTrimmedString(500).refine(
    (v) => v === null || v.startsWith("https://www.instagram.com/"),
    "URL harus diawali https://www.instagram.com/",
  ),
  is_published: z.preprocess(
    (v) => v === "on" || v === "true" || v === true,
    z.boolean(),
  ),
  summary: optionalTrimmedString(240),
  description: optionalTrimmedString(1500),
  format_label: optionalTrimmedString(60),
  duration_label: optionalTrimmedString(60),
  partner_id: z.preprocess(
    (v) => {
      if (v === null || v === undefined) return null;
      if (typeof v !== "string") return v;
      const trimmed = v.trim();
      return trimmed.length === 0 ? null : trimmed;
    },
    z.string().uuid("Pilih partner yang valid.").nullable(),
  ),
  price_idr: nonNegativeInt(0, "Harga"),
  price_original_idr: optionalInt("Harga coret"),
  price_note: optionalTrimmedString(200),
  payment_note: optionalTrimmedString(200),
  capacity: optionalInt("Kuota peserta").refine(
    (v) => v === null || v > 0,
    "Kuota peserta harus lebih dari 0.",
  ),
  participant_count: nonNegativeInt(0, "Jumlah peserta"),
  registration_url: optionalTrimmedString(500).refine(
    (v) => v === null || v.startsWith("https://"),
    "URL pendaftaran harus diawali https://",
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
        .min(1, "Butir target peserta tidak boleh kosong.")
        .max(40, "Setiap butir target peserta maksimal 40 karakter."),
    )
    .max(8, "Target peserta maksimal 8 butir.")
    .default([]),
  event_speakers: z
    .array(eventSpeakerSchema)
    .max(20, "Pembicara maksimal 20 orang.")
    .default([]),
  event_agenda_items: z
    .array(eventAgendaItemSchema)
    .max(20, "Agenda maksimal 20 butir.")
    .default([]),
  event_sessions: z
    .array(eventSessionSchema)
    .max(20, "Kurikulum maksimal 20 sesi.")
    .default([]),
});

export const eventSchema = baseEventSchema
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

    if (data.capacity !== null && data.participant_count > data.capacity) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["participant_count"],
        message: "Jumlah peserta tidak boleh melebihi kuota.",
      });
    }

    const fallbackSpeakers = data.event_speakers
      .map((s) => s.name.trim())
      .filter(Boolean)
      .join(", ")
      .slice(0, 200);
    if (!data.speakers && !fallbackSpeakers) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["speakers"],
        message: "Nama pembicara wajib diisi atau tambahkan di tab Pembicara.",
      });
    }
  })
  .transform((data) => {
    const fallbackSpeakers = data.event_speakers
      .map((s) => s.name.trim())
      .filter(Boolean)
      .join(", ")
      .slice(0, 200);

    const normalizedSpeakers =
      data.layout === "single"
        ? data.event_speakers.map((s) => ({ ...s, kind: "speaker" as const }))
        : data.event_speakers;

    const normalizedSessions =
      data.layout === "single" ? [] : data.event_sessions;

    return {
      ...data,
      speakers: data.speakers || fallbackSpeakers,
      event_speakers: normalizedSpeakers,
      event_sessions: normalizedSessions,
    };
  });
