import "server-only";
import { createServerAuthClient } from "@/lib/supabase/server-auth";
import type { Tables } from "@/lib/supabase/database.types";

export type AdminTemplateWithChildren = Tables<"templates"> & {
  template_sections: Tables<"template_sections">[];
  faqs: Tables<"faqs">[];
};

export async function listTemplates(): Promise<Tables<"templates">[]> {
  const supabase = await createServerAuthClient();
  const { data, error } = await supabase
    .from("templates")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getTemplateWithChildrenById(
  id: string,
): Promise<AdminTemplateWithChildren | null> {
  const supabase = await createServerAuthClient();
  const { data, error } = await supabase
    .from("templates")
    .select("*, template_sections(*), faqs(*)")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;

  const row = data as unknown as AdminTemplateWithChildren;
  return {
    ...row,
    template_sections: [...(row.template_sections ?? [])].sort(
      (a, b) =>
        a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at),
    ),
    faqs: [...(row.faqs ?? [])].sort(
      (a, b) =>
        a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at),
    ),
  };
}

export async function listTemplateBundles(): Promise<
  Tables<"template_bundles">[]
> {
  const supabase = await createServerAuthClient();
  const { data, error } = await supabase
    .from("template_bundles")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return data ?? [];
}
