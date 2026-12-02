import { unstable_cache } from "next/cache";
import { createPublicServerClient } from "@/lib/supabase/server";
import {
  isEventRowEnded,
  mapEventCard,
  mapEventCategoryRow,
  mapEventDetail,
  mapEventRow,
  mapStatRow,
  pickNextWebinar,
  pickRelatedEvents,
  type EventCategoryViewModel,
  type EventDetail,
  type EventDetailRow,
  type EventListRow,
  type EventListing,
  type EventWithCategoryRow,
  type WebinarCardData,
} from "@/lib/queries/mappers";
import {
  LISTING_MAX,
  buildSearchFilter,
  sanitizeSearchQuery,
  shouldCacheListing,
} from "@/lib/queries/listing-params";

export const WEBINAR_PREVIEW_LIMIT = 6;
export const WEBINAR_ARCHIVE_PAGE_SIZE = 12;

export const getWebinarSection = unstable_cache(
  async (): Promise<{
    categories: EventCategoryViewModel[];
    events: WebinarCardData[];
    next: WebinarCardData | null;
  }> => {
    try {
      const supabase = createPublicServerClient();
      const [categoriesRes, eventsRes] = await Promise.all([
        supabase
          .from("event_categories")
          .select("*")
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: true }),
        supabase
          .from("events")
          .select("*, event_categories(slug, name)")
          .eq("is_published", true)
          .order("starts_at", { ascending: false }),
      ]);

      if (categoriesRes.error) {
        console.error(
          "Failed to fetch event_categories:",
          categoriesRes.error.message,
        );
      }
      if (eventsRes.error) {
        console.error("Failed to fetch events:", eventsRes.error.message);
      }

      const mappedEvents = ((eventsRes.data ?? []) as EventWithCategoryRow[]).map(
        mapEventRow,
      );

      return {
        categories: (categoriesRes.data ?? []).map(mapEventCategoryRow),
        events: mappedEvents.slice(0, WEBINAR_PREVIEW_LIMIT),
        next: pickNextWebinar(mappedEvents),
      };
    } catch (err) {
      console.error("Unexpected error fetching webinar section:", err);
      return { categories: [], events: [], next: null };
    }
  },
  ["webinar_section"],
  { tags: ["events", "event_categories"], revalidate: 3600 },
);

export async function getWebinarArchive({
  category,
  page = 1,
}: {
  category?: string;
  page?: number;
}): Promise<{
  categories: EventCategoryViewModel[];
  items: WebinarCardData[];
  totalPages: number;
  currentPage: number;
}> {
  const safePage = Number.isFinite(page) && page >= 1 ? Math.floor(page) : 1;
  const cached = unstable_cache(
    async () => {
      try {
        const supabase = createPublicServerClient();
        const [categoriesRes, eventsRes] = await Promise.all([
          supabase
            .from("event_categories")
            .select("*")
            .order("sort_order", { ascending: true })
            .order("created_at", { ascending: true }),
          supabase
            .from("events")
            .select("*, event_categories(slug, name)")
            .eq("is_published", true)
            .order("starts_at", { ascending: false }),
        ]);

        const categories = (categoriesRes.data ?? []).map(mapEventCategoryRow);
        const allEvents = (
          (eventsRes.data ?? []) as EventWithCategoryRow[]
        ).map(mapEventRow);

        const filtered =
          category && category !== "all"
            ? allEvents.filter((e) => e.categorySlug === category)
            : allEvents;

        const totalPages = Math.max(
          1,
          Math.ceil(filtered.length / WEBINAR_ARCHIVE_PAGE_SIZE),
        );
        const clampedPage = Math.min(safePage, totalPages);
        const offset = (clampedPage - 1) * WEBINAR_ARCHIVE_PAGE_SIZE;

        return {
          categories,
          items: filtered.slice(offset, offset + WEBINAR_ARCHIVE_PAGE_SIZE),
          totalPages,
          currentPage: clampedPage,
        };
      } catch (err) {
        console.error("Unexpected error fetching webinar archive:", err);
        return {
          categories: [],
          items: [],
          totalPages: 1,
          currentPage: 1,
        };
      }
    },
    ["webinar_archive", category ?? "all", String(safePage)],
    { tags: ["events", "event_categories"], revalidate: 3600 },
  );

  return cached();
}

const LISTING_TAGS = [
  "events",
  "event_sessions",
  "event_categories",
  "site_stats",
];

const EMPTY_LISTING: EventListing = {
  categories: [],
  upcoming: [],
  past: [],
  total: 0,
  shown: 0,
  stats: [],
};

export async function getEventListing({
  category,
  q,
  n = 12,
}: {
  category?: string;
  q?: string;
  n?: number;
}): Promise<EventListing> {
  const search = sanitizeSearchQuery(q);
  const limit =
    Number.isFinite(n) && n >= 1 ? Math.min(Math.floor(n), LISTING_MAX) : 12;
  const run = async (): Promise<EventListing> => {
      try {
        const supabase = createPublicServerClient();
        let eventsQuery = supabase
          .from("events")
          .select("*, event_categories(slug, name), event_sessions(starts_at)")
          .eq("is_published", true);
        if (search) eventsQuery = eventsQuery.or(buildSearchFilter(search));

        const [categoriesRes, eventsRes, statsRes] = await Promise.all([
          supabase
            .from("event_categories")
            .select("*")
            .order("sort_order", { ascending: true })
            .order("created_at", { ascending: true }),
          eventsQuery,
          supabase
            .from("site_stats")
            .select("*")
            .eq("scope", "events")
            .order("sort_order", { ascending: true })
            .order("created_at", { ascending: true }),
        ]);

        if (eventsRes.error) {
          console.error("Failed to fetch events:", eventsRes.error.message);
        }

        const now = new Date();
        const all = ((eventsRes.data ?? []) as unknown as EventListRow[])
          .map((row) => mapEventCard(row, now))
          .filter((e) => !category || e.categorySlug === category);

        const startsAtMs = (e: { startsAt: string }) =>
          new Date(e.startsAt).getTime();
        const upcomingAll = all
          .filter((e) => !isEventRowEnded(e, now))
          .sort((a, b) => startsAtMs(a) - startsAtMs(b));
        const pastAll = all
          .filter((e) => isEventRowEnded(e, now))
          .sort((a, b) => startsAtMs(b) - startsAtMs(a));

        const upcoming = upcomingAll.slice(0, limit);
        const past = pastAll.slice(0, Math.max(0, limit - upcoming.length));

        return {
          categories: (categoriesRes.data ?? []).map(mapEventCategoryRow),
          upcoming,
          past,
          total: all.length,
          shown: upcoming.length + past.length,
          stats: (statsRes.data ?? []).map(mapStatRow),
        };
      } catch (err) {
        console.error("Unexpected error fetching event listing:", err);
        return EMPTY_LISTING;
      }
  };
  if (!shouldCacheListing(search)) return run();
  return unstable_cache(run, ["event_listing", category ?? "all", String(limit)], {
    tags: LISTING_TAGS,
    revalidate: 3600,
  })();
}

export async function getEventDetail(slug: string): Promise<EventDetail | null> {
  if (!/^[a-z0-9-]{1,120}$/.test(slug)) return null;
  const cached = unstable_cache(
    async (): Promise<EventDetail | null> => {
      try {
        const supabase = createPublicServerClient();
        const { data, error } = await supabase
          .from("events")
          .select(
            "*, event_categories(slug, name), event_speakers(*), event_agenda_items(*), event_sessions(*), faqs(*), partners(id, name, url)",
          )
          .eq("slug", slug)
          .eq("is_published", true)
          .maybeSingle();
        if (error) {
          console.error("Failed to fetch event detail:", error.message);
          return null;
        }
        if (!data) return null;

        const now = new Date();
        const detail = mapEventDetail(data as unknown as EventDetailRow, now);

        const select =
          "*, event_categories(slug, name), event_sessions(starts_at)";
        const { data: same, error: sameError } = await supabase
          .from("events")
          .select(select)
          .eq("is_published", true)
          .eq("category_id", detail.categoryId)
          .neq("id", detail.id)
          .order("starts_at", { ascending: false })
          .limit(3);
        if (sameError) {
          console.error("Failed to fetch related events:", sameError.message);
        }
        const sameRows = (same ?? []) as unknown as EventListRow[];
        let otherRows: EventListRow[] = [];
        if (sameRows.length < 3) {
          const { data: others, error: othersError } = await supabase
            .from("events")
            .select(select)
            .eq("is_published", true)
            .neq("category_id", detail.categoryId)
            .order("starts_at", { ascending: false })
            .limit(3 - sameRows.length);
          if (othersError) {
            console.error("Failed to fetch related events:", othersError.message);
          }
          otherRows = (others ?? []) as unknown as EventListRow[];
        }
        const candidates = [...sameRows, ...otherRows].map((row) =>
          mapEventCard(row, now),
        );
        return { ...detail, related: pickRelatedEvents(detail, candidates) };
      } catch (err) {
        console.error("Unexpected error fetching event detail:", err);
        return null;
      }
    },
    ["event_detail", slug],
    {
      tags: [
        "events",
        "event_speakers",
        "event_agenda_items",
        "event_sessions",
        "event_categories",
        "partners",
        "faqs",
      ],
      revalidate: 3600,
    },
  );
  return cached();
}

export const getPublishedEventSlugs = unstable_cache(
  async (): Promise<{ slug: string; updatedAt: string }[]> => {
    try {
      const supabase = createPublicServerClient();
      const { data, error } = await supabase
        .from("events")
        .select("slug, updated_at")
        .eq("is_published", true)
        .order("starts_at", { ascending: false });
      if (error) {
        console.error("Failed to fetch published event slugs:", error.message);
        return [];
      }
      return (data ?? []).map((row) => ({
        slug: row.slug,
        updatedAt: row.updated_at,
      }));
    } catch (err) {
      console.error("Unexpected error fetching published event slugs:", err);
      return [];
    }
  },
  ["published_event_slugs"],
  { tags: ["events"], revalidate: 3600 },
);
