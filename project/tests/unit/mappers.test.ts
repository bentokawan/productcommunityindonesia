import { describe, expect, it } from "vitest";
import type { Tables } from "@/lib/supabase/database.types";
import {
  mapBundleRow,
  mapEventCard,
  mapEventDetail,
  mapEventRow,
  mapSiteSettings,
  mapSlideRow,
  mapTemplateCard,
  mapTemplateDetail,
  pickNextWebinar,
  pickRelatedEvents,
  pickRelatedTemplates,
  type EventDetailRow,
  type EventWithCategoryRow,
  type TemplateCard,
} from "@/lib/queries/mappers";
import { FALLBACK_LINKS } from "@/content/fallback-links";

const eventDetailDefaults = {
  layout: "single",
  summary: null,
  description: null,
  format_label: null,
  duration_label: null,
  partner_id: null,
  price_idr: 0,
  price_original_idr: null,
  price_note: null,
  payment_note: null,
  capacity: null,
  participant_count: 0,
  registration_url: null,
  benefits: [],
  audiences: [],
} satisfies Partial<EventWithCategoryRow>;

describe("query mappers", () => {
  it("falls back to default links when site_settings is empty", () => {
    expect(mapSiteSettings([])).toEqual(FALLBACK_LINKS);
  });

  it("maps hero slide caption_long fallback to caption", () => {
    const slide = mapSlideRow({
      id: "s1",
      image_path: "placeholders/slide-1.svg",
      alt: "Alt text",
      caption: "Short",
      caption_long: null,
      sort_order: 1,
      is_published: true,
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
    });
    expect(slide.imageUrl).toBe("/placeholders/slide-1.svg");
    expect(slide.captionLong).toBe("Short");
  });

  it("maps local images/ paths cleanly to root-relative URLs", () => {
    const slide = mapSlideRow({
      id: "s2",
      image_path: "images/hero/slide-01-ipc-2026.png",
      alt: "IPC 2026",
      caption: "PCI × IPC 2026",
      caption_long: "PCI × INDONESIA PRODUCT CONFERENCE 2026",
      sort_order: 1,
      is_published: true,
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
    });
    expect(slide.imageUrl).toBe("/images/hero/slide-01-ipc-2026.png");
    expect(slide.captionLong).toBe("PCI × INDONESIA PRODUCT CONFERENCE 2026");
  });

  it("maps event row and picks earliest upcoming webinar", () => {
    const rows: EventWithCategoryRow[] = [
      {
        id: "e1",
        slug: "past-event",
        category_id: "c1",
        edition_label: "#1",
        title: "Past",
        speakers: "A",
        poster_path: "placeholders/webinar-1.svg",
        starts_at: "2026-01-01T12:00:00Z",
        instagram_url: "https://www.instagram.com/productcommunityid/",
        is_published: true,
        ...eventDetailDefaults,
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
        event_categories: { slug: "sharing-session", name: "Sharing Session" },
      },
      {
        id: "e2",
        slug: "later-event",
        category_id: "c1",
        edition_label: "#2",
        title: "Later",
        speakers: "B",
        poster_path: "events/poster.png",
        starts_at: "2026-12-20T12:00:00Z",
        instagram_url: "https://www.instagram.com/productcommunityid/",
        is_published: true,
        ...eventDetailDefaults,
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
        event_categories: { slug: "sharing-session", name: "Sharing Session" },
      },
      {
        id: "e3",
        slug: "soon-event",
        category_id: "c2",
        edition_label: "#3",
        title: "Soon",
        speakers: "C",
        poster_path: "placeholders/webinar-2.svg",
        starts_at: "2026-12-01T12:00:00Z",
        instagram_url: "https://www.instagram.com/productcommunityid/",
        is_published: true,
        ...eventDetailDefaults,
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
        event_categories: { slug: "riung-class", name: "Riung Class" },
      },
    ];

    const mapped = rows.map(mapEventRow);
    const next = pickNextWebinar(mapped, new Date("2026-11-23T00:00:00Z"));
    expect(next?.slug).toBe("soon-event");
    expect(pickNextWebinar(mapped, new Date("2027-01-01T00:00:00Z"))).toBeNull();
  });
});

describe("event detail and related mappers", () => {
  const base = {
    id: "e1",
    slug: "evt",
    category_id: "c1",
    edition_label: "#1",
    title: "Evt",
    speakers: "A",
    poster_path: "placeholders/webinar-1.svg",
    starts_at: "2026-12-10T10:00:00Z",
    instagram_url: null,
    is_published: true,
    ...eventDetailDefaults,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    event_categories: { slug: "class", name: "Class" },
  } satisfies EventWithCategoryRow;

  const ts = {
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  };
  const now = new Date("2026-12-01T00:00:00Z");

  const detailRow = (over: Partial<EventDetailRow> = {}): EventDetailRow => ({
    ...base,
    event_speakers: [],
    event_agenda_items: [],
    event_sessions: [],
    faqs: [],
    partners: null,
    ...over,
  });

  it("derives priceState and price label", () => {
    const paid = mapEventDetail(detailRow({ price_idr: 49000 }), now);
    expect(paid.priceState).toBe("berbayar");
    expect(paid.priceLabel).toBe("Rp49.000");
    const free = mapEventDetail(detailRow(), now);
    expect(free.priceState).toBe("gratis");
    expect(free.priceLabel).toBe("GRATIS");
    const full = mapEventDetail(
      detailRow({ capacity: 50, participant_count: 50 }),
      now,
    );
    expect(full.priceState).toBe("penuh");
    const done = mapEventDetail(
      detailRow({ starts_at: "2026-11-01T10:00:00Z" }),
      now,
    );
    expect(done.priceState).toBe("selesai");
  });

  it("hides capacity when null", () => {
    expect(mapEventDetail(detailRow(), now).capacity).toBeNull();
    expect(mapEventDetail(detailRow({ capacity: 50 }), now).capacity).toBe(50);
  });

  it("sorts agenda by sort_order and numbers items", () => {
    const agenda = [
      { id: "a2", event_id: "e1", tag: null, title: "Dua", description: null, sort_order: 2, ...ts },
      { id: "a1", event_id: "e1", tag: "NIAT", title: "Satu", description: "d", sort_order: 1, ...ts },
    ];
    const d = mapEventDetail(detailRow({ event_agenda_items: agenda }), now);
    expect(d.agenda.map((a) => a.title)).toEqual(["Satu", "Dua"]);
    expect(d.agenda.map((a) => a.number)).toEqual(["01", "02"]);
  });

  it("sorts sessions by starts_at then sort_order and uses them for endsAt", () => {
    const sessions = [
      { id: "s2", event_id: "e1", stage: 2, starts_at: "2026-12-20T02:00:00Z", title: "B", description: null, sort_order: 1, ...ts },
      { id: "s1b", event_id: "e1", stage: 1, starts_at: "2026-12-10T02:00:00Z", title: "A2", description: null, sort_order: 2, ...ts },
      { id: "s1a", event_id: "e1", stage: 1, starts_at: "2026-12-10T02:00:00Z", title: "A1", description: null, sort_order: 1, ...ts },
    ];
    const d = mapEventDetail(
      detailRow({ layout: "multi_session", event_sessions: sessions }),
      now,
    );
    expect(d.sessions.map((s) => s.title)).toEqual(["A1", "A2", "B"]);
    expect(d.layout).toBe("multi_session");
    expect(d.endsAt).toBe("2026-12-20T02:00:00.000Z");
  });

  it("falls back to single layout when multi_session has no sessions", () => {
    const d = mapEventDetail(detailRow({ layout: "multi_session" }), now);
    expect(d.layout).toBe("single");
  });

  it("maps speakers, partner and published faqs", () => {
    const d = mapEventDetail(
      detailRow({
        event_speakers: [
          { id: "p2", event_id: "e1", kind: "mentor", name: "Z", role_title: "R", photo_path: null, sort_order: 2, ...ts },
          { id: "p1", event_id: "e1", kind: "speaker", name: "Y", role_title: "R", photo_path: "events/y.png", sort_order: 1, ...ts },
        ],
        partners: { id: "pt", name: "Riung Connect", url: null },
        faqs: [
          { id: "f2", question: "Q2", answer: "A", event_id: "e1", template_id: null, is_published: false, sort_order: 1, ...ts },
          { id: "f1", question: "Q1", answer: "A", event_id: "e1", template_id: null, is_published: true, sort_order: 2, ...ts },
        ],
      }),
      now,
    );
    expect(d.speakers.map((s) => s.name)).toEqual(["Y", "Z"]);
    expect(d.speakers[1]?.photoUrl).toBeNull();
    expect(d.partner?.name).toBe("Riung Connect");
    expect(d.faqs.map((f) => f.question)).toEqual(["Q1"]);
  });

  it("picks related events: same category first, then newest, excluding self", () => {
    const mk = (id: string, cat: string, startsAt: string) =>
      mapEventCard(
        { ...base, id, slug: id, starts_at: startsAt, event_categories: { slug: cat, name: cat }, event_sessions: [] },
        now,
      );
    const current = mk("cur", "class", "2026-12-10T00:00:00Z");
    const related = pickRelatedEvents(
      current,
      [
        current,
        mk("o-new", "workshop", "2026-12-30T00:00:00Z"),
        mk("c-old", "class", "2026-01-01T00:00:00Z"),
        mk("c-new", "class", "2026-06-01T00:00:00Z"),
        mk("o-old", "workshop", "2026-02-01T00:00:00Z"),
      ],
    );
    expect(related.map((e) => e.id)).toEqual(["c-new", "c-old", "o-new"]);
  });
});

describe("template mappers", () => {
  const ts = {
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  };
  const row = (id: string, stage: number, sort: number): Tables<"templates"> => ({
    id,
    slug: id,
    stage,
    title: id,
    summary: "s",
    description: null,
    price_idr: 0,
    formats: ["notion"],
    cover_path: null,
    contents_label: null,
    license_label: null,
    last_updated_on: "2026-11-01",
    purchase_url: null,
    benefits: [],
    audiences: [],
    sort_order: sort,
    is_published: true,
    is_featured: false,
    ...ts,
  });

  it("maps a template card with stage label, price and null cover", () => {
    const card = mapTemplateCard({ ...row("t1", 2, 1), price_idr: 49000 });
    expect(card.priceLabel).toBe("Rp49.000");
    expect(card.stageLabel).toBe("TAHAP 02 · RUMUSKAN");
    expect(card.coverUrl).toBeNull();
    expect(mapTemplateCard(row("t2", 1, 1)).priceLabel).toBe("GRATIS");
  });

  const at = (list: TemplateCard[], i: number): TemplateCard => {
    const item = list[i];
    if (!item) throw new Error("fixture index out of range");
    return item;
  };

  it("picks the next 3 templates by (stage, sort_order), wrapping around", () => {
    const all = [row("a", 1, 1), row("b", 2, 1), row("c", 3, 1), row("d", 4, 1), row("e", 5, 1)].map(mapTemplateCard);
    expect(pickRelatedTemplates(at(all, 1), all).map((t) => t.id)).toEqual(["c", "d", "e"]);
    expect(pickRelatedTemplates(at(all, 4), all).map((t) => t.id)).toEqual(["a", "b", "c"]);
    expect(pickRelatedTemplates(at(all, 3), all).map((t) => t.id)).toEqual(["e", "a", "b"]);
  });

  it("returns fewer than 3 when few templates exist and never includes self", () => {
    const all = [row("a", 1, 1), row("b", 1, 2)].map(mapTemplateCard);
    expect(pickRelatedTemplates(at(all, 0), all).map((t) => t.id)).toEqual(["b"]);
  });

  it("maps template detail sections sorted and numbered", () => {
    const d = mapTemplateDetail(
      {
        ...row("t", 1, 1),
        template_sections: [
          { id: "s2", template_id: "t", title: "Dua", description: null, sort_order: 2, ...ts },
          { id: "s1", template_id: "t", title: "Satu", description: "d", sort_order: 1, ...ts },
        ],
        faqs: [],
      },
      { related: [], bundle: null },
    );
    expect(d.sections.map((s) => [s.number, s.title])).toEqual([["01", "Satu"], ["02", "Dua"]]);
  });

  it("maps a bundle with price labels", () => {
    const b = mapBundleRow({
      id: "b", eyebrow: "E", title: "T", description: "D", price_idr: 99000,
      price_original_idr: 149000, purchase_url: null, sort_order: 1, is_published: true, ...ts,
    });
    expect(b.priceLabel).toBe("Rp99.000");
    expect(b.priceOriginalLabel).toBe("Rp149.000");
  });
});
