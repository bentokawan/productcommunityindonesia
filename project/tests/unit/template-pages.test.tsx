import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { TemplateListing } from "@/features/template/template-listing";
import { TemplateDetail } from "@/features/template/template-detail";
import { ImageUpload } from "@/features/admin/ui/image-upload";
import { TemplateForm } from "@/features/admin/templates/template-form";
import { buildProductJsonLd, serializeJsonLd } from "@/lib/seo";
import type { AdminTemplateWithChildren } from "@/lib/queries/admin/templates";
import type {
  Bundle,
  TemplateCard,
  TemplateDetail as TemplateDetailModel,
  TemplateListing as TemplateListingModel,
} from "@/lib/queries/mappers";

vi.mock("@/features/admin/templates/actions", () => ({
  saveTemplate: vi.fn(),
}));

const html = (node: ReactElement) => renderToStaticMarkup(node);

const sampleBundle: Bundle = {
  id: "bundle-1",
  eyebrow: "HEMAT 40%",
  title: "Ambil bundle 5 tahap · Rp199.000",
  description: "Dapetin semua template dari tahap 1 sampai 5 sekaligus.",
  priceIdr: 199000,
  priceLabel: "Rp199.000",
  priceOriginalIdr: 345000,
  priceOriginalLabel: "Rp345.000",
  purchaseUrl: "https://example.com/beli-bundle",
};

const sampleCardStage1: TemplateCard = {
  id: "tpl-1",
  slug: "user-interview-kit",
  stage: 1,
  stageLabel: "TAHAP 01 · KENALI MASALAH",
  sortOrder: 1,
  title: "User Interview Kit",
  summary: "Panduan wawancara pengguna dari skrip sampai sintesis temuan.",
  priceIdr: 49000,
  priceLabel: "Rp49.000",
  formats: ["notion", "google_docs"],
  coverUrl: null,
};

const sampleCardStage2: TemplateCard = {
  id: "tpl-2",
  slug: "prd-playbook",
  stage: 2,
  stageLabel: "TAHAP 02 · RUMUSKAN",
  sortOrder: 1,
  title: "PRD Playbook",
  summary: "Kerangka PRD ringkas buat menyelaraskan tim produk dan engineering.",
  priceIdr: 79000,
  priceLabel: "Rp79.000",
  formats: ["notion", "figma"],
  coverUrl: "https://example.com/covers/prd.png",
};

const baseListing: TemplateListingModel = {
  stats: [{ id: "st-1", value: "5", label: "TAHAP PRODUK" }],
  bundle: sampleBundle,
  items: [sampleCardStage1, sampleCardStage2],
};

const baseDetail: TemplateDetailModel = {
  ...sampleCardStage2,
  coverUrl: null,
  description: null,
  contentsLabel: "12 halaman Notion + contoh isi",
  licenseLabel: "Pemakaian pribadi & tim",
  lastUpdatedOn: "2026-11-15",
  lastUpdatedLabel: "Minggu, 15 Nov 2026",
  purchaseUrl: "https://example.com/beli-prd",
  benefits: [],
  audiences: [],
  sections: [],
  faqs: [],
  related: [],
  bundle: null,
};

describe("TemplateListing", () => {
  it("renders stage filter links, static sort label, cards, and BundleBanner when bundle exists", () => {
    const out = html(<TemplateListing listing={baseListing} />);

    expect(out).toContain("/template?tahap=1");
    expect(out).toContain("/template?tahap=2");
    expect(out).toContain("/template?tahap=5");
    expect(out).toContain("Urutkan: Terpopuler ↓");
    expect(out).toContain("TAHAP 01 · KENALI MASALAH");
    expect(out).toContain("TAHAP 02 · RUMUSKAN");
    expect(out).toContain("Ambil bundle 5 tahap · Rp199.000");
    expect(out).toContain("https://example.com/beli-bundle");
  });

  it("hides BundleBanner when bundle is null", () => {
    const out = html(
      <TemplateListing listing={{ ...baseListing, bundle: null }} />,
    );

    expect(out).not.toContain("Ambil bundle 5 tahap");
    expect(out).not.toContain("Beli bundle");
  });

  it("renders empty state with reset link when activeStage has no matching templates", () => {
    const out = html(
      <TemplateListing
        listing={{ ...baseListing, items: [], bundle: null }}
        activeStage={4}
      />,
    );

    expect(out).toContain("Belum ada template di tahap ini.");
    expect(out).toContain("Lihat semua template");
    expect(out).toContain('href="/template"');
  });
});

describe("TemplateDetail", () => {
  it("keeps TemplateDetail as a Server Component (no 'use client' directive)", () => {
    const src = readFileSync(
      resolve(process.cwd(), "src/features/template/template-detail.tsx"),
      "utf8",
    );
    expect(src).not.toMatch(/^\s*["']use client["']/);
  });

  it("renders placeholder without <img> when coverUrl is null and omits empty sections/benefits/audiences/faqs (Review Focus 2)", () => {
    const out = html(
      <TemplateDetail template={baseDetail} adminWhatsappUrl={null} />,
    );

    expect(out).toContain("PRD Playbook");
    expect(out).toContain("template-cover-placeholder");
    expect(out).not.toContain("<img");
    expect(out).not.toContain("Tentang template ini");
    expect(out).not.toContain("Isi di dalamnya");
    expect(out).not.toContain("Yang bakal kamu dapet");
    expect(out).not.toContain("Cocok buat kamu yang");
    expect(out).not.toContain("Pertanyaan yang sering muncul");
    expect(out).not.toContain("Template lainnya");
  });

  it("uses purchaseUrl on buy button when available", () => {
    const out = html(
      <TemplateDetail
        template={baseDetail}
        adminWhatsappUrl="https://wa.me/628123456789"
      />,
    );

    expect(out).toContain("https://example.com/beli-prd");
    expect(out).toContain("Beli template");
  });

  it("falls back to 'Tanya admin via WhatsApp ↗' when purchaseUrl is null without duplicate external arrow icon", () => {
    const out = html(
      <TemplateDetail
        template={{ ...baseDetail, purchaseUrl: null }}
        adminWhatsappUrl="https://wa.me/628123456789"
      />,
    );

    expect(out).toContain("Tanya admin via WhatsApp ↗");
    expect(out).toContain("https://wa.me/628123456789");
    expect(out).not.toContain("Beli template");
    // Neither the desktop buy box nor mobile StickyCtaBar renders an extra <svg> ArrowUpRight icon
    expect(out).not.toContain("<svg");
  });

  it("renders disabled fallback button cleanly when both purchaseUrl and adminWhatsappUrl are null", () => {
    const out = html(
      <TemplateDetail
        template={{ ...baseDetail, purchaseUrl: null }}
        adminWhatsappUrl={null}
      />,
    );

    expect(out).not.toContain("Tanya admin via WhatsApp ↗");
    expect(out).toContain("disabled");
  });

  it("renders populated description, sections, benefits, audiences, faqs, bundle, and related ('Template lainnya')", () => {
    const out = html(
      <TemplateDetail
        template={{
          ...baseDetail,
          coverUrl: "https://example.com/covers/prd.png",
          description: "Penjelasan lengkap PRD Playbook.",
          sections: [
            {
              id: "sec-1",
              number: "01",
              title: "Problem Statement",
              description: "Template merumuskan masalah utama.",
            },
          ],
          benefits: ["Siap langsung duplikasi ke Notion"],
          audiences: ["PM Junior", "Founder"],
          faqs: [
            {
              id: "fq-1",
              question: "Bisa dipakai buat tim?",
              answer: "Bisa, lisensi mencakup pemakaian pribadi dan tim kecil.",
            },
          ],
          related: [sampleCardStage1],
          bundle: sampleBundle,
        }}
        adminWhatsappUrl="https://wa.me/628123456789"
      />,
    );

    expect(out).toContain("<img");
    expect(out).toContain("Tentang template ini");
    expect(out).toContain("Penjelasan lengkap PRD Playbook.");
    expect(out).toContain("Isi di dalamnya");
    expect(out).toContain("Problem Statement");
    expect(out).toContain("Yang bakal kamu dapet");
    expect(out).toContain("Siap langsung duplikasi ke Notion");
    expect(out).toContain("Cocok buat kamu yang");
    expect(out).toContain("PM Junior");
    expect(out).toContain("Pertanyaan yang sering muncul");
    expect(out).toContain("Bisa dipakai buat tim?");
    expect(out).toContain("Ambil bundle 5 tahap · Rp199.000");
    expect(out).toContain("Template lainnya");
    expect(out).toContain("User Interview Kit");
  });
});

describe("SEO buildProductJsonLd", () => {
  it("builds valid Schema.org Product JSON-LD and escapes closing script tags", () => {
    const jsonLd = buildProductJsonLd({
      ...baseDetail,
      title: "PRD </script><script>alert(1)</script>",
      coverUrl: "/placeholders/template-1.png",
    });

    expect(jsonLd["@context"]).toBe("https://schema.org");
    expect(jsonLd["@type"]).toBe("Product");
    expect(jsonLd.offers.price).toBe(79000);
    expect(jsonLd.offers.priceCurrency).toBe("IDR");
    expect(jsonLd.offers.url).toBe("https://example.com/beli-prd");
    expect(jsonLd.image).toEqual([
      "http://localhost:3000/placeholders/template-1.png",
    ]);

    const serialized = serializeJsonLd(jsonLd);
    expect(serialized).not.toContain("</script>");
    expect(serialized).toContain("\\u003c/script>");
  });

  it("omits image when coverUrl is null and falls back to canonical URL when purchaseUrl is null", () => {
    const jsonLd = buildProductJsonLd({
      ...baseDetail,
      coverUrl: null,
      purchaseUrl: null,
    });

    expect("image" in jsonLd).toBe(false);
    expect(jsonLd.offers.url).toBe("http://localhost:3000/template/prd-playbook");
  });
});

describe("TemplateForm & ImageUpload cover removal", () => {
  it("renders ImageUpload with preview and clear button both with and without optional callbacks", () => {
    const withoutCallbacks = html(
      <ImageUpload name="cover" currentPath="templates/prd.webp" />,
    );
    expect(withoutCallbacks).toContain("Pratinjau gambar");
    expect(withoutCallbacks).toContain('aria-label="Hapus pratinjau"');

    const withCallbacks = html(
      <ImageUpload
        name="cover"
        currentPath="templates/prd.webp"
        onClear={() => {}}
        onFileSelect={() => {}}
      />,
    );
    expect(withCallbacks).toContain("Pratinjau gambar");
    expect(withCallbacks).toContain('aria-label="Hapus pratinjau"');
  });

  it("wires TemplateForm remove_cover state with ImageUpload onClear, onFileSelect, and reset key", () => {
    const existingTemplate: AdminTemplateWithChildren = {
      id: "tpl-admin-1",
      slug: "prd-playbook",
      stage: 2,
      sort_order: 1,
      title: "PRD Playbook",
      summary: "Ringkasan PRD Playbook.",
      description: null,
      price_idr: 79000,
      formats: ["notion"],
      cover_path: "templates/prd.webp",
      contents_label: "12 halaman Notion",
      license_label: "Pemakaian pribadi & tim",
      last_updated_on: "2026-11-15",
      purchase_url: "https://example.com/beli-prd",
      benefits: [],
      audiences: [],
      is_featured: false,
      is_published: true,
      created_at: "2026-11-01T00:00:00Z",
      updated_at: "2026-11-15T00:00:00Z",
      template_sections: [],
      faqs: [],
    };

    const out = html(<TemplateForm template={existingTemplate} />);
    expect(out).toContain('name="remove_cover"');
    expect(out).toContain('value="false"');
    expect(out).toContain("Pratinjau gambar");
    expect(out).toContain("Hapus cover saat disimpan");

    const formSrc = readFileSync(
      resolve(process.cwd(), "src/features/admin/templates/template-form.tsx"),
      "utf8",
    );
    expect(formSrc).toContain("onClear={() => setRemoveCover(true)}");
    expect(formSrc).toContain("onFileSelect={(file) => {");
    expect(formSrc).toContain("if (file) setRemoveCover(false);");
    expect(formSrc).toContain("setCoverResetKey((k) => k + 1)");

    const uploadSrc = readFileSync(
      resolve(process.cwd(), "src/features/admin/ui/image-upload.tsx"),
      "utf8",
    );
    expect(uploadSrc).toContain("onClear?.();");
    expect(uploadSrc).toContain("onFileSelect?.(null);");
    expect(uploadSrc).toContain("onFileSelect?.(optimized);");
  });
});
