import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function MediaCardGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5",
        className,
      )}
    >
      {children}
    </div>
  );
}

export interface MediaCardProps {
  imageUrl: string | null;
  imageAlt?: string;
  fallback?: ReactNode;
  title: string;
  subtitle?: string;
  footer: ReactNode;
  inactive?: boolean;
  className?: string;
}

export function MediaCard({
  imageUrl,
  imageAlt,
  fallback,
  title,
  subtitle,
  footer,
  inactive = false,
  className,
}: MediaCardProps) {
  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-admin-inner border border-admin-line bg-admin-canvas",
        className,
      )}
    >
      <div className="relative flex aspect-4/3 w-full shrink-0 items-center justify-center overflow-hidden bg-admin-surface">
        {imageUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={imageUrl}
            alt={imageAlt ?? title}
            className={cn(
              "h-full w-full object-cover transition-opacity",
              inactive && "opacity-50",
            )}
          />
        ) : (
          <div
            className={cn(
              "flex h-full w-full items-center justify-center text-3xl leading-none",
              inactive && "opacity-50",
            )}
          >
            {fallback ?? "•"}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
        <div className="min-w-0">
          <p className="truncate admin-text-label text-admin-ink">{title}</p>
          {subtitle && (
            <p className="mt-0.5 truncate admin-text-chip font-normal text-admin-text-secondary">
              {subtitle}
            </p>
          )}
        </div>

        <div className="border-t border-admin-line pt-2.5">{footer}</div>
      </div>
    </div>
  );
}
