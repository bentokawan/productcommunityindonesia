"use client";

import { ArrowUpRight } from "lucide-react";
import { MotionCard } from "@/components/motion/motion-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { trackCtaClick, trackWebinarIgClick } from "@/lib/analytics";
import type { WebinarCardData } from "@/lib/queries/mappers";

export interface NextWebinarBannerProps {
  next: WebinarCardData | null;
  instagramUrl: string;
  instagramHandle: string;
}

export function NextWebinarBanner({
  next,
  instagramUrl,
  instagramHandle,
}: NextWebinarBannerProps) {
  if (!next) {
    return (
      <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-3 rounded-lg border border-(--color-border) bg-(--color-surface)/60 px-4 py-3 text-meta text-(--color-fg-muted)">
        <p className="flex items-center gap-2.5">
          <span
            className="h-2 w-2 shrink-0 rounded-full bg-brand-500"
            aria-hidden="true"
          />
          <span>
            Sesi berikutnya lagi disiapin — update jadwal diumumin duluan di
            Instagram{" "}
            <span className="font-medium text-(--color-fg)">
              {instagramHandle}
            </span>
            .
          </span>
        </p>
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackCtaClick("webinar_banner", "instagram")}
          className="inline-flex shrink-0 items-center gap-1 font-bold text-(--color-accent) hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus)"
        >
          <span>Follow Instagram</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    );
  }

  return (
    <MotionCard index={0}>
      <div className="rounded-xl border-[1.5px] border-brand-500/50 bg-(--color-surface) p-6 md:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <Badge variant="status">WEBINAR BERIKUTNYA</Badge>
            <h3 className="mt-4 text-h4 text-(--color-fg)">{next.title}</h3>
            <p className="mt-2 max-w-175 text-body text-(--color-fg-muted)">
              <span aria-hidden="true">📅</span> {next.formattedDate} ·{" "}
              {next.speakers}
            </p>
          </div>

          <div className="shrink-0">
            <Button
              variant="outline"
              external
              href={next.instagramUrl}
              onClick={() => trackWebinarIgClick(next.slug)}
              className="w-full lg:w-auto"
            >
              Lihat di IG
            </Button>
          </div>
        </div>
      </div>
    </MotionCard>
  );
}
