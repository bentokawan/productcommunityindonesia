import Link from "next/link";
import { Container } from "@/components/layout/container";
import { ListingHero } from "@/components/layout/listing-hero";
import { Section } from "@/components/layout/section";
import { BundleBanner } from "@/features/template/bundle-banner";
import { StageFilter } from "@/features/template/stage-filter";
import { TemplateCard } from "@/features/template/template-card";
import type { TemplateListing as TemplateListingModel } from "@/lib/queries/mappers";

export interface TemplateListingProps {
  listing: TemplateListingModel;
  activeStage?: number;
}

export function TemplateListing({
  listing,
  activeStage,
}: TemplateListingProps) {
  return (
    <>
      <ListingHero
        breadcrumb={[
          { label: "Beranda", href: "/" },
          { label: "Template" },
        ]}
        title="Template product yang siap kamu pakai."
        description="Disusun dari cara kerja praktisi di komunitas. Tinggal duplikat, isi, dan langsung pakai di kerjaan."
        stats={listing.stats}
      />

      <Section tone="light">
        <Container>
          {listing.bundle && (
            <BundleBanner
              bundle={listing.bundle}
              detailHref="#daftar-template"
              className="mb-10 md:mb-12"
            />
          )}

          <div
            id="daftar-template"
            className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <StageFilter
              activeStage={activeStage ?? null}
              basePath="/template"
            />
            <p className="shrink-0 text-meta text-(--color-fg-muted)">
              Urutkan: Terpopuler ↓
            </p>
          </div>

          {listing.items.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {listing.items.map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  headingAs="h2"
                />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-lg border border-(--color-divider) bg-(--color-surface) px-6 py-8 text-body text-(--color-fg-muted)">
              <p>
                {activeStage !== undefined
                  ? "Belum ada template di tahap ini."
                  : "Belum ada template yang tersedia."}
              </p>
              {activeStage !== undefined && (
                <Link
                  href="/template"
                  className="mt-3 inline-block text-meta font-semibold text-(--color-accent) underline-offset-4 hover:underline"
                >
                  Lihat semua template
                </Link>
              )}
            </div>
          )}

          <p className="mt-10 text-small text-(--color-fg-muted)">
            Bayar via QRIS atau transfer bank. Link file dikirim ke email
            setelah pembayaran dikonfirmasi.
          </p>
        </Container>
      </Section>
    </>
  );
}
