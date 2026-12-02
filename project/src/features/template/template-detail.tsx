import Image from "next/image";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { Accordion } from "@/components/ui/accordion";
import { BenefitList } from "@/components/ui/benefit-list";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { ChipList } from "@/components/ui/chip-list";
import { STAGES } from "@/content/stages";
import { NumberedList } from "@/components/ui/numbered-list";
import { TemplateCard } from "@/features/template/template-card";
import { StickyCtaBar } from "@/features/webinar/sticky-cta-bar";
import type {
  TemplateDetail as TemplateDetailModel,
  TemplateFormat,
} from "@/lib/queries/mappers";

const BUY_BOX_ID = "template-buy-box";

const FORMAT_LABELS: Record<TemplateFormat, string> = {
  notion: "Notion",
  google_docs: "Google Docs",
  google_sheets: "Google Sheets",
  figma: "Figma",
  figjam: "FigJam",
};

export interface TemplateDetailProps {
  template: TemplateDetailModel;
  adminWhatsappUrl: string | null;
}

export function TemplateDetail({
  template,
  adminWhatsappUrl,
}: TemplateDetailProps) {
  const purchaseHref = template.purchaseUrl?.trim() || null;
  const whatsappHref = adminWhatsappUrl?.trim() || null;
  const displayPrice =
    template.priceIdr === 0 ? "Gratis" : template.priceLabel;
  const primaryBuyLabel =
    template.priceIdr === 0 ? "Ambil gratis" : "Beli template";

  const formatNames = template.formats.map((format) => FORMAT_LABELS[format]);

  const formatValue =
    formatNames.length > 0 ? formatNames.join(" + ") : null;
  const hasValue = (row: {
    label: string;
    value: string | null;
  }): row is { label: string; value: string } =>
    row.value !== null && row.value.trim().length > 0;

  const metaRows = [
    { label: "Format", value: formatValue },
    { label: "Isi", value: template.contentsLabel },
    {
      label: "Update terakhir",
      value: template.lastUpdatedLabel?.replace(/^\D+, \d+ /, "") ?? null,
    },
    { label: "Lisensi", value: template.licenseLabel },
  ].filter(hasValue);

  const priceRows = [
    { label: "Format", value: formatValue },
    { label: "Isi", value: template.contentsLabel },
  ].filter(hasValue);

  const stickyCtaLabel = purchaseHref
    ? primaryBuyLabel
    : whatsappHref
      ? "Tanya admin via WhatsApp ↗"
      : "Belum tersedia";
  const stickyCtaHref = purchaseHref ?? whatsappHref;

  return (
    <>
      <Section tone="dark" flush className="pt-4 pb-10 md:pt-6 md:pb-12 xl:pb-16">
        <Container>
          <Breadcrumb
            items={[
              { label: "Template", href: "/template" },
              {
                label: `${String(template.stage).padStart(2, "0")} ${
                  STAGES.find((s) => s.n === template.stage)?.name ?? ""
                }`,
                href: `/template?tahap=${template.stage}`,
              },
              { label: template.title },
            ]}
          />

          <div className="mt-4 grid gap-8 lg:gap-12 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-center xl:grid-cols-[minmax(0,1fr)_28rem]">
            <div>
              <ul
                aria-label="Tahap dan format file"
                className="flex flex-wrap gap-2"
              >
                <li className="rounded-sm bg-brand-500/15 px-3 py-1.5 text-mono tracking-[0.12em] uppercase text-brand-500">
                  {template.stageLabel}
                </li>
                {formatNames.map((label) => (
                  <li
                    key={label}
                    className="rounded-sm border border-(--color-outline-subtle) px-3 py-1.5 text-chip font-normal text-(--color-fg)"
                  >
                    {label}
                  </li>
                ))}
              </ul>

              <h1 className="mt-4 text-display text-balance">
                {template.title}
              </h1>

              <p className="mt-6 max-w-2xl text-lead text-(--color-fg-muted)">
                {template.description ?? template.summary}
              </p>

              {metaRows.length > 0 && (
                <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-5 border-t border-(--color-divider) pt-6 text-meta">
                  {metaRows.map((row) => (
                    <div key={row.label}>
                      <dt className="text-mono tracking-[0.1em] uppercase text-(--color-fg-muted)">
                        {row.label}
                      </dt>
                      <dd className="mt-1 font-semibold text-(--color-fg)">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>

            {template.coverUrl ? (
              <div className="relative aspect-16/10 w-full overflow-hidden rounded-xl border border-(--color-divider) bg-ink-900">
                <Image
                  src={template.coverUrl}
                  alt={template.title}
                  fill
                  priority
                  sizes="(min-width: 1280px) 448px, (min-width: 1024px) 384px, 100vw"
                  className="object-cover"
                />
              </div>
            ) : (
              <div
                data-testid="template-cover-placeholder"
                className="flex aspect-16/10 w-full flex-col justify-between overflow-hidden rounded-xl border border-(--color-divider) bg-ink-900 p-6 text-white"
              >
                <span className="text-mono tracking-[0.12em] uppercase text-brand-500">
                  PCI · TEMPLATE
                </span>
                <p className="line-clamp-2 text-h4 text-white">
                  {template.title}
                </p>
              </div>
            )}
          </div>
        </Container>
      </Section>

      <Section tone="light">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_25rem]">
            <div className="space-y-12">
              <NumberedList
                items={template.sections}
                heading="Isi template"
              />

              <BenefitList
                items={template.benefits}
                heading="Yang kamu dapet"
              />

              {template.audiences.length > 0 && (
                <div>
                  <h2 className="text-h4 text-(--color-fg)">
                    Cocok buat
                  </h2>
                  <ChipList
                    items={template.audiences}
                    label="Cocok buat"
                    className="mt-6"
                  />
                </div>
              )}

              {template.faqs.length > 0 && (
                <div>
                  <h2 className="text-h4 text-(--color-fg)">
                    Pertanyaan yang sering muncul
                  </h2>
                  <Accordion
                    items={template.faqs}
                    defaultOpenAll
                    className="mt-6"
                  />
                </div>
              )}
            </div>

            <div className="lg:sticky lg:top-24">
              <aside
                id={BUY_BOX_ID}
                className="rounded-xl border-[1.5px] border-(--color-border) bg-(--color-surface) p-6 md:p-7"
              >
                <p className="text-mono tracking-[0.12em] uppercase text-(--color-accent)">
                  HARGA TEMPLATE
                </p>

                <p className="mt-3 text-h3 text-(--color-fg)">{displayPrice}</p>
                {template.priceIdr > 0 && (
                  <p className="mt-2 text-small text-(--color-fg-muted)">
                    Sekali bayar, bisa dipakai terus.
                  </p>
                )}

                {priceRows.length > 0 && (
                  <dl className="mt-6 divide-y divide-(--color-divider) border-y border-(--color-divider)">
                    {priceRows.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-baseline justify-between gap-4 py-3 text-meta"
                      >
                        <dt className="text-(--color-fg-muted)">{row.label}</dt>
                        <dd className="text-right font-semibold text-(--color-fg)">
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}

                <div className="mt-6 flex flex-col gap-3">
                  {purchaseHref ? (
                    <>
                      <Button
                        variant="primary"
                        fullWidth
                        href={purchaseHref}
                        external
                      >
                        {primaryBuyLabel}
                      </Button>
                      {whatsappHref && (
                        <Button
                          variant="outline"
                          fullWidth
                          href={whatsappHref}
                          external
                        >
                          Tanya admin via WhatsApp
                        </Button>
                      )}
                    </>
                  ) : whatsappHref ? (
                    <Button
                      variant="primary"
                      fullWidth
                      href={whatsappHref}
                      external
                      showExternalIcon={false}
                    >
                      Tanya admin via WhatsApp ↗
                    </Button>
                  ) : (
                    <Button variant="primary" fullWidth disabled>
                      Belum tersedia
                    </Button>
                  )}
                  {template.bundle && (
                    <Button variant="outline" fullWidth href="/template">
                      Ambil bundle 5 tahap · {template.bundle.priceLabel}
                    </Button>
                  )}
                </div>
                {template.priceIdr > 0 && (
                  <p className="mt-4 text-small text-(--color-fg-muted)">
                    Bayar via QRIS atau transfer bank. Link file dikirim ke
                    email setelah pembayaran dikonfirmasi.
                  </p>
                )}
              </aside>
            </div>
          </div>

        </Container>
      </Section>

      {template.related.length > 0 && (
        <Section tone="muted">
          <Container>
            <p className="text-mono tracking-[0.12em] uppercase text-(--color-accent)">
              Template lainnya
            </p>
            <h2 className="mt-3 text-h3 text-(--color-fg)">
              Lanjut ke tahap berikutnya.
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {template.related.map((item) => (
                <TemplateCard key={item.id} template={item} headingAs="h3" />
              ))}
            </div>
          </Container>
        </Section>
      )}

      <StickyCtaBar
        targetId={BUY_BOX_ID}
        priceLabel={displayPrice}
        meta={template.stageLabel}
        ctaLabel={stickyCtaLabel}
        ctaHref={stickyCtaHref}
        showExternalIcon={!purchaseHref && Boolean(whatsappHref) ? false : undefined}
      />
    </>
  );
}
