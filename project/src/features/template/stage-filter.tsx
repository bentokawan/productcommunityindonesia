import Link from "next/link";
import { cva } from "class-variance-authority";
import { STAGES } from "@/content/stages";

const pillVariants = cva(
  "inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] px-4 py-2 text-tab transition-colors duration-(--duration-fast) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus)",
  {
    variants: {
      active: {
        true: "border-brand-500 bg-brand-500 text-ink-900",
        false:
          "border-(--color-outline-subtle) bg-transparent text-(--color-fg-muted) hover:border-(--color-outline) hover:text-(--color-fg)",
      },
    },
    defaultVariants: {
      active: false,
    },
  },
);

export interface StageFilterProps {
  activeStage: number | null;
  /** Optional base path before query string (e.g. "/template"). */
  basePath?: string;
  className?: string;
}

/** C-64 StageFilter: URL-driven 5-stage product lifecycle filter (?tahap=1..5). */
export function StageFilter({
  activeStage,
  basePath = "",
  className,
}: StageFilterProps) {
  const allHref = basePath || "/template";

  return (
    <nav aria-label="Filter tahap produk" className={className}>
      <ul className="flex flex-wrap items-center gap-2">
        <li>
          <Link
            href={allHref}
            aria-current={activeStage === null ? "true" : undefined}
            className={pillVariants({ active: activeStage === null })}
          >
            Semua
          </Link>
        </li>
        {STAGES.map((stage) => {
          const isActive = activeStage === stage.n;
          return (
            <li key={stage.n}>
              <Link
                href={`${basePath}?tahap=${stage.n}`}
                aria-current={isActive ? "true" : undefined}
                className={pillVariants({ active: isActive })}
              >
                <span className="text-mono opacity-75">
                  {String(stage.n).padStart(2, "0")}
                </span>
                <span>{stage.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
