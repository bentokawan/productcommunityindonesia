import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import type { Bundle } from "@/lib/queries/mappers";
import { cn } from "@/lib/utils";

export interface BundleBannerProps {
  bundle: Bundle;
  /** Optional anchor or route to inspect bundle contents. */
  detailHref?: string | null;
  className?: string;
}

/** C-65 BundleBanner: full-width bundle promo banner on a dark card. */
export function BundleBanner({
  bundle,
  detailHref,
  className,
}: BundleBannerProps) {
  return (
    <section
      data-tone="dark"
      className={cn(
        "rounded-2xl bg-(--color-bg) p-7 text-(--color-fg) md:p-10 xl:p-12",
        className,
      )}
    >
      <div className="relative flex flex-col gap-4 lg:pr-72">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-0 hidden -translate-y-1/2 lg:block"
        >
          <Logo variant="footer" />
        </div>
        <div className="max-w-2xl">
          <p className="text-mono tracking-[0.12em] uppercase text-brand-500">
            {bundle.eyebrow}
          </p>
          <h2 className="mt-3 text-h3 text-(--color-fg)">{bundle.title}</h2>
          <p className="mt-3 text-lead text-(--color-fg-muted)">{bundle.description}</p>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-4 ">
          <div className="flex flex-wrap items-baseline gap-3">
            <p className="text-h3 text-(--color-fg)">{bundle.priceLabel}</p>
            {bundle.priceOriginalLabel && (
              <s className="text-meta text-(--color-fg-muted)">
                {bundle.priceOriginalLabel}
              </s>
            )}
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            {bundle.purchaseUrl ? (
              <Button
                variant="primary"
                href={bundle.purchaseUrl}
                external
                className="w-full sm:w-auto"
              >
                Beli bundle
              </Button>
            ) : (
              <Button variant="primary" disabled className="w-full sm:w-auto">
                Beli bundle
              </Button>
            )}

            {detailHref && (
              <Button
                variant="outline"
                href={detailHref}
                className="w-full sm:w-auto"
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
