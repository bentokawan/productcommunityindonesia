import Image from "next/image";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { Accordion } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { BenefitList } from "@/components/ui/benefit-list";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ChipList } from "@/components/ui/chip-list";
import { NumberedList } from "@/components/ui/numbered-list";
import {
  EventDetailSingle,
  buildPriceBoxRows,
  getStickyCtaCopy,
  type EventDetailProps,
} from "@/features/webinar/event-detail-single";
import { EventRow } from "@/features/webinar/event-row";
import { PriceBox } from "@/features/webinar/price-box";
import { SessionStrip } from "@/features/webinar/session-strip";
import { SpeakerBlock } from "@/features/webinar/speaker-block";
import { StickyCtaBar } from "@/features/webinar/sticky-cta-bar";

const PRICE_BOX_ID = "class-price-box";

export function EventDetailClass({
  event,
  adminWhatsappUrl,
}: EventDetailProps) {
  // Review Focus 5: multi_session without sessions falls back cleanly to single layout.
  if (event.sessions.length === 0) {
    return (
      <EventDetailSingle event={event} adminWhatsappUrl={adminWhatsappUrl} />
    );
  }

  const priceRows = buildPriceBoxRows(event, [
    { label: "Total sesi", value: `${event.sessions.length} sesi` },
  ]);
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
              { label: "Beranda", href: "/" },
              { label: "Webinar", href: "/webinar" },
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
                <span className="rounded-xs bg-(--color-fg)/10 px-2.5 py-1 text-chip text-(--color-fg)">
                  {event.sessions.length} sesi
                </span>
              </div>

              <h1 className="mt-5 text-display text-balance">{event.title}</h1>

              {event.summary && (
                <p className="mt-6 max-w-2xl text-lead text-(--color-fg-muted)">
                  {event.summary}
                </p>
              )}

              <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-4 border-t border-(--color-divider) pt-6 text-meta">
                <div>
                  <dt className="text-mono tracking-[0.1em] uppercase text-(--color-fg-muted)">
                    Mulai
                  </dt>
                  <dd className="mt-1 font-semibold text-(--color-fg)">
                    {event.formattedDate}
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
                      {event.partner.name}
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

      <Section tone="muted">
        <Container>
          <SessionStrip
            sessions={event.sessions}
            heading="Jadwal & rangkaian sesi"
          />
        </Container>
      </Section>

      <Section tone="light">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_25rem]">
            <div className="space-y-12">
              {event.description && (
                <div>
                  <h2 className="text-h4 text-(--color-fg)">
                    Tentang class ini
                  </h2>
                  <p className="mt-4 whitespace-pre-line text-body text-(--color-fg-muted)">
                    {event.description}
                  </p>
                </div>
              )}

              <SpeakerBlock
                speakers={event.speakers}
                heading="Mentor"
              />

              <NumberedList items={event.agenda} heading="Kurikulum" />

              <BenefitList
                items={event.benefits}
                heading="Cara belajarnya"
              />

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

              {event.faqs.length > 0 && (
                <div>
                  <h2 className="text-h4 text-(--color-fg)">Pertanyaan yang sering muncul</h2>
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

      {event.related.length > 0 && (
        <Section tone="muted">
          <Container>
            <h2 className="text-h3 text-(--color-fg)">Sesi lainnya</h2>
            <div className="mt-6">
              {event.related.map((item) => (
                <EventRow key={item.id} event={item} headingAs="h3" />
              ))}
            </div>
          </Container>
        </Section>
      )}

      <StickyCtaBar
        targetId={PRICE_BOX_ID}
        priceLabel={sticky.priceLabel}
        meta={`${event.sessions.length} sesi · ${event.formattedDate}`}
        ctaLabel={sticky.ctaLabel}
        ctaHref={sticky.ctaHref}
      />
    </>
  );
}
