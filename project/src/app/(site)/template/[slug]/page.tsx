import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteNavbar } from "@/components/layout/site-navbar";
import { TemplateDetail } from "@/features/template/template-detail";
import { getSiteLinks } from "@/lib/queries/site";
import { getTemplateDetail } from "@/lib/queries/templates";
import {
  buildPageMetadata,
  buildProductJsonLd,
  serializeJsonLd,
} from "@/lib/seo";

interface TemplateDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: TemplateDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const template = await getTemplateDetail(slug);
  if (!template) {
    return { title: "Template tidak ditemukan" };
  }

  return buildPageMetadata({
    title: template.title,
    description: template.description ?? template.summary,
    path: `/template/${template.slug}`,
  });
}

export default async function TemplateDetailPage({
  params,
}: TemplateDetailPageProps) {
  const { slug } = await params;
  const [template, links] = await Promise.all([
    getTemplateDetail(slug),
    getSiteLinks(),
  ]);

  if (!template) {
    notFound();
  }

  const productJsonLd = buildProductJsonLd(template);
  const adminWhatsappUrl = links.adminWhatsappUrl ?? null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(productJsonLd) }}
      />

      <div data-tone="dark" className="bg-(--color-bg) text-(--color-fg)">
        <SiteNavbar
          whatsappUrl={links.whatsappUrl}
          instagramUrl={links.instagramUrl}
        />
      </div>

      <main id="konten" tabIndex={-1} className="outline-none">
        <TemplateDetail
          template={template}
          adminWhatsappUrl={adminWhatsappUrl}
        />
      </main>

      <SiteFooter links={links} />
    </>
  );
}
