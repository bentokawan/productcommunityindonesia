import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EventListing } from "@/features/webinar/event-listing";
import { EventDetailSingle } from "@/features/webinar/event-detail-single";
import { EventDetailClass } from "@/features/webinar/event-detail-class";
import { EventRow } from "@/features/webinar/event-row";
import { PriceBox } from "@/features/webinar/price-box";
import { StickyCtaBar } from "@/features/webinar/sticky-cta-bar";
import {
  TrackedCtaButton,
  TrackedCtaLink,
} from "@/components/ui/tracked-cta";
import { buildEventJsonLd, serializeJsonLd } from "@/lib/seo";
import type { CtaLocation } from "@/lib/analytics";
import type {
  EventDetail,
  EventListing as EventListingModel,
  EventRow as EventRowModel,
} from "@/lib/queries/mappers";

const { trackMock } = vi.hoisted(() => ({
  trackMock: vi.fn(),
}));

vi.mock("@vercel/analytics", () => ({
  track: trackMock,
}));

function findElements(
  node: ReactNode,
  predicate: (el: ReactElement) => boolean,
): ReactElement[] {
  const results: ReactElement[] = [];
  if (Array.isArray(node)) {
    for (const child of node) {
      results.push(...findElements(child, predicate));
    }
    return results;
  }
  if (!isValidElement(node)) return results;
  if (predicate(node)) results.push(node);
  const props = node.props as { children?: ReactNode };
  if (props.children !== undefined) {
    results.push(...findElements(props.children, predicate));
  }
  return results;
}

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

const sampleEventRow: EventRowModel = {
  id: "ev-1",
  slug: "product-discovery-101",
  categoryId: "cat-1",
  categorySlug: "sharing-session",
  categoryName: "Sharing Session",
  editionLabel: "#12",
  title: "Product Discovery 101 bareng Hadian",
  speakers: "Hadian Rahmat — Principal PM",
  posterUrl: "/placeholders/webinar-1.svg",
  startsAt: "2026-08-10T12:30:00Z",
  endsAt: "2026-08-10T12:30:00Z",
  formattedDate: "Senin, 10 Agu 2026",
  layout: "single",
  priceIdr: 0,
  priceLabel: "GRATIS",
  priceState: "selesai",
};

const baseListing: EventListingModel = {
  categories: [
    { id: "cat-1", slug: "sharing-session", name: "Sharing Session" },
    { id: "cat-2", slug: "class", name: "Class" },
  ],
  upcoming: [],
  past: [sampleEventRow],
  total: 15,
  shown: 12,
  stats: [{ id: "st-1", value: "25+", label: "SESI SELESAI" }],
};

const baseDetail: EventDetail = {
  id: "ev-2",
  slug: "riung-class-pm",
  categoryId: "cat-2",
  categorySlug: "class",
  categoryName: "Class",
  editionLabel: "BATCH 01",
  title: "Riung Class: End-to-End Product Management",
  speakersLine: "Nadia Putri",
  posterUrl: "/placeholders/webinar-2.svg",
  startsAt: "2027-01-15T12:30:00Z",
  endsAt: "2027-01-29T12:30:00Z",
  formattedDate: "Jumat, 15 Jan 2027",
  layout: "single",
  priceIdr: 149000,
  priceLabel: "Rp149.000",
  priceState: "berbayar",
  speakers: [],
  summary: "Belajar alur produk dari discovery sampai delivery.",
  description: null,
  formatLabel: "Live online via Zoom",
  durationLabel: "90 menit",
  partner: null,
  priceOriginalIdr: 199000,
  priceOriginalLabel: "Rp199.000",
  priceNote: "Early bird sampai 10 Jan.",
  paymentNote: null,
  capacity: null,
  participantCount: 0,
  registrationUrl: "https://example.com/daftar-pm",
  benefits: [],
  audiences: [],
  agenda: [],
  sessions: [],
  faqs: [],
  related: [],
};

describe("EventListing", () => {
  it("shows empty upcoming copy, counter, load-more link, category tabs, and GET search form", () => {
    const out = html(
      <EventListing
        listing={baseListing}
        activeCategory={undefined}
        query={undefined}
        limit={12}
        whatsappUrl="https://chat.whatsapp.com/test"
        instagramUrl="https://instagram.com/pci"
        instagramHandle="@pci"
      />,
    );

    expect(out).toContain("Jadwal berikutnya lagi disiapin.");
    expect(out).toContain("Menampilkan 12 dari 15 sesi");
    expect(out).toContain("Muat lebih banyak");
    expect(out).toContain("/webinar?n=24");
    expect(out).toContain("Sharing Session");
    expect(out).toContain("Product Discovery 101 bareng Hadian");
  });

  it("hides load-more link when all matching events are already shown", () => {
    const out = html(
      <EventListing
        listing={{ ...baseListing, total: 1, shown: 1 }}
        activeCategory="sharing-session"
        query="Hadian"
        limit={12}
        whatsappUrl="https://chat.whatsapp.com/test"
        instagramUrl="https://instagram.com/pci"
        instagramHandle="@pci"
      />,
    );

    expect(out).toContain("Menampilkan 1 dari 1 sesi");
    expect(out).not.toContain("Muat lebih banyak");
  });
});

describe("EventDetailSingle", () => {
  it("omits empty sections (Pembicara, Yang bakal dibahas, benefits, audiences, FAQ, Kuota 0)", () => {
    const out = html(
      <EventDetailSingle
        event={{ ...baseDetail, capacity: 0 }}
        adminWhatsappUrl={null}
      />,
    );

    expect(out).toContain("Riung Class: End-to-End Product Management");
    expect(out).not.toContain("Pembicara");
    expect(out).not.toContain("Yang bakal dibahas");
    expect(out).not.toContain("Yang kamu dapet");
    expect(out).not.toContain("Cocok buat");
    expect(out).not.toContain("Pertanyaan umum");
    expect(out).not.toContain("Kuota");
    expect(out).not.toContain("Tanya admin via WhatsApp");
  });

  it("renders optional sections and WhatsApp CTA when populated", () => {
    const out = html(
      <EventDetailSingle
        event={{
          ...baseDetail,
          capacity: 50,
          description: "Detail lengkap tentang sesi ini.",
          speakers: [
            {
              id: "sp-1",
              kind: "speaker",
              name: "Nadia Putri",
              roleTitle: "VP of Product",
              photoUrl: null,
            },
          ],
          agenda: [
            {
              id: "ag-1",
              number: "01",
              tag: "SESI 1",
              title: "Problem Framing",
              description: "Cara merumuskan masalah pengguna.",
            },
          ],
          benefits: ["Akses rekaman selamanya"],
          audiences: ["PM Junior"],
          faqs: [
            {
              id: "fq-1",
              question: "Dapet rekaman?",
              answer: "Iya, semua peserta dapet rekaman.",
            },
          ],
          related: [sampleEventRow],
        }}
        adminWhatsappUrl="https://wa.me/628123456789"
      />,
    );

    expect(out).toContain("Pembicara");
    expect(out).toContain("Nadia Putri");
    expect(out).toContain("Yang bakal dibahas");
    expect(out).toContain("Problem Framing");
    expect(out).toContain("Yang kamu dapet");
    expect(out).toContain("Akses rekaman selamanya");
    expect(out).toContain("PM Junior");
    expect(out).toContain("Dapet rekaman?");
    expect(out).toContain("50 peserta");
    expect(out).toContain("Tanya admin via WhatsApp");
    expect(out).toContain("https://wa.me/628123456789");
    expect(out).toContain("Sesi lainnya");
  });
});

describe("EventDetailClass", () => {
  it("renders SessionStrip for multi_session event with sessions", () => {
    const out = html(
      <EventDetailClass
        event={{
          ...baseDetail,
          layout: "multi_session",
          sessions: [
            {
              id: "s-1",
              stage: 1,
              stageLabel: "TAHAP 1 · DISCOVERY",
              startsAt: "2027-01-15T12:30:00Z",
              formattedDate: "Jumat, 15 Jan 2027",
              title: "User Research",
              description: "Interview & synthesis.",
            },
            {
              id: "s-2",
              stage: 2,
              stageLabel: "TAHAP 2 · DELIVERY",
              startsAt: "2027-01-22T12:30:00Z",
              formattedDate: "Jumat, 22 Jan 2027",
              title: "Prioritization",
              description: null,
            },
          ],
        }}
        adminWhatsappUrl="https://wa.me/628123456789"
      />,
    );

    expect(out).toContain("User Research");
    expect(out).toContain("Prioritization");
    expect(out).toContain("2 sesi");
    expect(out).toContain("Daftar sekarang");
  });

  it("falls back cleanly to single layout when multi_session has zero sessions", () => {
    const out = html(
      <EventDetailClass
        event={{
          ...baseDetail,
          layout: "multi_session",
          sessions: [],
        }}
        adminWhatsappUrl={null}
      />,
    );

    expect(out).toContain("Riung Class: End-to-End Product Management");
    expect(out).not.toContain("Jadwal & rangkaian sesi");
  });
});

describe("SEO buildEventJsonLd & analytics CtaLocation", () => {
  it("builds valid Event JSON-LD and escapes closing script tags", () => {
    const jsonLd = buildEventJsonLd({
      ...baseDetail,
      title: "PM </script><script>alert(1)</script>",
      speakers: [
        {
          id: "sp-1",
          kind: "speaker",
          name: "Nadia Putri",
          roleTitle: "VP of Product",
          photoUrl: null,
        },
      ],
    });

    expect(jsonLd["@context"]).toBe("https://schema.org");
    expect(jsonLd["@type"]).toBe("Event");
    expect(jsonLd.startDate).toBe(baseDetail.startsAt);
    expect(jsonLd.offers.price).toBe(149000);
    expect(jsonLd.offers.priceCurrency).toBe("IDR");
    expect(jsonLd.performer).toEqual([
      { "@type": "Person", name: "Nadia Putri" },
    ]);

    const serialized = serializeJsonLd(jsonLd);
    expect(serialized).not.toContain("</script>");
    expect(serialized).toContain("\\u003c/script>");
  });

  it("accepts price_box, sticky_bar, and event_row as CtaLocation values", () => {
    const locations: CtaLocation[] = ["price_box", "sticky_bar", "event_row"];
    expect(locations).toHaveLength(3);
  });
});

describe("CTA telemetry wiring (event_row, price_box, sticky_bar)", () => {
  beforeEach(() => {
    trackMock.mockClear();
  });

  it("keeps EventRow and PriceBox as Server Components (no 'use client' directive)", () => {
    const eventRowSrc = readFileSync(
      resolve(process.cwd(), "src/features/webinar/event-row.tsx"),
      "utf8",
    );
    const priceBoxSrc = readFileSync(
      resolve(process.cwd(), "src/features/webinar/price-box.tsx"),
      "utf8",
    );
    expect(eventRowSrc).not.toMatch(/^\s*["']use client["']/);
    expect(priceBoxSrc).not.toMatch(/^\s*["']use client["']/);
  });

  it("wires EventRow to TrackedCtaLink with location='event_row' and fires trackCtaClick", () => {
    const tree = EventRow({ event: sampleEventRow });
    const trackedLinks = findElements(
      tree,
      (el) => el.type === TrackedCtaLink,
    );
    expect(trackedLinks).toHaveLength(1);
    const props = trackedLinks[0]!.props as {
      location: CtaLocation;
      target: string;
      href: string;
    };
    expect(props.location).toBe("event_row");
    expect(props.target).toBe("webinar");

    const rendered = TrackedCtaLink({
      href: props.href,
      location: props.location,
      target: "webinar",
      children: "Row",
    });
    const onClick = (rendered.props as { onClick?: (e: unknown) => void })
      .onClick;
    onClick?.({});
    expect(trackMock).toHaveBeenCalledWith("cta_click", {
      location: "event_row",
      target: "webinar",
    });
  });

  it("wires PriceBox CTAs to TrackedCtaButton with location='price_box' for webinar and whatsapp", () => {
    const tree = PriceBox({
      state: "berbayar",
      priceLabel: "Rp149.000",
      rows: [{ label: "Tanggal", value: "Jumat, 15 Jan 2027" }],
      ctaHref: "https://example.com/daftar-pm",
      whatsappHref: "https://wa.me/628123456789",
    });
    const trackedButtons = findElements(
      tree,
      (el) => el.type === TrackedCtaButton,
    );
    expect(trackedButtons).toHaveLength(2);

    for (const btn of trackedButtons) {
      const props = btn.props as {
        location: CtaLocation;
        target: "webinar" | "whatsapp";
        href: string;
        children: ReactNode;
      };
      const rendered = TrackedCtaButton(props);
      const onClick = (rendered.props as { onClick?: (e: unknown) => void })
        .onClick;
      onClick?.({});
    }

    expect(trackMock).toHaveBeenCalledWith("cta_click", {
      location: "price_box",
      target: "webinar",
    });
    expect(trackMock).toHaveBeenCalledWith("cta_click", {
      location: "price_box",
      target: "whatsapp",
    });
  });

  it("wires StickyCtaBar primary CTA to trackCtaClick('sticky_bar', 'webinar')", () => {
    const stickySrc = readFileSync(
      resolve(process.cwd(), "src/features/webinar/sticky-cta-bar.tsx"),
      "utf8",
    );
    expect(stickySrc).toContain('trackCtaClick("sticky_bar", "webinar")');
    const out = html(
      <StickyCtaBar
        targetId="event-price-box"
        priceLabel="Rp149.000"
        meta="Jumat, 15 Jan 2027"
        ctaLabel="Daftar sekarang"
        ctaHref="https://example.com/daftar-pm"
      />,
    );
    expect(out).toContain("Daftar sekarang");
  });
});
