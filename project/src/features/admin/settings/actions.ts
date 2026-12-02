"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth/session";
import { createServerAuthClient } from "@/lib/supabase/server-auth";
import {
  fail,
  fromZod,
  type ActionResult,
} from "@/features/admin/ui/action-result";
import { siteLinksSchema } from "@/features/admin/settings/schema";

export async function saveSiteLinks(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const parsed = siteLinksSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fromZod(parsed.error);

  const supabase = await createServerAuthClient();
  const { admin_whatsapp_url, ...requiredLinks } = parsed.data;
  const rows: { key: string; value: string }[] = Object.entries(
    requiredLinks,
  ).map(([key, value]) => ({
    key,
    value,
  }));

  if (admin_whatsapp_url) {
    rows.push({ key: "admin_whatsapp_url", value: admin_whatsapp_url });
  }

  const { error } = await supabase
    .from("site_settings")
    .upsert(rows, { onConflict: "key" });

  if (error) return fail(error);

  if (!admin_whatsapp_url) {
    const { error: deleteError } = await supabase
      .from("site_settings")
      .delete()
      .eq("key", "admin_whatsapp_url");
    if (deleteError) return fail(deleteError);
  }

  revalidateTag("site_settings", "max");
  revalidatePath("/admin/settings");
  revalidatePath("/admin/account");
  return { ok: true };
}
