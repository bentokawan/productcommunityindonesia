import Image from "next/image";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { Accordion } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { BenefitList } from "@/components/ui/benefit-list";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ChipList } from "@/components/ui/chip-list";
import { NumberedList } from "@/components/ui/numbered-list";
import { PriceBox, type PriceBoxRow } from "@/features/webinar/price-box";
import { SpeakerBlock } from "@/features/webinar/speaker-block";
import { StickyCtaBar } from "@/features/webinar/sticky-cta-bar";
import { WebinarCard } from "@/features/webinar/webinar-card";
import type { EventDetail } from "@/lib/queries/mappers";
import { formatEventTime } from "@/lib/utils";

const PRICE_BOX_ID = "event-price-box";

export interface EventDetailProps {
  event: EventDetail;
  adminWhatsappUrl: string | null;
}

export function buildPriceBoxRows(
  event: EventDetail,
  extraRows: PriceBoxRow[] = [],
): PriceBoxRow[] {
  const rows: PriceBoxRow[] =
    event.priceState === "selesai" || event.priceState === "penuh"
      ? [{ label: "Tanggal", value: event.formattedDate }, ...extraRows]
      : [
          { label: "Tanggal", value: event.formattedDate },
          { label: "Waktu", value: formatEventTime(event.startsAt) },
          { label: "Format", value: event.formatLabel },
          { label: "Durasi", value: event.durationLabel },
          ...extraRows,
        ];

  if (event.priceState === "selesai") {
    if (event.participantCount > 0) {
      rows.push({
        label: "Peserta",
        value: `${event.participantCount} orang`,
      });
    }
  } else if (event.capacity !== null && event.capacity > 0) {
    rows.push({
      label: "Kuota",
      value:
        event.priceState === "penuh"
          ? `${event.participantCount} / ${event.capacity} peserta`
          : `${event.capacity} peserta`,
    });
  }

  return rows;
}

export function getStickyCtaCopy(event: EventDetail): {
  priceLabel: string;
  ctaLabel: string;
  ctaHref: string | null;
} {
  if (event.priceState === "selesai") {
    return {
      priceLabel: "Sesi selesai",
      ctaLabel: "Lihat jadwal berikutnya",
      ctaHref: "/webinar",
    };
  }
  if (event.priceState === "penuh") {
    return {
      priceLabel: event.priceLabel,
      ctaLabel: "Masuk waiting list",
      ctaHref: event.registrationUrl,
    };
  }
  if (event.priceState === "gratis") {
    return {
      priceLabel: "Gratis",
      ctaLabel: "Daftar gratis",
      ctaHref: event.registrationUrl,
    };
  }
  return {
    priceLabel: event.priceLabel,
    ctaLabel: "Daftar sekarang",
    ctaHref: event.registrationUrl,
  };
}

export function EventDetailSingle({
  event,
  adminWhatsappUrl,
}: EventDetailProps) {
  const priceRows = buildPriceBoxRows(event);
  const sticky = getStickyCtaCopy(event);
  const whatsappHref = adminWhatsappUrl?.trim() ? adminWhatsappUrl.trim() : null;
  const ctaHref =
    event.priceState === "selesai" ? "/webinar" : event.registrationUrl;

  return (
    <>
      <Section tone="dark" flush className="pt-4 pb-10 md:pt-6 md:pb-12 xl:pb-16">
        <Container>
          <Breadcrumb
            items={[
              { label: "Webinar", href: "/webinar" },
              ...(event.categoryName
                ? [
                    {
                      label: event.categoryName,
                      href: `/webinar?kategori=${event.categorySlug}`,
                    },
                  ]
                : []),
              { label: event.title },
            ]}
          />

          <div className="mt-4 grid gap-8 lg:gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-center xl:grid-cols-[minmax(0,1fr)_25rem]">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                {event.categoryName && (
                  <Badge variant="chip">{event.categoryName}</Badge>
                )}
                {event.editionLabel && (
                  <span className="text-mono tracking-[0.12em] uppercase text-(--color-fg-muted)">
                    {event.editionLabel}
                  </span>
                )}
              </div>

              <h1 className="mt-5 text-display text-balance">{event.title}</h1>

              {event.summary && (
                <p className="mt-6 max-w-2xl text-lead text-(--color-fg-muted)">
                  {event.summary}
                </p>
              )}

              <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-5 border-t border-(--color-divider) pt-6 text-meta">
                <div>
                  <dt className="text-mono tracking-[0.1em] uppercase text-(--color-fg-muted)">
                    Tanggal
                  </dt>
                  <dd className="mt-1 font-semibold text-(--color-fg)">
                    {event.formattedDate}
                  </dd>
                </div>
                <div>
                  <dt className="text-mono tracking-[0.1em] uppercase text-(--color-fg-muted)">
                    Waktu
                  </dt>
                  <dd className="mt-1 font-semibold text-(--color-fg)">
                    {formatEventTime(event.startsAt)}
                  </dd>
                </div>
                {event.formatLabel && (
                  <div>
                    <dt className="text-mono tracking-[0.1em] uppercase text-(--color-fg-muted)">
                      Format
                    </dt>
                    <dd className="mt-1 font-semibold text-(--color-fg)">
                      {event.formatLabel}
                    </dd>
                  </div>
                )}
                {event.durationLabel && (
                  <div>
                    <dt className="text-mono tracking-[0.1em] uppercase text-(--color-fg-muted)">
                      Durasi
                    </dt>
                    <dd className="mt-1 font-semibold text-(--color-fg)">
                      {event.durationLabel}
                    </dd>
                  </div>
                )}
                {event.partner && (
                  <div>
                    <dt className="text-mono tracking-[0.1em] uppercase text-(--color-fg-muted)">
                      Kolaborasi
                    </dt>
                    <dd className="mt-1 font-semibold text-(--color-fg)">
                      {event.partner.name} × PCI
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-xl lg:max-w-none border border-(--color-divider) bg-ink-900">
              <Image
                src={event.posterUrl}
                alt={event.title}
                fill
                priority
                sizes="(min-width: 1280px) 400px, (min-width: 1024px) 352px, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </Container>
      </Section>

      <Section tone="light">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_25rem]">
            <div className="space-y-12">
              {event.description && (
                <div>
                  <h2 className="text-h4 text-(--color-fg)">Tentang sesi ini</h2>
                  <p className="mt-4 whitespace-pre-line text-body text-(--color-fg-muted)">
                    {event.description}
                  </p>
                </div>
              )}

              <NumberedList items={event.agenda} heading="Yang bakal dibahas" />

              <BenefitList items={event.benefits} heading="Yang kamu dapet" />

              {event.audiences.length > 0 && (
                <div>
                  <h2 className="text-h4 text-(--color-fg)">
                    Cocok buat kamu yang
                  </h2>
                  <ChipList
                    items={event.audiences}
                    label="Cocok buat"
                    className="mt-6"
                  />
                </div>
              )}

              <SpeakerBlock speakers={event.speakers} heading="Pembicara" />

              {event.faqs.length > 0 && (
                <div>
                  <h2 className="text-h4 text-(--color-fg)">Pertanyaan umum</h2>
                  <Accordion
                    items={event.faqs}
                    defaultOpenAll={false}
                    className="mt-6"
                  />
                </div>
              )}
            </div>

            <div className="lg:sticky lg:top-24">
              <PriceBox
                id={PRICE_BOX_ID}
                state={event.priceState}
                priceLabel={event.priceLabel}
                priceOriginalLabel={event.priceOriginalLabel}
                note={event.priceNote}
                footnote={event.paymentNote}
                rows={priceRows}
                ctaHref={ctaHref}
                whatsappHref={whatsappHref}
              />
            </div>
          </div>
        </Container>
      </Section>

      <RelatedSessions events={event.related} />

      <StickyCtaBar
        targetId={PRICE_BOX_ID}
        priceLabel={sticky.priceLabel}
        meta={event.formattedDate}
        ctaLabel={sticky.ctaLabel}
        ctaHref={sticky.ctaHref}
      />
    </>
  );
}

function RelatedSessions({ events }: { events: EventDetail["related"] }) {
  if (events.length === 0) return null;

  return (
    <Section tone="dark">
      <Container>
        <p className="text-mono tracking-[0.12em] uppercase text-(--color-accent)">
          Sesi lainnya
        </p>
        <h2 className="mt-3 text-h3 text-(--color-fg)">
          Lanjut belajar dari praktisi lain.
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {events.map((item, index) => (
            <WebinarCard key={item.id} event={item} index={index} />
          ))}
        </div>
      </Container>
    </Section>
  );
}
