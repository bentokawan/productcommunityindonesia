import Image from "next/image";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { Accordion } from "@/components/ui/accordion";
import { BenefitList } from "@/components/ui/benefit-list";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { ChipList } from "@/components/ui/chip-list";
import { NumberedList } from "@/components/ui/numbered-list";
import { BundleBanner } from "@/features/template/bundle-banner";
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

  const metaRows = [
    { label: "Tahap", value: template.stageLabel },
    {
      label: "Format",
      value: formatNames.length > 0 ? formatNames.join(", ") : null,
    },
    { label: "Isi", value: template.contentsLabel },
    { label: "Lisensi", value: template.licenseLabel },
    { label: "Terakhir diperbarui", value: template.lastUpdatedLabel },
  ].filter(
    (row): row is { label: string; value: string } =>
      row.value !== null && row.value.trim().length > 0,
  );

  const stickyCtaLabel = purchaseHref
    ? primaryBuyLabel
    : whatsappHref
      ? "Tanya admin via WhatsApp ↗"
      : "Belum tersedia";
  const stickyCtaHref = purchaseHref ?? whatsappHref;

  return (
    <>
      <Section tone="dark" className="pt-8 pb-14 md:pt-10 md:pb-18 xl:pb-24">
        <Container>
          <Breadcrumb
            items={[
              { label: "Beranda", href: "/" },
              { label: "Template", href: "/template" },
              { label: template.title },
            ]}
          />

          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-center xl:grid-cols-[minmax(0,1fr)_28rem]">
            <div>
              <p className="text-mono tracking-[0.12em] uppercase text-brand-500">
                {template.stageLabel}
              </p>

              <h1 className="mt-4 text-display text-balance">
                {template.title}
              </h1>

              <p className="mt-6 max-w-2xl text-lead text-(--color-fg-muted)">
                {template.summary}
              </p>

              {formatNames.length > 0 && (
                <ul
                  aria-label="Format file"
                  className="mt-8 flex flex-wrap gap-2 border-t border-(--color-divider) pt-6"
                >
                  {formatNames.map((label) => (
                    <li
                      key={label}
                      className="rounded-full border border-(--color-outline-subtle) px-3.5 py-1.5 text-chip font-normal text-(--color-fg)"
                    >
                      {label}
                    </li>
                  ))}
                </ul>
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
              {template.description && (
                <div>
                  <h2 className="text-h4 text-(--color-fg)">
                    Tentang template ini
                  </h2>
                  <p className="mt-4 whitespace-pre-line text-body text-(--color-fg-muted)">
                    {template.description}
                  </p>
                </div>
              )}

              <NumberedList
                items={template.sections}
                heading="Isi di dalamnya"
              />

              <BenefitList
                items={template.benefits}
                heading="Yang bakal kamu dapet"
              />

              {template.audiences.length > 0 && (
                <div>
                  <h2 className="text-h4 text-(--color-fg)">
                    Cocok buat kamu yang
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
                    defaultOpenAll={false}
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
                <p className="text-mono tracking-[0.12em] uppercase text-(--color-fg-muted)">
                  HARGA TEMPLATE
                </p>

                <p className="mt-3 text-h3 text-(--color-fg)">{displayPrice}</p>

                {metaRows.length > 0 && (
                  <dl className="mt-6 divide-y divide-(--color-divider) border-y border-(--color-divider)">
                    {metaRows.map((row) => (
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
                </div>
              </aside>
            </div>
          </div>

          {template.bundle && (
            <BundleBanner bundle={template.bundle} className="mt-16" />
          )}
        </Container>
      </Section>

      {template.related.length > 0 && (
        <Section tone="muted">
          <Container>
            <h2 className="text-h3 text-(--color-fg)">Template lainnya</h2>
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
