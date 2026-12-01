import { Check } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { PLANS_CONTENT } from "@/content/plans";

export interface PlansSectionProps {
  whatsappUrl: string;
}

/** C-65 PlansSection: "Yang Kamu Dapet" comparing free community access and paid programs/templates. */
export function PlansSection({ whatsappUrl }: PlansSectionProps) {
  return (
    <Section tone="light" id="yang-kamu-dapet">
      <Container>
        <SectionHeading
          align="center"
          eyebrow={PLANS_CONTENT.eyebrow}
          title={
            <>
              {PLANS_CONTENT.titlePrefix}
              <em>{PLANS_CONTENT.titleAccent}</em>
            </>
          }
          description={PLANS_CONTENT.description}
        />

        <div className="mt-8 grid grid-cols-1 gap-6 md:mt-10 lg:grid-cols-2 xl:mt-12">
          {PLANS_CONTENT.tiers.map((tier) => {
            const isDark = tier.highlighted;
            const ctaHref =
              tier.ctaTarget === "whatsapp" ? whatsappUrl : "/webinar";
            const isExternal = tier.ctaTarget === "whatsapp";

            return (
              <Card
                key={tier.id}
                tone={isDark ? "inverse" : "outlined"}
                data-tone={isDark ? "dark" : undefined}
                className="flex flex-col p-7 md:p-9"
              >
                <div className="flex items-center justify-between gap-3">
                  <Badge variant="status" className="text-(--color-accent)">
                    {tier.badge}
                  </Badge>
                  <span className="text-mono uppercase text-(--color-fg-muted)">
                    {tier.priceNote}
                  </span>
                </div>

                <h3 className="mt-5 text-h4 text-(--color-fg)">{tier.title}</h3>
                <p className="mt-2 text-stat text-(--color-accent)">
                  {tier.priceLabel}
                </p>
                <p className="mt-3 text-body text-(--color-fg-muted)">
                  {tier.description}
                </p>

                <ul className="mt-6 flex flex-col gap-3 border-t border-(--color-divider) pt-6">
                  {tier.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-body text-(--color-fg)"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-500/15 text-(--color-accent)"
                      >
                        <Check className="size-3.5" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto flex flex-col gap-3 pt-8 sm:flex-row sm:items-center">
                  <Button
                    variant={isDark ? "primary" : "dark"}
                    external={isExternal}
                    href={ctaHref}
                    className="w-full sm:w-auto"
                  >
                    {tier.ctaLabel}
                  </Button>
                  {tier.secondaryLabel && tier.secondaryHref && (
                    <Button
                      variant="outline"
                      href={tier.secondaryHref}
                      className="w-full sm:w-auto"
                    >
                      {tier.secondaryLabel}
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
