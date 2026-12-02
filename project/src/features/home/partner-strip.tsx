import { ArrowUpRight } from "lucide-react";
import type { CSSProperties } from "react";
import { Container } from "@/components/layout/container";
import type { PartnerViewModel } from "@/lib/queries/mappers";
import { cn } from "@/lib/utils";

/** Minimal event shape needed to say where a partner appeared. */
export interface PartnerEventRef {
  editionLabel: string;
  speakers: string;
}

export interface PartnerStripProps {
  partners: PartnerViewModel[];
  speakerCompanies?: PartnerViewModel[];
  events?: PartnerEventRef[];
}

/** Editions whose speaker line names this company, e.g. ["#SharingSession7"]. */
export function findPartnerEditions(
  name: string,
  events: PartnerEventRef[],
): string[] {
  const needle = name.toLowerCase().replace(/\.$/, "").trim();
  if (needle.length < 3) return [];
  return events
    .filter((e) => e.speakers.toLowerCase().includes(needle))
    .map((e) => e.editionLabel);
}

interface PartnerItemProps {
  partner: PartnerViewModel;
  hint: string;
  /** The duplicated marquee copy is hidden from assistive tech and the tab order. */
  decorative?: boolean;
}

function PartnerItem({ partner, hint, decorative = false }: PartnerItemProps) {
  const nameClass =
    "inline-flex items-center gap-1 rounded-sm text-base font-bold tracking-[-0.01em] whitespace-nowrap text-(--color-fg) transition-[color,opacity] duration-(--duration-fast) group-hover/row:opacity-35 hover:!opacity-100 hover:text-(--color-accent) focus-visible:!opacity-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-focus) md:text-lg";

  return (
    <li className="group/item relative">
      {partner.url ? (
        <a
          href={partner.url}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={decorative ? -1 : undefined}
          aria-describedby={decorative ? undefined : `hint-${partner.id}`}
          className={nameClass}
        >
          {partner.name}
          <ArrowUpRight
            aria-hidden="true"
            className="size-3.5 opacity-0 transition-opacity group-hover/item:opacity-100"
          />
        </a>
      ) : (
        <span
          tabIndex={decorative ? -1 : 0}
          aria-describedby={decorative ? undefined : `hint-${partner.id}`}
          className={nameClass}
        >
          {partner.name}
        </span>
      )}
      <span
        id={decorative ? undefined : `hint-${partner.id}`}
        role={decorative ? undefined : "tooltip"}
        className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 translate-y-1 rounded-sm bg-ink-900 px-2.5 py-1.5 text-chip font-medium whitespace-nowrap text-white opacity-0 shadow-(--shadow-float) transition-[opacity,translate] duration-(--duration-fast) group-focus-within/item:translate-y-0 group-focus-within/item:opacity-100 group-hover/item:translate-y-0 group-hover/item:opacity-100"
      >
        {hint}
      </span>
    </li>
  );
}

function PartnerRow({
  label,
  fallbackHint,
  items,
  events,
  reverse = false,
}: {
  label: string;
  fallbackHint: string;
  items: PartnerViewModel[];
  events: PartnerEventRef[];
  reverse?: boolean;
}) {
  if (items.length === 0) return null;

  const hintFor = (p: PartnerViewModel) => {
    const editions = findPartnerEditions(p.name, events);
    return editions.length > 0
      ? `Sharing di ${editions.join(", ")}`
      : fallbackHint;
  };

  const list = (decorative: boolean) => (
    <ul
      aria-hidden={decorative || undefined}
      className="flex shrink-0 items-center gap-10 pr-10 md:gap-14 md:pr-14"
    >
      {items.map((p) => (
        <PartnerItem
          key={p.id}
          partner={p}
          hint={hintFor(p)}
          decorative={decorative}
        />
      ))}
    </ul>
  );

  return (
    <div className="grid grid-cols-1 items-center gap-3 lg:grid-cols-[200px_1fr] lg:gap-8">
      <p className="text-meta font-semibold text-(--color-fg-muted)">{label}</p>
      {/* Top padding leaves room for the tooltip; only the inline axis is clipped. */}
      <div className="group/row -mt-9 min-w-0 overflow-x-clip [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)] pt-9">
        <div
          className={cn(
            "flex w-max group-focus-within/row:[animation-play-state:paused]! group-hover/row:[animation-play-state:paused]! motion-safe:animate-partner-marquee motion-reduce:w-full motion-reduce:flex-wrap",
            reverse && "[animation-direction:reverse]!",
          )}
          style={
            { "--marquee-duration": `${items.length * 6}s` } as CSSProperties
          }
        >
          {list(false)}
          <div className="contents motion-reduce:hidden">{list(true)}</div>
        </div>
      </div>
    </div>
  );
}

export function PartnerStrip({
  partners,
  speakerCompanies = [],
  events = [],
}: PartnerStripProps) {
  if (partners.length === 0 && speakerCompanies.length === 0) return null;

  return (
    <section
      aria-label="Kolaborasi dan praktisi"
      data-tone="muted"
      className="border-b border-(--color-border) bg-(--color-bg) py-8 text-(--color-fg) md:py-10"
    >
      <Container>
        <div className="flex flex-col gap-6 md:gap-7">
          <PartnerRow
            label="Pernah berkolaborasi bareng"
            fallbackHint="Partner kolaborasi PCI"
            items={partners}
            events={events}
          />
          <PartnerRow
            label="Praktisi yang sharing"
            fallbackHint="Praktisinya pernah sharing di PCI"
            items={speakerCompanies}
            events={events}
            reverse
          />
        </div>
      </Container>
    </section>
  );
}
