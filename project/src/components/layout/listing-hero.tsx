import type { ReactNode } from "react";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb";

export interface ListingHeroStat {
  id?: string;
  value: string;
  label: string;
}

export interface ListingHeroProps {
  breadcrumb: BreadcrumbItem[];
  title: string;
  description?: string;
  /** Up to three stat chips; empty hides the row. */
  stats?: ListingHeroStat[];
  /** Optional slot under the stats (e.g. SearchField). */
  children?: ReactNode;
}

/** C-52 ListingHero: breadcrumb + h1 + sub + stat chips. */
export function ListingHero({
  breadcrumb,
  title,
  description,
  stats = [],
  children,
}: ListingHeroProps) {
  return (
    <Section tone="dark" className="pt-8 pb-10 md:pt-10 md:pb-12 xl:pb-14">
      <Container>
        <Breadcrumb items={breadcrumb} />
        <h1 className="mt-4 max-w-[20ch] text-h2 text-balance">{title}</h1>
        {description && (
          <p className="mt-4 max-w-[40rem] text-lead text-(--color-fg-muted)">
            {description}
          </p>
        )}
        {stats.length > 0 && (
          <dl className="mt-7 flex flex-wrap gap-x-10 gap-y-4 md:gap-x-14">
            {stats.map((stat) => (
              <div key={stat.id ?? stat.label} className="flex flex-col-reverse gap-2">
                <dt className="text-mono tracking-[0.12em] uppercase text-(--color-fg-muted)">
                  {stat.label}
                </dt>
                <dd className="text-stat text-(--color-accent)">{stat.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {children && <div className="mt-10">{children}</div>}
      </Container>
    </Section>
  );
}
