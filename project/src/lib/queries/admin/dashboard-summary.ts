import { formatEventDate } from "@/lib/utils";

export interface DashboardEventRow {
  id: string;
  title: string;
  edition_label: string;
  starts_at: string;
  is_published: boolean;
  poster_path: string;
}

export interface DashboardPublishableRow {
  id: string;
  is_published: boolean;
}

export interface DashboardSlideRow extends DashboardPublishableRow {
  alt: string;
  caption: string;
}

export interface DashboardInput {
  events: DashboardEventRow[];
  templates: DashboardPublishableRow[];
  slides: DashboardSlideRow[];
  activities: DashboardPublishableRow[];
  groups: DashboardPublishableRow[];
}

export function summarizeDashboard(input: DashboardInput, now = new Date()) {
  const nowMs = now.getTime();
  const nextWebinar =
    input.events
      .filter((e) => e.is_published && new Date(e.starts_at).getTime() > nowMs)
      .sort(
        (a, b) =>
          new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime(),
      )[0] ?? null;

  const upcomingEvents = input.events.filter(
    (e) => e.is_published && new Date(e.starts_at).getTime() > nowMs,
  ).length;
  const publishedEvents = input.events.filter((e) => e.is_published).length;
  const publishedTemplates = input.templates.filter(
    (t) => t.is_published,
  ).length;

  const inactiveSources: { count: number; href: string }[] = [
    {
      count: input.slides.filter((s) => !s.is_published).length,
      href: "/admin/hero",
    },
    {
      count: input.events.filter((e) => !e.is_published).length,
      href: "/admin/events",
    },
    {
      count: input.templates.filter((t) => !t.is_published).length,
      href: "/admin/templates",
    },
    {
      count: input.activities.filter((a) => !a.is_published).length,
      href: "/admin/activities",
    },
    {
      count: input.groups.filter((g) => !g.is_published).length,
      href: "/admin/groups",
    },
  ];

  const inactiveItems = inactiveSources.reduce((sum, s) => sum + s.count, 0);
  const inactiveHref =
    inactiveSources.find((s) => s.count > 0)?.href ?? "/admin/events";

  const incompleteItems: { label: string; href: string }[] = [];
  for (const ev of input.events) {
    if (ev.poster_path.startsWith("placeholders/")) {
      incompleteItems.push({
        label: `Poster webinar "${ev.edition_label}" masih placeholder`,
        href: `/admin/events/${ev.id}`,
      });
    }
  }
  for (const slide of input.slides) {
    if (!slide.alt.trim()) {
      incompleteItems.push({
        label: `Slide "${slide.caption}" belum punya teks alt`,
        href: "/admin/hero",
      });
    }
  }

  return {
    nextWebinar: nextWebinar
      ? {
          id: nextWebinar.id,
          title: nextWebinar.title,
          editionLabel: nextWebinar.edition_label,
          formattedDate: formatEventDate(nextWebinar.starts_at),
        }
      : null,
    metrics: {
      upcomingEvents,
      publishedEvents,
      publishedTemplates,
      inactiveItems,
    },
    inactiveHref,
    incompleteItems: incompleteItems.slice(0, 6),
  };
}
