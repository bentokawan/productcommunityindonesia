import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteNavbar } from "@/components/layout/site-navbar";
import { EventListing } from "@/features/webinar/event-listing";
import { getEventListing } from "@/lib/queries/events";
import { parseListingParams } from "@/lib/queries/listing-params";
import { getSiteLinks } from "@/lib/queries/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Arsip Webinar & Kelas",
  description:
    "Semua sesi webinar, Sharing Session, Workshop, dan Riung Class bersama praktisi produk digital Indonesia.",
  path: "/webinar",
});

interface WebinarListingPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function WebinarListingPage({
  searchParams,
}: WebinarListingPageProps) {
  const { category, q, n } = parseListingParams(await searchParams);

  const [links, listing] = await Promise.all([
    getSiteLinks(),
    getEventListing({ category, q, n }),
  ]);

  return (
    <>
      <div data-tone="dark" className="bg-(--color-bg) text-(--color-fg)">
        <SiteNavbar
          whatsappUrl={links.whatsappUrl}
          instagramUrl={links.instagramUrl}
        />
      </div>

      <main id="konten" tabIndex={-1} className="outline-none">
        <EventListing
          listing={listing}
          activeCategory={category}
          query={q}
          limit={n}
          whatsappUrl={links.whatsappUrl}
          instagramUrl={links.instagramUrl}
          instagramHandle={links.instagramHandle}
        />
      </main>

      <SiteFooter links={links} />
    </>
  );
}
