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
import { nextSortOrder, swapSortOrder } from "@/features/admin/ui/sort";
import { removeImage, uploadImage } from "@/features/admin/ui/storage";
import {
  parseList,
  parseObjectList,
} from "@/features/admin/ui/form/parse-list";
import {
  bundleSchema,
  resolveTemplateSlug,
  templateSchema,
} from "@/features/admin/templates/schema";

const CHILD_LABELS: Record<string, string> = {
  sections: "Isi template",
  faqs: "FAQ template",
  benefits: "Manfaat",
  audiences: "Audiens",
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

function revalidateTemplateTags(slugs: (string | null | undefined)[] = []) {
  revalidateTag("templates", "max");
  revalidateTag("template_sections", "max");
  revalidateTag("template_bundles", "max");
  revalidateTag("faqs", "max");
  revalidatePath("/admin/templates");
  revalidatePath("/admin/template-bundles");
  revalidatePath("/");
  revalidatePath("/template");
  for (const slug of slugs) {
    if (slug) revalidatePath(`/template/${slug}`);
  }
}

export async function saveTemplate(formData: FormData): Promise<ActionResult> {
  await requireStaff();

  const benefitsRes = parseList(formData, "benefits", {
    max: 8,
    itemMax: 120,
    label: "Manfaat",
  });
  const audiencesRes = parseList(formData, "audiences", {
    max: 8,
    itemMax: 40,
    label: "Audiens",
  });
  const sectionsRes = parseObjectList<Record<string, unknown>>(
    formData,
    "sections",
    {
      max: 20,
      label: "Isi template",
      isEmpty: (item) =>
        !String(item.title ?? "").trim() &&
        !String(item.description ?? "").trim(),
    },
  );
  const faqsRes = parseObjectList<Record<string, unknown>>(formData, "faqs", {
    max: 20,
    label: "FAQ template",
    isEmpty: (item) =>
      !String(item.question ?? "").trim() && !String(item.answer ?? "").trim(),
  });

  const listErrors: Record<string, string> = {};
  if (!benefitsRes.ok) listErrors.benefits = benefitsRes.error;
  if (!audiencesRes.ok) listErrors.audiences = audiencesRes.error;
  if (!sectionsRes.ok) listErrors.sections = sectionsRes.error;
  if (!faqsRes.ok) listErrors.faqs = faqsRes.error;

  const rawSlugInput = String(formData.get("slug") ?? "").trim();
  const slugEditedRaw = formData.get("slug_edited");
  const slugEdited =
    slugEditedRaw === null
      ? Boolean(rawSlugInput)
      : slugEditedRaw === "1" || slugEditedRaw === "true";
  const rawFormats = formData.getAll("formats").map((v) => String(v));

  const parsed = templateSchema.safeParse({
    id: formData.get("id") || undefined,
    title: formData.get("title"),
    slug: rawSlugInput,
    stage: formData.get("stage"),
    summary: formData.get("summary"),
    description: formData.get("description"),
    price_idr: formData.get("price_idr"),
    formats: rawFormats,
    contents_label: formData.get("contents_label"),
    license_label: formData.get("license_label"),
    last_updated_on: formData.get("last_updated_on"),
    purchase_url: formData.get("purchase_url"),
    benefits: benefitsRes.ok ? benefitsRes.items : [],
    audiences: audiencesRes.ok ? audiencesRes.items : [],
    sections: sectionsRes.ok ? sectionsRes.items : [],
    faqs: faqsRes.ok ? faqsRes.items : [],
    is_published: formData.get("is_published"),
    is_featured: formData.get("is_featured"),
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

  const { id, sections, faqs, ...rest } = parsed.data;
  const supabase = await createServerAuthClient();

  let oldCoverPath: string | null = null;
  let oldSlug: string | null = null;
  if (id) {
    const { data: existing } = await supabase
      .from("templates")
      .select("cover_path, slug")
      .eq("id", id)
      .maybeSingle();
    oldCoverPath = existing?.cover_path ?? null;
    oldSlug = existing?.slug ?? null;
  }

  // Ensure slug uniqueness (auto-suffix when slug was left blank; conflict error when explicit)
  const { data: slugRows, error: slugErr } = await supabase
    .from("templates")
    .select("id, slug");
  if (slugErr) return fail(slugErr);

  const otherSlugs = (slugRows ?? [])
    .filter((row) => row.id !== id)
    .map((row) => row.slug);

  const slugResolution = resolveTemplateSlug({
    slug: rest.slug,
    rawSlugInput,
    slugEdited,
    existingSlugs: otherSlugs,
  });
  if (!slugResolution.ok) {
    return {
      ok: false,
      code: "conflict",
      message: slugResolution.message,
      fieldErrors: { slug: slugResolution.message },
    };
  }
  const resolvedSlug = slugResolution.slug;

  const coverFile = formData.get("cover");
  const hasCoverFile = coverFile instanceof File && coverFile.size > 0;
  const removeCover = formData.get("remove_cover") === "true";

  let uploadedCoverPath: string | null = null;
  let nextCoverPath: string | null = removeCover ? null : oldCoverPath;

  if (hasCoverFile) {
    const uploaded = await uploadImage(coverFile, "templates");
    if (!uploaded.ok) {
      return {
        ok: false,
        code: "invalid",
        message: uploaded.message,
        fieldErrors: { cover: uploaded.message },
      };
    }
    uploadedCoverPath = uploaded.path;
    nextCoverPath = uploaded.path;
  }

  const payload = {
    ...rest,
    slug: resolvedSlug,
    cover_path: nextCoverPath,
  };

  let templateId = id ?? "";
  if (id) {
    const { error } = await supabase
      .from("templates")
      .update(payload)
      .eq("id", id);
    if (error) {
      if (uploadedCoverPath) await removeImage(uploadedCoverPath);
      return fail(error);
    }
  } else {
    const sortOrder = await nextSortOrder(supabase, "templates");
    const { data: inserted, error } = await supabase
      .from("templates")
      .insert({
        ...payload,
        sort_order: sortOrder,
      })
      .select("id")
      .single();
    if (error || !inserted) {
      if (uploadedCoverPath) await removeImage(uploadedCoverPath);
      return fail(error ?? { message: "Gagal membuat template." });
    }
    templateId = inserted.id;
  }

  // Replace template_sections
  if (id) {
    const { error: delErr } = await supabase
      .from("template_sections")
      .delete()
      .eq("template_id", templateId);
    if (delErr) return fail(delErr);
  }
  if (sections.length > 0) {
    const { error: insErr } = await supabase.from("template_sections").insert(
      sections.map((section, idx) => ({
        template_id: templateId,
        title: section.title,
        description: section.description,
        sort_order: idx,
      })),
    );
    if (insErr) return fail(insErr);
  }

  // Replace template-scoped faqs
  if (id) {
    const { error: delErr } = await supabase
      .from("faqs")
      .delete()
      .eq("template_id", templateId);
    if (delErr) return fail(delErr);
  }
  if (faqs.length > 0) {
    const { error: insErr } = await supabase.from("faqs").insert(
      faqs.map((faq, idx) => ({
        template_id: templateId,
        event_id: null,
        question: faq.question,
        answer: faq.answer,
        is_published: faq.is_published,
        sort_order: idx,
      })),
    );
    if (insErr) return fail(insErr);
  }

  if (oldCoverPath && oldCoverPath !== nextCoverPath) {
    await removeImage(oldCoverPath);
  }

  revalidateTemplateTags([oldSlug, resolvedSlug]);
  redirect("/admin/templates");
}

export async function toggleTemplatePublished(
  id: string,
  isPublished: boolean,
): Promise<ActionResult> {
  await requireStaff();
  const supabase = await createServerAuthClient();
  const { data, error } = await supabase
    .from("templates")
    .update({ is_published: isPublished })
    .eq("id", id)
    .select("slug")
    .maybeSingle();
  if (error) return fail(error);
  revalidateTemplateTags([data?.slug]);
  return { ok: true };
}

export async function toggleTemplateFeatured(
  id: string,
  isFeatured: boolean,
): Promise<ActionResult> {
  await requireStaff();
  const supabase = await createServerAuthClient();
  const { data, error } = await supabase
    .from("templates")
    .update({ is_featured: isFeatured })
    .eq("id", id)
    .select("slug")
    .maybeSingle();
  if (error) return fail(error);
  revalidateTemplateTags([data?.slug]);
  return { ok: true };
}

export async function moveTemplate(
  id: string,
  direction: "up" | "down",
): Promise<ActionResult> {
  await requireStaff();
  const supabase = await createServerAuthClient();
  const res = await swapSortOrder(supabase, "templates", id, direction);
  if (!res.ok) return res;
  revalidateTemplateTags();
  return { ok: true };
}

export async function removeTemplate(id: string): Promise<ActionResult> {
  await requireStaff();
  const supabase = await createServerAuthClient();
  const { data: existing } = await supabase
    .from("templates")
    .select("cover_path, slug")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("templates").delete().eq("id", id);
  if (error) return fail(error);

  await removeImage(existing?.cover_path);
  revalidateTemplateTags([existing?.slug]);
  return { ok: true };
}

export async function saveBundle(formData: FormData): Promise<ActionResult> {
  await requireStaff();
  const parsed = bundleSchema.safeParse({
    id: formData.get("id") || undefined,
    eyebrow: formData.get("eyebrow"),
    title: formData.get("title"),
    description: formData.get("description"),
    price_idr: formData.get("price_idr"),
    price_original_idr: formData.get("price_original_idr"),
    purchase_url: formData.get("purchase_url"),
    is_published: formData.get("is_published"),
  });
  if (!parsed.success) return fromZod(parsed.error);

  const { id, ...values } = parsed.data;
  const supabase = await createServerAuthClient();

  const { error } = id
    ? await supabase.from("template_bundles").update(values).eq("id", id)
    : await supabase.from("template_bundles").insert({
        ...values,
        sort_order: await nextSortOrder(supabase, "template_bundles"),
      });

  if (error) return fail(error);
  revalidateTemplateTags();
  return { ok: true };
}

export async function removeBundle(id: string): Promise<ActionResult> {
  await requireStaff();
  const supabase = await createServerAuthClient();
  const { error } = await supabase
    .from("template_bundles")
    .delete()
    .eq("id", id);
  if (error) return fail(error);
  revalidateTemplateTags();
  return { ok: true };
}

export async function moveBundle(
  id: string,
  direction: "up" | "down",
): Promise<ActionResult> {
  await requireStaff();
  const supabase = await createServerAuthClient();
  const res = await swapSortOrder(supabase, "template_bundles", id, direction);
  if (!res.ok) return res;
  revalidateTemplateTags();
  return { ok: true };
}
