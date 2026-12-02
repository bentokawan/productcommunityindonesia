"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin, requireStaff } from "@/lib/auth/session";
import { createServerAuthClient } from "@/lib/supabase/server-auth";
import {
  fail,
  fromZod,
  type ActionResult,
} from "@/features/admin/ui/action-result";
import {
  nextSortOrder,
  swapSortOrder,
  swapSortOrderInRows,
} from "@/features/admin/ui/sort";
import { removeImage, uploadImage } from "@/features/admin/ui/storage";
import { publishToggleSchema } from "@/features/admin/ui/publish";
import {
  activitySchema,
  eventCategorySchema,
  partnerSchema,
} from "@/features/admin/content/schemas";

export async function saveActivity(formData: FormData): Promise<ActionResult> {
  await requireStaff();
  const rawId = formData.get("id");
  const id = typeof rawId === "string" && rawId.trim() !== "" ? rawId.trim() : undefined;
  const file = formData.get("image");
  const hasFile = file instanceof File && file.size > 0;
  const removeExistingImage =
    formData.get("remove_image") === "on" ||
    formData.get("remove_image") === "true";

  const supabase = await createServerAuthClient();
  let oldPath: string | null = null;
  if (id) {
    const { data: existing, error: fetchError } = await supabase
      .from("activities")
      .select("image_path")
      .eq("id", id)
      .maybeSingle();
    if (fetchError) return fail(fetchError);
    oldPath = existing?.image_path ?? null;
  }

  const effectiveExistingPath = removeExistingImage ? null : oldPath;
  const parsed = activitySchema.safeParse({
    id,
    emoji: formData.get("emoji"),
    title: formData.get("title"),
    description: formData.get("description"),
    image_path: effectiveExistingPath,
    image_caption: formData.get("image_caption"),
    has_new_image: hasFile,
    is_published: formData.get("is_published"),
  });
  if (!parsed.success) return fromZod(parsed.error);

  let nextImagePath: string | null = effectiveExistingPath;
  if (hasFile) {
    const uploaded = await uploadImage(file, "activities");
    if (!uploaded.ok) {
      return { ok: false, code: "invalid", message: uploaded.message };
    }
    nextImagePath = uploaded.path;
  }

  const values = {
    emoji: parsed.data.emoji,
    title: parsed.data.title,
    description: parsed.data.description,
    image_path: nextImagePath,
    image_caption: nextImagePath ? parsed.data.image_caption : null,
    is_published: parsed.data.is_published,
  };

  const { error } = id
    ? await supabase.from("activities").update(values).eq("id", id)
    : await supabase.from("activities").insert({
        ...values,
        sort_order: await nextSortOrder(supabase, "activities"),
      });

  if (error) {
    if (hasFile) await removeImage(nextImagePath);
    return fail(error);
  }

  if ((hasFile || removeExistingImage) && oldPath && oldPath !== nextImagePath) {
    await removeImage(oldPath);
  }

  revalidateTag("activities", "max");
  revalidatePath("/admin/activities");
  return { ok: true };
}

export async function removeActivity(id: string): Promise<ActionResult> {
  await requireStaff();
  const supabase = await createServerAuthClient();
  const { data: existing } = await supabase
    .from("activities")
    .select("image_path")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("activities").delete().eq("id", id);
  if (error) return fail(error);
  await removeImage(existing?.image_path);
  revalidateTag("activities", "max");
  revalidatePath("/admin/activities");
  return { ok: true };
}

export async function moveActivity(
  id: string,
  direction: "up" | "down",
): Promise<ActionResult> {
  await requireStaff();
  const supabase = await createServerAuthClient();
  const res = await swapSortOrder(supabase, "activities", id, direction);
  if (!res.ok) return res;
  revalidateTag("activities", "max");
  revalidatePath("/admin/activities");
  return { ok: true };
}

export async function setActivityPublished(
  id: string,
  isPublished: boolean,
): Promise<ActionResult> {
  await requireStaff();
  const parsed = publishToggleSchema.safeParse({ id, isPublished });
  if (!parsed.success) return fromZod(parsed.error);

  const supabase = await createServerAuthClient();
  const { error } = await supabase
    .from("activities")
    .update({ is_published: parsed.data.isPublished })
    .eq("id", parsed.data.id);
  if (error) return fail(error);

  revalidateTag("activities", "max");
  revalidatePath("/admin/activities");
  revalidatePath("/");
  return { ok: true };
}

export async function savePartner(formData: FormData): Promise<ActionResult> {
  await requireStaff();
  const parsed = partnerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fromZod(parsed.error);
  const { id, ...values } = parsed.data;
  const supabase = await createServerAuthClient();

  const { error } = id
    ? await supabase.from("partners").update(values).eq("id", id)
    : await supabase.from("partners").insert({
        ...values,
        sort_order: await nextSortOrder(supabase, "partners"),
      });

  if (error) return fail(error);
  revalidateTag("partners", "max");
  revalidatePath("/admin/partners");
  return { ok: true };
}

export async function removePartner(id: string): Promise<ActionResult> {
  await requireStaff();
  const supabase = await createServerAuthClient();
  const { error } = await supabase.from("partners").delete().eq("id", id);
  if (error) return fail(error);
  revalidateTag("partners", "max");
  revalidatePath("/admin/partners");
  return { ok: true };
}

export async function movePartner(
  id: string,
  direction: "up" | "down",
): Promise<ActionResult> {
  await requireStaff();
  const supabase = await createServerAuthClient();
  const { data: target, error: targetError } = await supabase
    .from("partners")
    .select("id, kind")
    .eq("id", id)
    .maybeSingle();
  if (targetError) return fail(targetError);
  if (!target) return { ok: true };

  const { data: rows, error: listError } = await supabase
    .from("partners")
    .select("id, sort_order")
    .eq("kind", target.kind)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (listError || !rows) return fail(listError ?? {});

  const res = await swapSortOrderInRows(
    supabase,
    "partners",
    rows,
    id,
    direction,
  );
  if (!res.ok) return res;
  revalidateTag("partners", "max");
  revalidatePath("/admin/partners");
  return { ok: true };
}

export async function saveEventCategory(
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = eventCategorySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fromZod(parsed.error);
  const { id, ...values } = parsed.data;
  const supabase = await createServerAuthClient();

  const { error } = id
    ? await supabase.from("event_categories").update(values).eq("id", id)
    : await supabase.from("event_categories").insert({
        ...values,
        sort_order: await nextSortOrder(supabase, "event_categories"),
      });

  if (error) return fail(error);
  revalidateTag("event_categories", "max");
  revalidatePath("/admin/event-categories");
  return { ok: true };
}

export async function removeEventCategory(id: string): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createServerAuthClient();
  const { error } = await supabase
    .from("event_categories")
    .delete()
    .eq("id", id);
  if (error) return fail(error);
  revalidateTag("event_categories", "max");
  revalidatePath("/admin/event-categories");
  return { ok: true };
}

export async function moveEventCategory(
  id: string,
  direction: "up" | "down",
): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createServerAuthClient();
  const res = await swapSortOrder(supabase, "event_categories", id, direction);
  if (!res.ok) return res;
  revalidateTag("event_categories", "max");
  revalidatePath("/admin/event-categories");
  return { ok: true };
}
