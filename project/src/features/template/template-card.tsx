import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type {
  TemplateCard as TemplateCardModel,
  TemplateFormat,
} from "@/lib/queries/mappers";
import { cn } from "@/lib/utils";

const FORMAT_LABELS: Record<TemplateFormat, string> = {
  notion: "Notion",
  google_docs: "Google Docs",
  google_sheets: "Google Sheets",
  figma: "Figma",
  figjam: "FigJam",
};

export interface TemplateCardProps {
  template: TemplateCardModel;
  headingAs?: "h2" | "h3";
  className?: string;
}

/** C-63 TemplateCard: card linking to /template/[slug] with branded fallback cover. */
export function TemplateCard({
  template,
  headingAs: Heading = "h3",
  className,
}: TemplateCardProps) {
  return (
    <Link
      href={`/template/${template.slug}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-xl border-[1.5px] border-(--color-border) bg-(--color-surface) transition-colors duration-(--duration-fast) hover:border-(--color-outline-subtle) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus)",
        className,
      )}
    >
      <div className="relative aspect-16/10 w-full overflow-hidden bg-ink-900">
        {template.coverUrl ? (
          <Image
            src={template.coverUrl}
            alt=""
            fill
            sizes="(max-width: 767px) 92vw, (max-width: 1279px) 44vw, 384px"
            className="object-cover transition-transform duration-(--duration-base) ease-(--ease-out) group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col justify-between bg-ink-900 p-5 text-white">
            <span className="text-mono tracking-[0.12em] uppercase text-brand-500">
              PCI · TEMPLATE
            </span>
            <p className="line-clamp-2 text-title text-white">
              {template.title}
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-mono tracking-[0.08em] uppercase text-(--color-accent)">
            {template.stageLabel}
          </span>
          <Badge variant="chip">{template.priceLabel}</Badge>
        </div>

        <Heading className="mt-3 text-title text-(--color-fg) transition-colors duration-(--duration-fast) group-hover:text-(--color-accent)">
          {template.title}
        </Heading>

        <p className="mt-2 line-clamp-2 text-small text-(--color-fg-muted)">
          {template.summary}
        </p>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-3 border-t border-(--color-divider) pt-4">
            <ul className="flex flex-wrap gap-1.5" aria-label="Format file">
              {template.formats.map((format) => (
                <li
                  key={format}
                  className="rounded-xs border border-(--color-border) px-2 py-1 text-chip font-normal text-(--color-fg-muted)"
                >
                  {FORMAT_LABELS[format]}
                </li>
              ))}
            </ul>
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 shrink-0 text-(--color-accent) transition-transform duration-(--duration-fast) group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </div>
        </div>
      </div>
    </Link>
  );
}
