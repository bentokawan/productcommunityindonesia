import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { TemplateCard } from "@/features/template/template-card";
import type { TemplateCard as TemplateCardModel } from "@/lib/queries/mappers";

export interface TemplateSectionProps {
  templates: TemplateCardModel[];
}

export function TemplateSection({ templates }: TemplateSectionProps) {
  const featured = templates.slice(0, 3);

  return (
    <Section tone="light" id="template">
      <Container>
        <SectionHeading
          align="center"
          eyebrow="TEMPLATE"
          title={
            <>
              Kerja lebih rapi pakai <em>template PCI.</em>
            </>
          }
          description="PRD, roadmap, sampai retro, disusun dari cara kerja praktisi dan dibagi per tahap sesuai logo PCI. Ada yang gratis, ada yang berbayar."
        />

        {featured.length > 0 ? (
          <div
            data-reveal-group=""
            className="mt-8 grid grid-cols-1 gap-6 md:mt-10 md:grid-cols-2 xl:mt-12 xl:grid-cols-3"
          >
            {featured.map((template) => (
              <TemplateCard key={template.id} template={template} />
            ))}
          </div>
        ) : (
          <p className="py-12 text-center text-body text-(--color-fg-muted)">
            Template PCI lagi disiapin, pantengin terus ya!
          </p>
        )}

        <div className="mt-10 flex justify-center">
          <Button variant="outline" href="/template">
            Lihat semua template
          </Button>
        </div>
      </Container>
    </Section>
  );
}
