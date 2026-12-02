import { cva } from "class-variance-authority";
import { Button } from "@/components/ui/button";
import { TrackedCtaButton } from "@/components/ui/tracked-cta";
import type { EventPriceState } from "@/lib/events/state";
import { cn } from "@/lib/utils";

const priceBoxVariants = cva(
  "rounded-xl border-[1.5px] bg-(--color-surface) p-6 md:p-7",
  {
    variants: {
      state: {
        berbayar: "border-(--color-border)",
        gratis: "border-(--color-border)",
        penuh: "border-(--color-outline-subtle)",
        selesai: "border-(--color-divider)",
      },
    },
    defaultVariants: {
      state: "berbayar",
    },
  },
);

export interface PriceBoxRow {
  label: string;
  value: string | null;
}

export interface PriceBoxProps {
  id?: string;
  state: EventPriceState;
  priceLabel: string;
  priceOriginalLabel?: string | null;
  note?: string | null;
  /** Small print under the buttons (payment method etc). */
  footnote?: string | null;
  rows: readonly PriceBoxRow[];
  ctaHref: string | null;
  whatsappHref?: string | null;
  className?: string;
}

function isExternalHref(href: string | null): boolean {
  return Boolean(href && /^https?:\/\//.test(href));
}

/** C-55 PriceBox: 4-state registration card matching Figma frame 2851:3849. */
export function PriceBox({
  id,
  state,
  priceLabel,
  priceOriginalLabel,
  note,
  footnote,
  rows,
  ctaHref,
  whatsappHref,
  className,
}: PriceBoxProps) {
  const visibleRows = rows.filter(
    (row): row is { label: string; value: string } =>
      row.value !== null && row.value.trim().length > 0,
  );

  const eyebrow = state === "selesai" ? "STATUS" : "HARGA TIKET";
  const displayPrice =
    state === "gratis" || priceLabel.toUpperCase() === "GRATIS"
      ? "Gratis"
      : priceLabel;

  const ctaLabel =
    state === "berbayar"
      ? "Daftar sekarang"
      : state === "gratis"
        ? "Daftar gratis"
        : state === "penuh"
          ? "Masuk waiting list"
          : "Lihat jadwal berikutnya";

  const resolvedCtaHref =
    state === "selesai" ? (ctaHref ?? "/webinar") : ctaHref;
  const ctaExternal = isExternalHref(resolvedCtaHref);
  const ctaVariant =
    state === "selesai" || state === "penuh" ? "dark" : "primary";

  return (
    <aside id={id} className={cn(priceBoxVariants({ state }), className)}>
      <p className="text-mono tracking-[0.12em] uppercase text-(--color-accent)">
        {eyebrow}
      </p>

      {state === "selesai" ? (
        <div className="mt-3">
          <p className="text-h4 text-(--color-fg)">Sesi ini udah selesai</p>
          <p className="mt-2 text-small text-(--color-fg-muted)">
            Rekaman tersedia buat peserta yang udah daftar.
          </p>
        </div>
      ) : (
        <div className="mt-3">
          <div className="flex flex-wrap items-baseline gap-3">
            <p className="text-h3 text-(--color-fg)">{displayPrice}</p>
            {priceOriginalLabel && (
              <s className="text-meta text-(--color-fg-muted)">
                {priceOriginalLabel}
              </s>
            )}
          </div>
          {state === "penuh" ? (
            <p className="mt-2 text-small text-(--color-fg-muted)">
              Kuota udah penuh. Masuk waiting list, nanti dikabarin kalau ada
              slot.
            </p>
          ) : note ? (
            <p className="mt-2 text-small text-(--color-fg-muted)">{note}</p>
          ) : state === "gratis" ? (
            <p className="mt-2 text-small text-(--color-fg-muted)">
              Terbuka buat umum. Daftar dulu biar dapet link Zoom.
            </p>
          ) : null}
        </div>
      )}

      {visibleRows.length > 0 && (
        <dl className="mt-6 divide-y divide-(--color-divider) border-y border-(--color-divider)">
          {visibleRows.map((row) => (
            <div
              key={row.label}
              className="flex items-baseline justify-between gap-4 py-3 text-meta"
            >
              <dt className="text-(--color-fg-muted)">{row.label}</dt>
              <dd className="text-right font-semibold text-(--color-fg)">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      <div className="mt-6 flex flex-col gap-3">
        {resolvedCtaHref ? (
          <TrackedCtaButton
            location="price_box"
            target="webinar"
            variant={ctaVariant}
            fullWidth
            href={resolvedCtaHref}
            external={ctaExternal}
          >
            {ctaLabel}
          </TrackedCtaButton>
        ) : (
          <Button variant={ctaVariant} fullWidth disabled>
            {ctaLabel}
          </Button>
        )}

        {whatsappHref && (
          <TrackedCtaButton
            location="price_box"
            target="whatsapp"
            variant="outline"
            fullWidth
            href={whatsappHref}
            external
          >
            Tanya admin via WhatsApp
          </TrackedCtaButton>
        )}
      </div>

      {footnote && state !== "selesai" && state !== "penuh" && (
        <p className="mt-4 text-small text-(--color-fg-muted)">{footnote}</p>
      )}
    </aside>
  );
}
