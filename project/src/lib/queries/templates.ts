import { unstable_cache } from "next/cache";
import { createPublicServerClient } from "@/lib/supabase/server";
import {
  mapBundleRow,
  mapStatRow,
  mapTemplateCard,
  mapTemplateDetail,
  pickRelatedTemplates,
  type Bundle,
  type TemplateCard,
  type TemplateDetail,
  type TemplateDetailRow,
  type TemplateListing,
} from "@/lib/queries/mappers";
import type { Tables } from "@/lib/supabase/database.types";

async function fetchBundle(): Promise<Bundle | null> {
  const supabase = createPublicServerClient();
  const { data, error } = await supabase
    .from("template_bundles")
    .select("*")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (error) {
    console.error("Failed to fetch template_bundles:", error.message);
    return null;
  }
  return data ? mapBundleRow(data) : null;
}

export async function getTemplateListing({
  stage,
}: {
  stage?: number;
}): Promise<TemplateListing> {
  const cached = unstable_cache(
    async (): Promise<TemplateListing> => {
      try {
        const supabase = createPublicServerClient();
        let templatesQuery = supabase
          .from("templates")
          .select("*")
          .eq("is_published", true);
        if (stage !== undefined) templatesQuery = templatesQuery.eq("stage", stage);

        const [templatesRes, statsRes, bundle] = await Promise.all([
          templatesQuery
            .order("stage", { ascending: true })
            .order("sort_order", { ascending: true }),
          supabase
            .from("site_stats")
            .select("*")
            .eq("scope", "templates")
            .order("sort_order", { ascending: true })
            .order("created_at", { ascending: true }),
          fetchBundle(),
        ]);
        if (templatesRes.error) {
          console.error("Failed to fetch templates:", templatesRes.error.message);
        }
        return {
          stats: (statsRes.data ?? []).map(mapStatRow),
          bundle,
          items: (templatesRes.data ?? []).map(mapTemplateCard),
        };
      } catch (err) {
        console.error("Unexpected error fetching template listing:", err);
        return { stats: [], bundle: null, items: [] };
      }
    },
    ["template_listing", String(stage ?? "all")],
    {
      tags: ["templates", "template_bundles", "site_stats"],
      revalidate: 3600,
    },
  );
  return cached();
}

export async function getTemplateDetail(
  slug: string,
): Promise<TemplateDetail | null> {
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  const cached = unstable_cache(
    async (): Promise<TemplateDetail | null> => {
      try {
        const supabase = createPublicServerClient();
        const [detailRes, allRes, bundle] = await Promise.all([
          supabase
            .from("templates")
            .select("*, template_sections(*), faqs(*)")
            .eq("slug", slug)
            .eq("is_published", true)
            .maybeSingle(),
          supabase.from("templates").select("*").eq("is_published", true),
          fetchBundle(),
        ]);
        if (detailRes.error) {
          console.error("Failed to fetch template:", detailRes.error.message);
          return null;
        }
        if (!detailRes.data) return null;

        const row = detailRes.data as unknown as TemplateDetailRow;
        const current = mapTemplateCard(row);
        const all = ((allRes.data ?? []) as Tables<"templates">[]).map(
          mapTemplateCard,
        );
        return mapTemplateDetail(row, {
          related: pickRelatedTemplates(current, all),
          bundle,
        });
      } catch (err) {
        console.error("Unexpected error fetching template detail:", err);
        return null;
      }
    },
    ["template_detail", slug],
    {
      tags: ["templates", "template_sections", "template_bundles", "faqs"],
      revalidate: 3600,
    },
  );
  return cached();
}

export const getFeaturedTemplates = unstable_cache(
  async (): Promise<TemplateCard[]> => {
    try {
      const supabase = createPublicServerClient();
      const { data, error } = await supabase
        .from("templates")
        .select("*")
        .eq("is_published", true)
        .eq("is_featured", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true })
        .limit(3);
      if (error || !data) {
        console.error("Failed to fetch featured templates:", error?.message);
        return [];
      }
      return data.map(mapTemplateCard);
    } catch (err) {
      console.error("Unexpected error fetching featured templates:", err);
      return [];
    }
  },
  ["featured_templates"],
  { tags: ["templates"], revalidate: 3600 },
);

export const getPublishedTemplateSlugs = unstable_cache(
  async (): Promise<{ slug: string; updatedAt: string }[]> => {
    try {
      const supabase = createPublicServerClient();
      const { data, error } = await supabase
        .from("templates")
        .select("slug, updated_at")
        .eq("is_published", true)
        .order("stage", { ascending: true })
        .order("sort_order", { ascending: true });
      if (error) {
        console.error(
          "Failed to fetch published template slugs:",
          error.message,
        );
        return [];
      }
      return (data ?? []).map((row) => ({
        slug: row.slug,
        updatedAt: row.updated_at,
      }));
    } catch (err) {
      console.error("Unexpected error fetching published template slugs:", err);
      return [];
    }
  },
  ["published_template_slugs"],
  { tags: ["templates"], revalidate: 3600 },
);
