import { Button } from "@/components/ui/button";
import type { Bundle } from "@/lib/queries/mappers";
import { cn } from "@/lib/utils";

export interface BundleBannerProps {
  bundle: Bundle;
  /** Optional anchor or route to inspect bundle contents. */
  detailHref?: string | null;
  className?: string;
}

/** C-65 BundleBanner: full-width bundle promo banner on brand-500 surface. */
export function BundleBanner({
  bundle,
  detailHref,
  className,
}: BundleBannerProps) {
  return (
    <section
      className={cn(
        "rounded-2xl bg-brand-500 p-7 text-ink-900 [--color-focus:var(--color-ink-900)] md:p-10 xl:p-12",
        className,
      )}
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
        <div className="max-w-2xl">
          <p className="text-mono tracking-[0.12em] uppercase text-ink-900/75">
            {bundle.eyebrow}
          </p>
          <h2 className="mt-3 text-h3 text-ink-900">{bundle.title}</h2>
          <p className="mt-3 text-lead text-ink-900/80">{bundle.description}</p>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-4 lg:items-end">
          <div className="flex flex-wrap items-baseline gap-3">
            <p className="text-h3 text-ink-900">{bundle.priceLabel}</p>
            {bundle.priceOriginalLabel && (
              <s className="text-meta text-ink-900/65">
                {bundle.priceOriginalLabel}
              </s>
            )}
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            {bundle.purchaseUrl ? (
              <Button
                variant="dark"
                href={bundle.purchaseUrl}
                external
                className="w-full sm:w-auto"
              >
                Beli bundle
              </Button>
            ) : (
              <Button variant="dark" disabled className="w-full sm:w-auto">
                Beli bundle
              </Button>
            )}

            {detailHref && (
              <Button
                variant="outline"
                href={detailHref}
                className="w-full border-ink-900 text-ink-900 hover:bg-ink-900/8 sm:w-auto"
              >
                Lihat isi bundle
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
