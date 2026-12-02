import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { PLANS_CONTENT } from "@/content/plans";

export interface PlansSectionProps {
  whatsappUrl: string;
  instagramUrl: string;
}

/** C-65 PlansSection: "Yang Kamu Dapet" comparing free community access and per-program classes. */
export function PlansSection({
  whatsappUrl,
  instagramUrl,
}: PlansSectionProps) {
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

        <div
          data-reveal-group=""
          className="mt-8 grid grid-cols-1 gap-6 md:mt-10 lg:grid-cols-2 xl:mt-12"
        >
          {PLANS_CONTENT.tiers.map((tier) => {
            const isDark = tier.highlighted;

            return (
              <Card
                key={tier.id}
                tone={isDark ? "inverse" : "outlined"}
                data-tone={isDark ? "dark" : undefined}
                className="flex flex-col p-7 md:p-10"
              >
                <p className="text-mono uppercase text-(--color-accent)">
                  {tier.eyebrow}
                </p>
                <h3 className="mt-5 text-stat text-(--color-fg)">
                  {tier.title}
                </h3>
                <p className="mt-4 text-body text-(--color-fg-muted)">
                  {tier.description}
                </p>

                <ul className="mt-6 flex flex-col gap-3.5 border-t border-(--color-divider) pt-6">
                  {tier.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-3.5 text-body text-(--color-fg)"
                    >
                      <span
                        aria-hidden="true"
                        className="h-4.5 w-1.5 shrink-0 rounded-full bg-(--color-accent)"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-10">
                  <Button
                    variant={isDark ? "outline" : "dark"}
                    external
                    href={
                      tier.ctaTarget === "whatsapp" ? whatsappUrl : instagramUrl
                    }
                    className="w-full sm:w-auto"
                  >
                    {tier.ctaLabel}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
