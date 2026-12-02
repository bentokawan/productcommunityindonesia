"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { trackCtaClick } from "@/lib/analytics";
import { cn } from "@/lib/utils";

export interface StickyCtaBarProps {
  /** Element id of the PriceBox to observe. */
  targetId: string;
  priceLabel: string;
  meta?: string | null;
  ctaLabel: string;
  ctaHref: string | null;
  external?: boolean;
  showExternalIcon?: boolean;
  className?: string;
}

/**
 * C-56 StickyCtaBar: mobile bottom CTA that slides in once PriceBox leaves
 * the viewport. Only Client Component added in C-51…C-66.
 */
export function StickyCtaBar({
  targetId,
  priceLabel,
  meta,
  ctaLabel,
  ctaHref,
  external,
  showExternalIcon,
  className,
}: StickyCtaBarProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const target = document.getElementById(targetId);
    if (!target || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) {
          setVisible(!entry.isIntersecting);
        }
      },
      { threshold: 0 },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [targetId]);

  const isExternal = external ?? Boolean(ctaHref && /^https?:\/\//.test(ctaHref));

  return (
    <div
      aria-hidden={!visible}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-(--color-border) bg-(--color-surface) px-4 py-3 shadow-(--shadow-float) transition-transform duration-(--duration-base) ease-(--ease-out) md:hidden",
        visible ? "translate-y-0" : "pointer-events-none translate-y-full",
        className,
      )}
    >
      <div className="mx-auto flex max-w-screen-sm items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate text-title text-(--color-fg)">{priceLabel}</p>
          {meta && (
            <p className="truncate text-small text-(--color-fg-muted)">
              {meta}
            </p>
          )}
        </div>
        {ctaHref ? (
          <Button
            variant="primary"
            href={ctaHref}
            external={isExternal}
            showExternalIcon={showExternalIcon}
            onClick={() => trackCtaClick("sticky_bar", "webinar")}
            tabIndex={visible ? undefined : -1}
            className="shrink-0 px-5 py-3"
          >
            {ctaLabel}
          </Button>
        ) : (
          <Button
            variant="primary"
            disabled
            tabIndex={visible ? undefined : -1}
            className="shrink-0 px-5 py-3"
          >
            {ctaLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
