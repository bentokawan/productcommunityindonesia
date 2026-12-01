import { Container } from "@/components/layout/container";
import type { PartnerViewModel } from "@/lib/queries/mappers";
import { cn } from "@/lib/utils";

export interface PartnerStripProps {
  partners: PartnerViewModel[];
  speakerCompanies?: PartnerViewModel[];
}

function PartnerRow({
  label,
  items,
  muted = false,
}: {
  label: string;
  items: PartnerViewModel[];
  muted?: boolean;
}) {
  if (items.length === 0) return null;

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-10">
      <p className="shrink-0 text-meta font-semibold tracking-[0.06em] text-(--color-fg-muted) lg:w-60">
        {label}
      </p>
      <ul className="flex flex-wrap items-center gap-x-8 gap-y-2.5 xl:gap-x-10">
        {items.map((partner) => (
          <li
            key={partner.id}
            className={cn(
              "text-lg font-bold md:text-xl",
              muted ? "text-(--color-fg)/50" : "text-(--color-fg)/60",
            )}
          >
            {partner.url ? (
              <a
                href={partner.url}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-(--color-fg) hover:underline underline-offset-4 active:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus)"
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
    <div className="border-t border-(--color-divider) py-8 md:py-9">
      <Container>
        <div className="flex flex-col gap-6">
          <PartnerRow label="Pernah berkolaborasi bareng" items={partners} />
          <PartnerRow
            label="Praktisi yang sharing"
            items={speakerCompanies}
            muted
          />
        </div>
      </Container>
    </div>
  );
}
