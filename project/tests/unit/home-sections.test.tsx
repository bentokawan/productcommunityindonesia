import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SiteNavbar } from "@/components/layout/site-navbar";
import {
  PartnerStrip,
  findPartnerEditions,
} from "@/features/home/partner-strip";
import { ActivitiesSection } from "@/features/home/activities-section";
import { TeamSection } from "@/features/home/team-section";
import { TemplateSection } from "@/features/home/template-section";
import { PlansSection } from "@/features/home/plans-section";
import { WebinarSection } from "@/features/webinar/webinar-section";
import { WebinarCard } from "@/features/webinar/webinar-card";
import {
  buildFaqJsonLd,
  buildOrganizationJsonLd,
  serializeJsonLd,
} from "@/lib/seo";
import type {
  ActivityViewModel,
  EventCategoryViewModel,
  PartnerViewModel,
  TeamMemberViewModel,
  TemplateCard,
  WebinarCardData,
} from "@/lib/queries/mappers";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);
const text = (markup: string) =>
  markup
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();

describe("SiteNavbar", () => {
  it("includes Template link alongside Tentang, Kegiatan, Webinar, FAQ", () => {
    const out = html(
      <SiteNavbar
        whatsappUrl="https://chat.whatsapp.com/test"
        instagramUrl="https://instagram.com/productcommunityid"
      />,
    );
    expect(out).toContain("Tentang");
    expect(out).toContain("Kegiatan");
    expect(out).toContain("Webinar");
    expect(out).toContain("Template");
    expect(out).toContain('href="/#template"');
    expect(out).toContain("FAQ");
  });
});

describe("PartnerStrip", () => {
  const partners: PartnerViewModel[] = [
    { id: "p1", name: "Riung Connect", url: null },
    { id: "p2", name: "Bisain.", url: "https://bisain.id" },
  ];
  const speakerCompanies: PartnerViewModel[] = [
    { id: "s1", name: "BCA Digital", url: null },
    { id: "s2", name: "DOKU", url: null },
  ];

  it("renders both collaborator row and speaker companies row without stacked opacity", () => {
    const out = html(
      <PartnerStrip partners={partners} speakerCompanies={speakerCompanies} />,
    );
    expect(out).toContain("Pernah berkolaborasi bareng");
    expect(out).toContain("Riung Connect");
    expect(out).toContain("Praktisi yang sharing");
    expect(out).toContain("BCA Digital");
    expect(out).toContain("DOKU");
    expect(out).not.toContain("opacity-72");
  });

  it("names the editions a company spoke at, and ignores the trailing dot", () => {
    const events = [
      {
        editionLabel: "#SharingPM4",
        speakers: "Mark Swapo · Senior AVP Product, BCA Digital",
      },
      {
        editionLabel: "#SharingSession5",
        speakers: "Razi Abraham & Dimas Wicaksono",
      },
    ];
    expect(findPartnerEditions("BCA Digital", events)).toEqual(["#SharingPM4"]);
    expect(findPartnerEditions("HelloFresh", events)).toEqual([]);
    expect(
      findPartnerEditions("Bisain.", [
        { editionLabel: "X", speakers: "A · Bisain" },
      ]),
    ).toEqual(["X"]);
    const out = html(
      <PartnerStrip
        partners={[]}
        speakerCompanies={speakerCompanies}
        events={events}
      />,
    );
    expect(out).toContain("Sharing di #SharingPM4");
    expect(out).toContain('role="tooltip"');
  });

  it("renders nothing when both lists are empty", () => {
    expect(html(<PartnerStrip partners={[]} speakerCompanies={[]} />)).toBe("");
  });
});

describe("ActivitiesSection", () => {
  it("renders image and uppercase caption when imageUrl is provided, and emoji fallback when null", () => {
    const activities: ActivityViewModel[] = [
      {
        id: "a1",
        emoji: "🎙️",
        title: "Sharing Session",
        description: "Webinar rutin bareng praktisi product.",
        imageUrl: "/images/activities/sharing.png",
        imageCaption: "SHARING SESSION #5 · ZOOM",
      },
      {
        id: "a2",
        emoji: "💬",
        title: "Diskusi Grup",
        description: "Tanya jawab seputar product.",
        imageUrl: null,
        imageCaption: "DISKUSI · ONLINE",
      },
    ];
    const out = html(<ActivitiesSection activities={activities} groups={[]} />);
    expect(out).toContain("<img");
    expect(out).toContain("SHARING SESSION #5 · ZOOM");
    expect(out).toContain("💬");
    expect(out).toContain("DISKUSI · ONLINE");
  });
});

describe("WebinarSection & WebinarCard", () => {
  const categories: EventCategoryViewModel[] = [
    { id: "c1", slug: "sharing-session", name: "Sharing Session" },
    { id: "c2", slug: "collaboration", name: "Collaboration" },
    { id: "c3", slug: "workshop", name: "Workshop" },
    { id: "c4", slug: "class", name: "Class" },
  ];
  const sampleEvent: WebinarCardData = {
    id: "e1",
    slug: "building-a-product-with-purpose",
    categorySlug: "collaboration",
    categoryName: "Collaboration",
    editionLabel: "Riung Class #1",
    title: "Building a Product with Purpose",
    speakers: "Hadian Rahmat · Founder nawaetu.com",
    posterUrl: "/placeholders/webinar-1.svg",
    startsAt: "2026-11-04T12:00:00Z",
    formattedDate: "Rabu, 4 Nov 2026",
    instagramUrl: "https://instagram.com/productcommunityid",
    priceIdr: 0,
    priceLabel: "GRATIS",
  };

  it("renders eyebrow WEBINAR, CLASS & WORKSHOP and 5 tabs", () => {
    const out = html(
      <WebinarSection
        categories={categories}
        events={[sampleEvent]}
        next={null}
        instagramUrl="https://instagram.com/productcommunityid"
        instagramHandle="@productcommunityid"
      />,
    );
    expect(out).toContain("WEBINAR, CLASS &amp; WORKSHOP");
    expect(out).toContain("Semua");
    expect(out).toContain("Sharing Session");
    expect(out).toContain("Collaboration");
    expect(out).toContain("Workshop");
    expect(out).toContain("Class");
  });

  it("links WebinarCard to /webinar/<slug> and displays price chip", () => {
    const out = html(<WebinarCard event={sampleEvent} />);
    expect(out).toContain('href="/webinar/building-a-product-with-purpose"');
    expect(out).toContain("GRATIS");
    expect(out).not.toContain("Lihat di IG");
  });

  it("displays formatted price chip for paid events", () => {
    const out = html(
      <WebinarCard
        event={{ ...sampleEvent, priceIdr: 49000, priceLabel: "Rp49.000" }}
      />,
    );
    expect(out).toContain("Rp49.000");
  });
});

describe("TemplateSection", () => {
  const templates: TemplateCard[] = [
    {
      id: "t1",
      slug: "prd-template",
      stage: 2,
      stageLabel: "TAHAP 02 · RUMUSKAN",
      sortOrder: 1,
      title: "PRD Template",
      summary: "Struktur PRD yang ringkas dan gampang dibaca engineer.",
      priceIdr: 0,
      priceLabel: "GRATIS",
      formats: ["notion", "google_docs"],
      coverUrl: null,
    },
  ];

  it("renders heading, template cards, and CTA to /template", () => {
    const out = html(<TemplateSection templates={templates} />);
    expect(out).toContain('id="template"');
    expect(out).toContain("TEMPLATE");
    expect(text(out)).toContain("Kerja lebih rapi pakai template PCI.");
    expect(out).toContain("PRD Template");
    expect(out).toContain('href="/template"');
    expect(out).toContain("Lihat semua template");
  });
});

describe("TeamSection", () => {
  const members: TeamMemberViewModel[] = Array.from({ length: 5 }, (_, i) => ({
    id: `m${i + 1}`,
    name: `Pengurus ${i + 1}`,
    role: "Core Team",
    photoUrl: `/placeholders/team-${i + 1}.svg`,
    linkedinUrl: i < 4 ? "https://linkedin.com/in/test" : null,
  }));

  it("renders all 5 team members in a 5-column desktop grid", () => {
    const out = html(<TeamSection members={members} />);
    expect(out).toContain("xl:grid-cols-5");
    for (let i = 1; i <= 5; i++) {
      expect(out).toContain(`Pengurus ${i}`);
    }
  });
});

describe("PlansSection", () => {
  it("renders Yang Kamu Dapet heading and copy", () => {
    const out = html(
      <PlansSection
        whatsappUrl="https://chat.whatsapp.com/test"
        instagramUrl="https://instagram.com/pci-test"
      />,
    );
    expect(out).toContain('id="yang-kamu-dapet"');
    expect(out).toContain("YANG KAMU DAPET");
    expect(text(out)).toContain("Mulai gratis, lanjut sesuai kebutuhan.");
    expect(out).toContain("https://chat.whatsapp.com/test");
    expect(out).toContain("https://instagram.com/pci-test");
    expect(text(out)).toContain("Pantau di Instagram");
  });
});

describe("Homepage JSON-LD escaping", () => {
  it("escapes </script> in Organization and FAQ JSON-LD via serializeJsonLd", () => {
    const orgJsonLd = buildOrganizationJsonLd({
      whatsappUrl: "https://chat.whatsapp.com/test",
      instagramUrl:
        "https://instagram.com/pci</script><script>alert(1)</script>",
      instagramHandle: "@pci",
      linkedinUrl: "https://linkedin.com/company/pci",
      adminWhatsappUrl: "https://wa.me/628123",
    });
    const faqJsonLd = buildFaqJsonLd([
      {
        id: "faq-xss",
        question: "Apa itu PCI?</script><script>alert(1)</script>",
        answer: "Komunitas product.</script><img src=x onerror=alert(1)>",
      },
    ]);

    const serializedOrg = serializeJsonLd(orgJsonLd);
    const serializedFaq = serializeJsonLd(faqJsonLd);

    expect(serializedOrg).not.toContain("</script>");
    expect(serializedOrg).toContain("\\u003c/script>");
    expect(serializedFaq).not.toContain("</script>");
    expect(serializedFaq).toContain("\\u003c/script>");
  });

  it("uses serializeJsonLd instead of raw JSON.stringify in homepage script tags", () => {
    const pageSrc = readFileSync(
      resolve(process.cwd(), "src/app/(site)/page.tsx"),
      "utf8",
    );
    expect(pageSrc).toContain("serializeJsonLd(orgJsonLd)");
    expect(pageSrc).toContain("serializeJsonLd(faqJsonLd)");
    expect(pageSrc).not.toContain("JSON.stringify(orgJsonLd)");
    expect(pageSrc).not.toContain("JSON.stringify(faqJsonLd)");
  });
});
