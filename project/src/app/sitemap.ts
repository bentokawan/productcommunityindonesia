import type { MetadataRoute } from "next";
import { getPublishedEventSlugs } from "@/lib/queries/events";
import { getSiteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();
  const eventSlugs = await getPublishedEventSlugs();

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
  ];
}
