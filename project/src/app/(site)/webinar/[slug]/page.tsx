import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteNavbar } from "@/components/layout/site-navbar";
import { EventDetailClass } from "@/features/webinar/event-detail-class";
import { EventDetailSingle } from "@/features/webinar/event-detail-single";
import { getEventDetail } from "@/lib/queries/events";
import { getSiteLinks } from "@/lib/queries/site";
import {
  buildEventJsonLd,
  buildPageMetadata,
  serializeJsonLd,
} from "@/lib/seo";

interface EventDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: EventDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventDetail(slug);
  if (!event) {
    return { title: "Sesi tidak ditemukan" };
  }

  return buildPageMetadata({
    title: event.title,
    description:
      event.summary ??
      event.description ??
      `${event.categoryName} bersama Product Community Indonesia.`,
    path: `/webinar/${event.slug}`,
  });
}

export default async function EventDetailPage({
  params,
}: EventDetailPageProps) {
  const { slug } = await params;
  const [event, links] = await Promise.all([
    getEventDetail(slug),
    getSiteLinks(),
  ]);

  if (!event) {
    notFound();
  }

  const eventJsonLd = buildEventJsonLd(event);
  const isMultiSession =
    event.layout === "multi_session" && event.sessions.length > 0;
  const adminWhatsappUrl = links.adminWhatsappUrl ?? null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(eventJsonLd) }}
      />

      <div data-tone="dark" className="bg-(--color-bg) text-(--color-fg)">
        <SiteNavbar
          whatsappUrl={links.whatsappUrl}
          instagramUrl={links.instagramUrl}
        />
      </div>

      <main id="konten" tabIndex={-1} className="outline-none">
        {isMultiSession ? (
          <EventDetailClass
            event={event}
            adminWhatsappUrl={adminWhatsappUrl}
          />
        ) : (
          <EventDetailSingle
            event={event}
            adminWhatsappUrl={adminWhatsappUrl}
          />
        )}
      </main>

      <SiteFooter links={links} />
    </>
  );
}
