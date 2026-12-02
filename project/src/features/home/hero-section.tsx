"use client";

import Image from "next/image";
import { Fragment } from "react";
import { Container } from "@/components/layout/container";
import { SiteNavbar } from "@/components/layout/site-navbar";
import { CountUp } from "@/components/motion/count-up";
import { HeroIntro } from "@/components/motion/hero-intro";
import { SplitWordsHeading } from "@/components/motion/split-words-heading";
import { Button } from "@/components/ui/button";
import { HeroSlider } from "@/features/home/hero-slider";
import {
  PartnerStrip,
  type PartnerEventRef,
} from "@/features/home/partner-strip";
import { trackCtaClick } from "@/lib/analytics";
import type { SiteLinks } from "@/content/fallback-links";
import type {
  PartnerViewModel,
  SlideViewModel,
  StatViewModel,
} from "@/lib/queries/mappers";

export interface HeroSectionProps {
  links: SiteLinks;
  stats: StatViewModel[];
  slides: SlideViewModel[];
  partners: PartnerViewModel[];
  speakerCompanies?: PartnerViewModel[];
  events?: PartnerEventRef[];
}

export function HeroSection({
  links,
  stats,
  slides,
  partners,
  speakerCompanies = [],
  events = [],
}: HeroSectionProps) {
  return (
    <>
      <HeroIntro
        id="top"
        data-tone="dark"
        className="relative overflow-hidden bg-(--color-bg) text-(--color-fg)"
      >
      {/* Decorative hero ornaments positioned per Figma artboard coordinates */}
      <Image
        src="/ornaments/hero-circle-main.svg"
        alt=""
        width={1296}
        height={1296}
        aria-hidden="true"
        className="pointer-events-none absolute -top-[360px] left-[45%] hidden select-none lg:block"
      />
      <div className="relative flex flex-col lg:min-h-[100svh] lg:justify-between">
        <SiteNavbar
          whatsappUrl={links.whatsappUrl}
          instagramUrl={links.instagramUrl}
        />

        <section className="flex flex-1 items-center pt-10 pb-10 md:pt-14 md:pb-14 lg:py-10 xl:py-14">
          <Container>
            <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14 xl:grid-cols-[minmax(0,520px)_460px] xl:justify-between">
              <div>
                <p
                  data-intro=""
                  className="flex items-center gap-2 text-meta font-semibold text-(--color-accent)"
                >
                  <span aria-hidden="true">💡</span>
                  <span>Step by step, sampai idenya nyala</span>
                </p>

                <SplitWordsHeading
                  as="h1"
                  mode="mount"
                  className="mt-4 max-w-150 text-display heading-em text-(--color-fg) xl:mt-5"
                >
                  Belajar &amp; Bertumbuh Bersama{" "}
                  <em>Komunitas Product Indonesia</em>
                </SplitWordsHeading>

                <p
                  data-intro=""
                  className="mt-5 max-w-120 text-lead text-(--color-fg-muted)"
                >
                  Dari diskusi hingga kolaborasi nyata, kami hadir untuk
                  mendukung perjalananmu menjadi praktisi produk yang adaptif dan
                  relevan di industri digital.
                </p>

                <div
                  data-intro=""
                  className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4"
                >
                  <Button
                    variant="primary"
                    external
                    href={links.whatsappUrl}
                    onClick={() => trackCtaClick("hero", "whatsapp")}
                    className="w-full sm:w-auto"
                  >
                    Gabung Grup WhatsApp
                  </Button>
                  <Button
                    variant="outline"
                    href="#webinar"
                    onClick={() => trackCtaClick("hero", "webinar")}
                    className="w-full sm:w-auto"
                  >
                    Lihat Webinar
                  </Button>
                </div>

                {stats.length > 0 && (
                  <dl
                    data-intro=""
                    className="mt-9 flex flex-wrap items-center gap-10"
                  >
                    {stats.map((stat) => (
                      <Fragment key={stat.id}>
                        <div>
                          <dt className="text-stat text-(--color-fg)">
                            <CountUp value={stat.value} />
                          </dt>
                          <dd className="mt-1.5 max-w-37.5 text-meta font-medium text-(--color-fg-muted)">
                            {stat.label}
                          </dd>
                        </div>
                      </Fragment>
                    ))}
                  </dl>
                )}
              </div>

              <div data-intro-media="">
                <HeroSlider slides={slides} />
              </div>
            </div>
          </Container>
        </section>
      </div>
    </HeroIntro>
    <PartnerStrip
      partners={partners}
      speakerCompanies={speakerCompanies}
      events={events}
    />
    </>
  );
}
