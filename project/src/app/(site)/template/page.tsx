import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteNavbar } from "@/components/layout/site-navbar";
import { TemplateListing } from "@/features/template/template-listing";
import { parseListingParams } from "@/lib/queries/listing-params";
import { getSiteLinks } from "@/lib/queries/site";
import { getTemplateListing } from "@/lib/queries/templates";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Template Kerja Produk",
  description:
    "Kumpulan template Notion, Google Docs, Figma, dan FigJam siap pakai di setiap tahap kerja produk digital.",
  path: "/template",
});

interface TemplateListingPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function TemplateListingPage({
  searchParams,
}: TemplateListingPageProps) {
  const { stage } = parseListingParams(await searchParams);

  const [links, listing] = await Promise.all([
    getSiteLinks(),
    getTemplateListing({ stage }),
  ]);

  return (
    <>
      <div data-tone="dark" className="bg-(--color-bg) text-(--color-fg)">
        <SiteNavbar
          whatsappUrl={links.whatsappUrl}
          instagramUrl={links.instagramUrl}
        />
      </div>

      <main id="konten" tabIndex={-1} className="outline-none">
        <TemplateListing listing={listing} activeStage={stage} />
      </main>

      <SiteFooter links={links} />
    </>
  );
}
