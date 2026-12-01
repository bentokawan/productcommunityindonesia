import Link from "next/link";
import { Container } from "@/components/layout/container";
import { ListingHero } from "@/components/layout/listing-hero";
import { Section } from "@/components/layout/section";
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
          { label: "Webinar" },
        ]}
        title="Semua Webinar & Kelas"
        description="Sharing Session, Workshop, dan Riung Class bareng praktisi produk digital Indonesia."
        stats={listing.stats}
      >
        <SearchField
          action="/webinar"
          label="Cari webinar atau kelas"
          placeholder="Cari judul, edisi, atau pembicara"
          defaultValue={query}
          hiddenParams={activeCategory ? { kategori: activeCategory } : undefined}
          className="max-w-xl"
        />
      </ListingHero>

      <Section tone="light">
        <Container>
          <Tabs
            items={tabItems}
            value={activeCategory ?? "all"}
            ariaLabel="Kategori webinar"
          />

          <section aria-labelledby="webinar-upcoming-heading" className="mt-10 md:mt-12">
            <h2
              id="webinar-upcoming-heading"
              className="text-h4 text-(--color-fg)"
            >
              Akan datang
            </h2>
            {listing.upcoming.length > 0 ? (
              <div className="mt-4">
                {listing.upcoming.map((event) => (
                  <EventRow key={event.id} event={event} headingAs="h3" />
                ))}
              </div>
            ) : (
              <p className="mt-4 rounded-lg border border-(--color-divider) bg-(--color-surface) px-6 py-8 text-body text-(--color-fg-muted)">
                Jadwal berikutnya lagi disiapin.
              </p>
            )}
          </section>

          <section aria-labelledby="webinar-past-heading" className="mt-12 md:mt-16">
            <h2
              id="webinar-past-heading"
              className="text-h4 text-(--color-fg)"
            >
              Sebelumnya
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
            <div className="mt-10 flex flex-col items-center gap-5 border-t border-(--color-divider) pt-8">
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
