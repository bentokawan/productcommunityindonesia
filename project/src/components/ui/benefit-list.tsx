import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BenefitListProps {
  items: string[];
  /** Section heading; only rendered when there are items. */
  heading?: string;
  className?: string;
}

/** C-58 BenefitList. Renders nothing when empty. */
export function BenefitList({ items, heading, className }: BenefitListProps) {
  if (items.length === 0) return null;

  return (
    <div className={className}>
      {heading && <h2 className="text-h4 text-(--color-fg)">{heading}</h2>}
      <ul className={cn("space-y-3", heading && "mt-6")}>
        {items.map((item, index) => (
          <li key={`${item}-${index}`} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-500/16 text-(--color-accent)"
            >
              <Check className="size-4" />
            </span>
            <span className="text-body text-(--color-fg)">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
