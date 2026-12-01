import type { MetadataRoute } from "next";
import { getPublishedEventSlugs } from "@/lib/queries/events";
import { getPublishedTemplateSlugs } from "@/lib/queries/templates";
import { getSiteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();
  const [eventSlugs, templateSlugs] = await Promise.all([
    getPublishedEventSlugs(),
    getPublishedTemplateSlugs(),
  ]);

  return [
    {
      url: `${siteUrl}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/webinar`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...eventSlugs.map(({ slug, updatedAt }) => ({
      url: `${siteUrl}/webinar/${slug}`,
      lastModified: updatedAt ? new Date(updatedAt) : now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    {
      url: `${siteUrl}/template`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...templateSlugs.map(({ slug, updatedAt }) => ({
      url: `${siteUrl}/template/${slug}`,
      lastModified: updatedAt ? new Date(updatedAt) : now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
