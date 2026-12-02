import { Container } from "@/components/layout/container";
import type { PartnerViewModel } from "@/lib/queries/mappers";

export interface PartnerStripProps {
  partners: PartnerViewModel[];
  speakerCompanies?: PartnerViewModel[];
}

function PartnerRow({
  label,
  items,
}: {
  label: string;
  items: PartnerViewModel[];
}) {
  if (items.length === 0) return null;

  return (
    <div className="grid grid-cols-1 items-center gap-4 py-6 first:pt-0 last:pb-0 lg:grid-cols-[220px_1fr] lg:gap-10">
      <p className="text-center text-meta font-semibold text-(--color-fg-muted) lg:text-left">
        {label}
      </p>
      <ul
        data-reveal-group=""
        className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 lg:justify-start lg:gap-x-10"
      >
        {items.map((partner) => (
          <li
            key={partner.id}
            className="text-base font-bold tracking-[-0.01em] text-(--color-fg)/80 md:text-lg"
          >
            {partner.url ? (
              <a
                href={partner.url}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors duration-(--duration-fast) hover:text-(--color-fg) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-focus)"
              >
                {partner.name}
              </a>
            ) : (
              partner.name
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PartnerStrip({
  partners,
  speakerCompanies = [],
}: PartnerStripProps) {
  if (partners.length === 0 && speakerCompanies.length === 0) return null;

  return (
    <section
      aria-label="Kolaborasi dan praktisi"
      data-tone="muted"
      className="border-b border-(--color-border) bg-(--color-bg) py-10 text-(--color-fg) md:py-12"
    >
      <Container>
        <div className="divide-y divide-(--color-border)">
          <PartnerRow label="Pernah berkolaborasi bareng" items={partners} />
          <PartnerRow label="Praktisi yang sharing" items={speakerCompanies} />
        </div>
      </Container>
    </section>
  );
}
