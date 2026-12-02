import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { cva } from "class-variance-authority";
import { Badge } from "@/components/ui/badge";
import { TrackedCtaLink } from "@/components/ui/tracked-cta";
import type { EventRow as EventRowModel } from "@/lib/queries/mappers";
import { cn } from "@/lib/utils";

const rowVariants = cva(
  "group flex flex-col gap-4 border-t border-(--color-divider) py-6 transition-colors duration-(--duration-fast) last:border-b hover:bg-(--color-fg)/4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus) md:flex-row md:items-center md:gap-6 md:px-4",
  {
    variants: {
      ended: {
        true: "",
        false: "",
      },
    },
    defaultVariants: {
      ended: false,
    },
  },
);

export interface EventRowProps {
  event: EventRowModel;
  headingAs?: "h2" | "h3";
  className?: string;
}

/** C-54 EventRow: scannable listing row linking to /webinar/[slug]. */
export function EventRow({
  event,
  headingAs: Heading = "h3",
  className,
}: EventRowProps) {
  const ended = event.priceState === "selesai";

  return (
    <TrackedCtaLink
      href={`/webinar/${event.slug}`}
      location="event_row"
      target="webinar"
      className={cn(rowVariants({ ended }), className)}
    >
      <div className="relative hidden aspect-square w-20 shrink-0 overflow-hidden rounded-md bg-ink-900 sm:block">
        <Image
          src={event.posterUrl}
          alt=""
          fill
          sizes="80px"
          className="object-cover transition-transform duration-(--duration-base) ease-(--ease-out) group-hover:scale-105"
        />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          {event.categoryName && (
            <Badge variant="chip" className="text-(--color-accent)">
              {event.categoryName}
            </Badge>
          )}
          {event.editionLabel && (
            <span className="text-mono tracking-[0.08em] uppercase text-(--color-fg-muted)">
              {event.editionLabel}
            </span>
          )}
        </div>

        <Heading className="mt-2 text-title text-(--color-fg) transition-colors duration-(--duration-fast) group-hover:text-(--color-accent)">
          {event.title}
        </Heading>

        {event.speakers && (
          <p className="mt-1 text-meta text-(--color-fg-muted)">
            {event.speakers}
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center justify-between gap-4 md:justify-end md:gap-10">
        <div className="flex flex-col items-start gap-1.5 md:w-44">
          <span className="text-mono tracking-[0.08em] uppercase text-(--color-fg-muted)">
            {event.formattedDate.toUpperCase()}
          </span>
          <span className="text-mono font-bold text-(--color-fg)">
            {event.priceLabel}
          </span>
          {ended && (
            <span className="rounded-full border border-(--color-outline-subtle) px-2.5 py-1 text-chip font-normal text-(--color-fg-muted)">
              Selesai
            </span>
          )}
        </div>
        <span
          aria-hidden="true"
          className="inline-flex size-11 items-center justify-center rounded-full border-[1.5px] border-(--color-outline-subtle) text-(--color-fg) transition-transform duration-(--duration-fast) group-hover:translate-x-0.5 group-hover:border-(--color-accent) group-hover:text-(--color-accent)"
        >
          <ArrowRight className="size-4" />
        </span>
      </div>
    </TrackedCtaLink>
  );
}
