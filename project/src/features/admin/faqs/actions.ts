"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireStaff } from "@/lib/auth/session";
import { createServerAuthClient } from "@/lib/supabase/server-auth";
import {
  fail,
  fromZod,
  type ActionResult,
} from "@/features/admin/ui/action-result";
import { nextSortOrder, swapSortOrderInRows } from "@/features/admin/ui/sort";
import { faqSchema } from "@/features/admin/faqs/schema";

function revalidateFaqs(extra?: { eventId?: string | null; templateId?: string | null }) {
  revalidateTag("faqs", "max");
  if (extra?.eventId) revalidateTag("events", "max");
  if (extra?.templateId) revalidateTag("templates", "max");
  revalidatePath("/admin/faqs");
}

export async function saveFaq(formData: FormData): Promise<ActionResult> {
  await requireStaff();
  const parsed = faqSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fromZod(parsed.error);

  const { id, ...values } = parsed.data;
  const supabase = await createServerAuthClient();

  const { error } = id
    ? await supabase.from("faqs").update(values).eq("id", id)
    : await supabase.from("faqs").insert({
        ...values,
        sort_order: await nextSortOrder(supabase, "faqs"),
      });

  if (error) return fail(error);
  revalidateFaqs({ eventId: values.event_id, templateId: values.template_id });
  return { ok: true };
}

export async function removeFaq(id: string): Promise<ActionResult> {
  await requireStaff();
  const supabase = await createServerAuthClient();
  const { data: existing } = await supabase
    .from("faqs")
    .select("event_id, template_id")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("faqs").delete().eq("id", id);
  if (error) return fail(error);
  revalidateFaqs({
    eventId: existing?.event_id,
    templateId: existing?.template_id,
  });
  return { ok: true };
}

export async function moveFaq(
  id: string,
  direction: "up" | "down",
): Promise<ActionResult> {
  await requireStaff();
  const supabase = await createServerAuthClient();
  const { data: target, error: targetError } = await supabase
    .from("faqs")
    .select("id, event_id, template_id")
    .eq("id", id)
    .maybeSingle();
  if (targetError) return fail(targetError);
  if (!target) return { ok: true };

  let query = supabase
    .from("faqs")
    .select("id, sort_order")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  query = target.event_id
    ? query.eq("event_id", target.event_id)
    : query.is("event_id", null);
  query = target.template_id
    ? query.eq("template_id", target.template_id)
    : query.is("template_id", null);

  const { data: rows, error: listError } = await query;
  if (listError || !rows) return fail(listError ?? {});

  const res = await swapSortOrderInRows(supabase, "faqs", rows, id, direction);
  if (!res.ok) return res;
  revalidateFaqs({
    eventId: target.event_id,
    templateId: target.template_id,
  });
  return { ok: true };
}
