import Link from "next/link";
import { Container } from "@/components/layout/container";
import { ListingHero } from "@/components/layout/listing-hero";
import { Section } from "@/components/layout/section";
import { Button } from "@/components/ui/button";
import { SearchField } from "@/components/ui/search-field";
import { Tabs } from "@/components/ui/tabs";
import { EventRow } from "@/features/webinar/event-row";
import { LoadMoreLink } from "@/features/webinar/load-more-link";
import { LISTING_MAX, LISTING_STEP } from "@/lib/queries/listing-params";
import type { EventListing as EventListingModel } from "@/lib/queries/mappers";

export interface EventListingProps {
  listing: EventListingModel;
  activeCategory?: string;
  query?: string;
  limit: number;
  whatsappUrl: string;
  instagramUrl: string;
  instagramHandle: string;
}

function buildListingHref({
  category,
  query,
  n,
}: {
  category?: string;
  query?: string;
  n?: number;
}): string {
  const params = new URLSearchParams();
  if (category) params.set("kategori", category);
  if (query) params.set("q", query);
  if (n && n > LISTING_STEP) params.set("n", String(n));
  const qs = params.toString();
  return qs ? `/webinar?${qs}` : "/webinar";
}

export function EventListing({
  listing,
  activeCategory,
  query,
  limit,
  whatsappUrl,
  instagramUrl,
  instagramHandle,
}: EventListingProps) {
  const tabItems = [
    {
      value: "all",
      label: "Semua",
      href: buildListingHref({ query }),
    },
    ...listing.categories.map((cat) => ({
      value: cat.slug,
      label: cat.name,
      href: buildListingHref({ category: cat.slug, query }),
    })),
  ];

  const hasMore = listing.shown < listing.total && limit < LISTING_MAX;
  const nextHref = hasMore
    ? buildListingHref({
        category: activeCategory,
        query,
        n: Math.min(limit + LISTING_STEP, LISTING_MAX),
      })
    : null;

  return (
    <>
      <ListingHero
        breadcrumb={[
          { label: "Beranda", href: "/" },
          { label: "Webinar & Class" },
        ]}
        title="Semua webinar, class, dan workshop."
        description="Semua sesi bareng praktisi product dari PCI. Sebagian gratis, sebagian berbayar. Cari yang paling pas buat kebutuhanmu."
        stats={listing.stats}
      />

      <Section tone="light">
        <Container>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <Tabs
              items={tabItems}
              value={activeCategory ?? "all"}
              ariaLabel="Kategori webinar"
              align="start"
            />
            <SearchField
              action="/webinar"
              label="Cari topik atau pembicara"
              placeholder="Cari topik atau pembicara"
              defaultValue={query}
              hiddenParams={
                activeCategory ? { kategori: activeCategory } : undefined
              }
              className="lg:w-80"
            />
          </div>

          <section aria-labelledby="webinar-upcoming-heading" className="mt-10 md:mt-12">
            <h2
              id="webinar-upcoming-heading"
              className="text-mono tracking-[0.12em] uppercase text-(--color-accent)"
            >
              Akan datang{" "}
              <span className="text-(--color-fg-muted)">
                {listing.upcoming.length}
              </span>
            </h2>
            {listing.upcoming.length > 0 ? (
              <div className="mt-4">
                {listing.upcoming.map((event) => (
                  <EventRow key={event.id} event={event} headingAs="h3" />
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-xl border-[1.5px] border-dashed border-(--color-outline-subtle) bg-(--color-fg)/4 p-6 md:p-8">
                <p className="text-title text-(--color-fg)">
                  Jadwal berikutnya lagi disiapin.
                </p>
                <p className="mt-2 max-w-md text-small text-(--color-fg-muted)">
                  Info sesi baru, termasuk class dan workshop berbayar, selalu
                  diumumin duluan di grup WhatsApp dan Instagram{" "}
                  {instagramHandle}.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Button variant="dark" external href={whatsappUrl}>
                    Gabung grup WhatsApp
                  </Button>
                  <Button variant="outline" external href={instagramUrl}>
                    Follow Instagram
                  </Button>
                </div>
              </div>
            )}
          </section>

          <section aria-labelledby="webinar-past-heading" className="mt-12 md:mt-16">
            <h2
              id="webinar-past-heading"
              className="text-mono tracking-[0.12em] uppercase text-(--color-accent)"
            >
              Sudah lewat{" "}
              <span className="text-(--color-fg-muted)">
                {listing.total - listing.upcoming.length}
              </span>
            </h2>
            {listing.past.length > 0 ? (
              <div className="mt-4">
                {listing.past.map((event) => (
                  <EventRow key={event.id} event={event} headingAs="h3" />
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-lg border border-(--color-divider) bg-(--color-surface) px-6 py-8 text-body text-(--color-fg-muted)">
                <p>
                  {query
                    ? "Belum ketemu sesi yang cocok dengan pencarian kamu."
                    : "Belum ada arsip sesi di kategori ini."}
                </p>
                {(query || activeCategory) && (
                  <Link
                    href="/webinar"
                    className="mt-3 inline-block text-meta font-semibold text-(--color-accent) underline-offset-4 hover:underline"
                  >
                    Lihat semua sesi
                  </Link>
                )}
              </div>
            )}
          </section>

          {listing.total > 0 && (
            <div className="mt-6 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
              <p className="text-meta text-(--color-fg-muted)">
                Menampilkan {listing.shown} dari {listing.total} sesi
              </p>
              <LoadMoreLink href={nextHref} label="Muat lebih banyak" />
            </div>
          )}
        </Container>
      </Section>
    </>
  );
}
