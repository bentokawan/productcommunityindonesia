"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import type { ZodError } from "zod";
import { requireStaff } from "@/lib/auth/session";
import { createServerAuthClient } from "@/lib/supabase/server-auth";
import {
  fail,
  fromZod,
  type ActionResult,
} from "@/features/admin/ui/action-result";
import { publishToggleSchema } from "@/features/admin/ui/publish";
import { removeImage, uploadImage } from "@/features/admin/ui/storage";
import {
  parseList,
  parseObjectList,
} from "@/features/admin/ui/form/parse-list";
import { eventSchema, wibLocalToIso } from "@/features/admin/events/schema";

const CHILD_LABELS: Record<string, string> = {
  event_speakers: "Pembicara",
  event_agenda_items: "Topik agenda",
  event_sessions: "Sesi kurikulum",
  benefits: "Manfaat",
  audiences: "Target peserta",
};

function collectZodFieldErrors(error: ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key !== "string" || fieldErrors[key]) continue;
    const second = issue.path[1];
    if (typeof second === "number" && CHILD_LABELS[key]) {
      fieldErrors[key] = `${CHILD_LABELS[key]} ${second + 1}: ${issue.message}`;
    } else {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}

function revalidateEventTags(slugs: (string | null | undefined)[] = []) {
  revalidateTag("events", "max");
  revalidateTag("event_speakers", "max");
  revalidateTag("event_agenda_items", "max");
  revalidateTag("event_sessions", "max");
  revalidatePath("/admin/events");
  revalidatePath("/webinar");
  for (const slug of slugs) {
    if (slug) revalidatePath(`/webinar/${slug}`);
  }
}

export async function saveEvent(formData: FormData): Promise<ActionResult> {
  await requireStaff();

  const benefitsRes = parseList(formData, "benefits", {
    max: 8,
    itemMax: 120,
    label: "Manfaat",
  });
  const audiencesRes = parseList(formData, "audiences", {
    max: 8,
    itemMax: 40,
    label: "Target peserta",
  });
  const speakersRes = parseObjectList<Record<string, unknown>>(
    formData,
    "event_speakers",
    {
      max: 20,
      label: "Pembicara",
      isEmpty: (item) =>
        !String(item.name ?? "").trim() &&
        !String(item.role_title ?? "").trim() &&
        !String(item.photo_path ?? "").trim(),
    },
  );
  const agendaRes = parseObjectList<Record<string, unknown>>(
    formData,
    "event_agenda_items",
    {
      max: 20,
      label: "Agenda",
    },
  );
  const sessionsRes = parseObjectList<Record<string, unknown>>(
    formData,
    "event_sessions",
    {
      max: 20,
      label: "Kurikulum",
      isEmpty: (item) =>
        !String(item.title ?? "").trim() &&
        !String(item.starts_at_local ?? "").trim() &&
        !String(item.description ?? "").trim(),
    },
  );

  const listErrors: Record<string, string> = {};
  if (!benefitsRes.ok) listErrors.benefits = benefitsRes.error;
  if (!audiencesRes.ok) listErrors.audiences = audiencesRes.error;
  if (!speakersRes.ok) listErrors.event_speakers = speakersRes.error;
  if (!agendaRes.ok) listErrors.event_agenda_items = agendaRes.error;
  if (!sessionsRes.ok) listErrors.event_sessions = sessionsRes.error;

  const parsed = eventSchema.safeParse({
    id: formData.get("id") || undefined,
    layout: formData.get("layout") || "single",
    title: formData.get("title"),
    slug: formData.get("slug"),
    category_id: formData.get("category_id"),
    edition_label: formData.get("edition_label"),
    speakers: formData.get("speakers"),
    starts_at_local: formData.get("starts_at_local"),
    instagram_url: formData.get("instagram_url"),
    is_published: formData.get("is_published"),
    summary: formData.get("summary"),
    description: formData.get("description"),
    format_label: formData.get("format_label"),
    duration_label: formData.get("duration_label"),
    partner_id: formData.get("partner_id"),
    price_idr: formData.get("price_idr"),
    price_original_idr: formData.get("price_original_idr"),
    price_note: formData.get("price_note"),
    payment_note: formData.get("payment_note"),
    capacity: formData.get("capacity"),
    participant_count: formData.get("participant_count"),
    registration_url: formData.get("registration_url"),
    benefits: benefitsRes.ok ? benefitsRes.items : [],
    audiences: audiencesRes.ok ? audiencesRes.items : [],
    event_speakers: speakersRes.ok ? speakersRes.items : [],
    event_agenda_items: agendaRes.ok ? agendaRes.items : [],
    event_sessions: sessionsRes.ok ? sessionsRes.items : [],
  });

  if (!parsed.success || Object.keys(listErrors).length > 0) {
    const fieldErrors = {
      ...(parsed.success ? {} : collectZodFieldErrors(parsed.error)),
      ...listErrors,
    };
    return {
      ok: false,
      code: "invalid",
      message: "Periksa kembali isian yang ditandai merah.",
      fieldErrors,
    };
  }

  const {
    id,
    starts_at_local,
    event_speakers,
    event_agenda_items,
    event_sessions,
    ...rest
  } = parsed.data;

  const starts_at = wibLocalToIso(starts_at_local);
  const supabase = await createServerAuthClient();

  const posterFile = formData.get("poster");
  const hasPosterFile = posterFile instanceof File && posterFile.size > 0;

  let oldPosterPath: string | null = null;
  let oldSlug: string | null = null;
  let oldSpeakerPaths: string[] = [];

  if (id) {
    const { data: existing } = await supabase
      .from("events")
      .select("poster_path, slug, event_speakers(photo_path)")
      .eq("id", id)
      .maybeSingle();
    oldPosterPath = existing?.poster_path ?? null;
    oldSlug = existing?.slug ?? null;
    const rawSpeakers = existing?.event_speakers;
    if (Array.isArray(rawSpeakers)) {
      oldSpeakerPaths = rawSpeakers
        .map((s) => s.photo_path)
        .filter((p): p is string => Boolean(p));
    }
  } else if (!hasPosterFile) {
    return {
      ok: false,
      code: "invalid",
      message: "Poster webinar wajib diunggah.",
      fieldErrors: { poster: "Poster webinar wajib diunggah." },
    };
  }

  const uploadedPaths: string[] = [];
  const cleanupUploads = async () => {
    for (const path of uploadedPaths) {
      await removeImage(path);
    }
  };

  let nextPosterPath = oldPosterPath ?? "";
  if (hasPosterFile) {
    const uploaded = await uploadImage(posterFile, "events");
    if (!uploaded.ok) {
      return {
        ok: false,
        code: "invalid",
        message: uploaded.message,
        fieldErrors: { poster: uploaded.message },
      };
    }
    nextPosterPath = uploaded.path;
    uploadedPaths.push(uploaded.path);
  }

  const resolvedSpeakers: {
    kind: "speaker" | "mentor";
    name: string;
    role_title: string;
    photo_path: string | null;
    sort_order: number;
  }[] = [];

  for (let i = 0; i < event_speakers.length; i++) {
    const sp = event_speakers[i];
    if (!sp) continue;
    let photoPath = sp.photo_path;
    if (sp.upload_key) {
      const spFile = formData.get(sp.upload_key);
      if (spFile instanceof File && spFile.size > 0) {
        const uploaded = await uploadImage(spFile, "speakers");
        if (!uploaded.ok) {
          await cleanupUploads();
          return {
            ok: false,
            code: "invalid",
            message: `Foto pembicara ${i + 1}: ${uploaded.message}`,
            fieldErrors: {
              event_speakers: `Foto pembicara ${i + 1}: ${uploaded.message}`,
            },
          };
        }
        photoPath = uploaded.path;
        uploadedPaths.push(uploaded.path);
      }
    }
    resolvedSpeakers.push({
      kind: sp.kind,
      name: sp.name,
      role_title: sp.role_title,
      photo_path: photoPath,
      sort_order: i,
    });
  }

  const payload = {
    ...rest,
    starts_at,
    poster_path: nextPosterPath,
  };

  let eventId = id ?? "";
  if (id) {
    const { error } = await supabase
      .from("events")
      .update(payload)
      .eq("id", id);
    if (error) {
      await cleanupUploads();
      return fail(error);
    }
  } else {
    const { data: inserted, error } = await supabase
      .from("events")
      .insert(payload)
      .select("id")
      .single();
    if (error || !inserted) {
      await cleanupUploads();
      return fail(error ?? { message: "Gagal membuat webinar." });
    }
    eventId = inserted.id;
  }

  // Replace event_speakers
  if (id) {
    const { error: delErr } = await supabase
      .from("event_speakers")
      .delete()
      .eq("event_id", eventId);
    if (delErr) return fail(delErr);
  }
  if (resolvedSpeakers.length > 0) {
    const { error: insErr } = await supabase.from("event_speakers").insert(
      resolvedSpeakers.map((sp) => ({
        event_id: eventId,
        ...sp,
      })),
    );
    if (insErr) return fail(insErr);
  }

  // Replace event_agenda_items
  if (id) {
    const { error: delErr } = await supabase
      .from("event_agenda_items")
      .delete()
      .eq("event_id", eventId);
    if (delErr) return fail(delErr);
  }
  if (event_agenda_items.length > 0) {
    const { error: insErr } = await supabase.from("event_agenda_items").insert(
      event_agenda_items.map((item, idx) => ({
        event_id: eventId,
        tag: item.tag,
        title: item.title,
        description: item.description,
        sort_order: idx,
      })),
    );
    if (insErr) return fail(insErr);
  }

  // Replace event_sessions
  if (id) {
    const { error: delErr } = await supabase
      .from("event_sessions")
      .delete()
      .eq("event_id", eventId);
    if (delErr) return fail(delErr);
  }
  if (event_sessions.length > 0) {
    const { error: insErr } = await supabase.from("event_sessions").insert(
      event_sessions.map((session, idx) => ({
        event_id: eventId,
        stage: session.stage,
        starts_at: wibLocalToIso(session.starts_at_local),
        title: session.title,
        description: session.description,
        sort_order: idx,
      })),
    );
    if (insErr) return fail(insErr);
  }

  // Clean up replaced images
  if (hasPosterFile && oldPosterPath && oldPosterPath !== nextPosterPath) {
    await removeImage(oldPosterPath);
  }
  const activeSpeakerPaths = new Set(
    resolvedSpeakers
      .map((s) => s.photo_path)
      .filter((p): p is string => Boolean(p)),
  );
  for (const oldPath of oldSpeakerPaths) {
    if (!activeSpeakerPaths.has(oldPath)) {
      await removeImage(oldPath);
    }
  }

  revalidateEventTags([oldSlug, rest.slug]);
  redirect("/admin/events");
}

export async function removeEvent(id: string): Promise<ActionResult> {
  await requireStaff();
  const supabase = await createServerAuthClient();
  const { data: existing } = await supabase
    .from("events")
    .select("poster_path, slug, event_speakers(photo_path)")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) return fail(error);

  await removeImage(existing?.poster_path);
  const rawSpeakers = existing?.event_speakers;
  if (Array.isArray(rawSpeakers)) {
    for (const sp of rawSpeakers) {
      if (sp.photo_path) await removeImage(sp.photo_path);
    }
  }

  revalidateEventTags([existing?.slug]);
  return { ok: true };
}

export async function setEventPublished(
  id: string,
  isPublished: boolean,
): Promise<ActionResult> {
  await requireStaff();
  const parsed = publishToggleSchema.safeParse({ id, isPublished });
  if (!parsed.success) return fromZod(parsed.error);

  const supabase = await createServerAuthClient();
  const { data, error } = await supabase
    .from("events")
    .update({ is_published: parsed.data.isPublished })
    .eq("id", parsed.data.id)
    .select("slug")
    .maybeSingle();
  if (error) return fail(error);

  revalidateEventTags([data?.slug]);
  revalidatePath("/");
  return { ok: true };
}
