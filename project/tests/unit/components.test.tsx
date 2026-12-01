import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { BenefitList } from "@/components/ui/benefit-list";
import { ChipList } from "@/components/ui/chip-list";
import { NumberedList } from "@/components/ui/numbered-list";
import { SearchField } from "@/components/ui/search-field";
import { ListingHero } from "@/components/layout/listing-hero";
import { EventRow } from "@/features/webinar/event-row";
import { LoadMoreLink } from "@/features/webinar/load-more-link";
import { PriceBox, type PriceBoxProps } from "@/features/webinar/price-box";
import { SessionStrip } from "@/features/webinar/session-strip";
import { SpeakerBlock } from "@/features/webinar/speaker-block";
import { StickyCtaBar } from "@/features/webinar/sticky-cta-bar";
import { BundleBanner } from "@/features/template/bundle-banner";
import { StageFilter } from "@/features/template/stage-filter";
import { TemplateCard } from "@/features/template/template-card";
import type {
  Bundle,
  EventRow as EventRowModel,
  TemplateCard as TemplateCardModel,
} from "@/lib/queries/mappers";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

const baseRows = [
  { label: "Tanggal", value: "Rabu, 4 Nov 2026" },
  { label: "Waktu", value: "19.30 WIB" },
  { label: "Format", value: "Live webinar · Online" },
  { label: "Kuota", value: "50 peserta" },
] as const;

const base: PriceBoxProps = {
  state: "berbayar",
  priceLabel: "Rp49.000",
  rows: baseRows,
  ctaHref: "https://example.com/daftar",
  whatsappHref: "https://wa.me/628123",
};

describe("PriceBox", () => {
  it("renders berbayar copy", () => {
    const out = html(<PriceBox {...base} />);
    expect(out).toContain("HARGA TIKET");
    expect(out).toContain("Rp49.000");
    expect(out).toContain("Daftar sekarang");
    expect(out).toContain("Tanya admin via WhatsApp");
    expect(out).toContain("19.30 WIB");
  });

  it("renders gratis copy", () => {
    const out = html(
      <PriceBox {...base} state="gratis" priceLabel="GRATIS" />,
    );
    expect(out).toContain("Gratis");
    expect(out).toContain("Daftar gratis");
    expect(out).not.toContain("Daftar sekarang");
  });

  it("renders penuh copy", () => {
    const out = html(
      <PriceBox
        {...base}
        state="penuh"
        rows={[
          baseRows[0],
          { label: "Kuota", value: "50 / 50 peserta" },
        ]}
        whatsappHref={null}
      />,
    );
    expect(out).toContain(
      "Kuota udah penuh. Masuk waiting list, nanti dikabarin kalau ada slot.",
    );
    expect(out).toContain("Masuk waiting list");
    expect(out).toContain("50 / 50 peserta");
    expect(out).not.toContain("Tanya admin");
  });

  it("renders selesai copy", () => {
    const out = html(
      <PriceBox
        {...base}
        state="selesai"
        rows={[baseRows[0], { label: "Peserta", value: "50 orang" }]}
        ctaHref="/webinar"
        whatsappHref={null}
      />,
    );
    expect(out).toContain("STATUS");
    expect(out).toContain("Sesi ini udah selesai");
    expect(out).toContain("Rekaman tersedia buat peserta yang udah daftar.");
    expect(out).toContain("Lihat jadwal berikutnya");
    expect(out).toContain("50 orang");
  });

  it("hides rows with null values and shows the early-bird price", () => {
    const out = html(
      <PriceBox
        {...base}
        rows={[
          baseRows[0],
          { label: "Format", value: null },
          { label: "Kuota", value: null },
        ]}
        priceOriginalLabel="Rp99.000"
        note="Early bird sampai 1 Nov."
      />,
    );
    expect(out).not.toContain("Format");
    expect(out).not.toContain("Kuota");
    expect(out).toContain("<s");
    expect(out).toContain("Rp99.000");
    expect(out).toContain("Early bird sampai 1 Nov.");
  });
});

describe("StickyCtaBar", () => {
  it("renders price, meta and cta", () => {
    const out = html(
      <StickyCtaBar
        targetId="kotak-harga"
        priceLabel="Rp49.000"
        meta="Rabu, 4 Nov · 50 peserta"
        ctaLabel="Daftar sekarang"
        ctaHref="https://example.com/daftar"
      />,
    );
    expect(out).toContain("Rp49.000");
    expect(out).toContain("Rabu, 4 Nov · 50 peserta");
    expect(out).toContain("Daftar sekarang");
  });
});

describe("empty collections render nothing", () => {
  it("BenefitList / ChipList / NumberedList / SpeakerBlock / SessionStrip", () => {
    expect(html(<BenefitList items={[]} heading="Yang kamu dapet" />)).toBe("");
    expect(html(<ChipList items={[]} />)).toBe("");
    expect(html(<NumberedList items={[]} heading="Agenda" />)).toBe("");
    expect(html(<SpeakerBlock speakers={[]} />)).toBe("");
    expect(html(<SessionStrip sessions={[]} />)).toBe("");
  });
});

describe("list components", () => {
  it("BenefitList and ChipList render items", () => {
    expect(html(<BenefitList items={["Rekaman", "Slide"]} />)).toContain(
      "Rekaman",
    );
    expect(html(<ChipList items={["Product Manager"]} />)).toContain(
      "Product Manager",
    );
  });

  it("NumberedList numbers items by order", () => {
    const out = html(
      <NumberedList
        heading="Agenda"
        items={[
          { id: "a", title: "Pembukaan" },
          { id: "b", title: "Materi", tag: "Inti", description: "Deskripsi" },
        ]}
      />,
    );
    expect(out).toContain("01");
    expect(out).toContain("02");
    expect(out).toContain("Agenda");
    expect(out).toContain("Inti");
  });
});

const event: EventRowModel = {
  id: "e1",
  slug: "building-a-product-with-purpose",
  categoryId: "c1",
  categorySlug: "collaboration",
  categoryName: "Collaboration",
  editionLabel: "Riung Class #1",
  title: "Building a Product with Purpose",
  speakers: "Hadian Rahmat · Founder nawaetu.com",
  posterUrl: "/poster.png",
  startsAt: "2026-11-04T12:30:00.000Z",
  endsAt: "2026-11-04T12:30:00.000Z",
  formattedDate: "Rabu, 4 Nov 2026",
  layout: "single",
  priceIdr: 0,
  priceLabel: "GRATIS",
  priceState: "gratis",
};

describe("EventRow", () => {
  it("renders the Figma row content", () => {
    const out = html(<EventRow event={event} />);
    expect(out).toContain("Collaboration");
    expect(out).toContain("Building a Product with Purpose");
    expect(out).toContain("RABU, 4 NOV 2026");
    expect(out).toContain("GRATIS");
    expect(out).toContain("/webinar/building-a-product-with-purpose");
    expect(out).not.toContain("Selesai");
  });

  it("shows Selesai when ended", () => {
    const out = html(<EventRow event={{ ...event, priceState: "selesai" }} />);
    expect(out).toContain("Selesai");
  });
});

const template: TemplateCardModel = {
  id: "t1",
  slug: "problem-statement-canvas",
  stage: 2,
  stageLabel: "TAHAP 02 · RUMUSKAN",
  sortOrder: 1,
  title: "Problem Statement Canvas",
  summary: "Petain masalah dalam satu halaman.",
  priceIdr: 0,
  priceLabel: "GRATIS",
  formats: ["figjam", "google_docs"],
  coverUrl: null,
};

describe("TemplateCard", () => {
  it("renders stage, price and format chips with placeholder cover", () => {
    const out = html(<TemplateCard template={template} />);
    expect(out).toContain("PCI · TEMPLATE");
    expect(out).toContain("TAHAP 02 · RUMUSKAN");
    expect(out).toContain("GRATIS");
    expect(out).toContain("FigJam");
    expect(out).toContain("Google Docs");
    expect(out).toContain("/template/problem-statement-canvas");
    expect(out).not.toContain("<img");
  });

  it("renders an image when a cover exists", () => {
    const out = html(
      <TemplateCard template={{ ...template, coverUrl: "/cover.png" }} />,
    );
    expect(out).toContain("<img");
  });
});

describe("StageFilter", () => {
  it("links stages through ?tahap and marks the active one", () => {
    const out = html(<StageFilter activeStage={3} />);
    expect(out).toContain("Semua");
    expect(out).toContain("?tahap=3");
    expect(out).toContain('aria-current="true"');
    expect(out).toContain("Rancang");
  });
});

const bundle: Bundle = {
  id: "b1",
  eyebrow: "BUNDLE 5 TAHAP · 9 TEMPLATE",
  title: "Semua template, dari kenali masalah sampai belajar.",
  description: "Satu paket buat ngejalanin product step by step.",
  priceIdr: 199000,
  priceLabel: "Rp199.000",
  priceOriginalIdr: 243000,
  priceOriginalLabel: "Rp243.000",
  purchaseUrl: "https://example.com/beli",
};

describe("BundleBanner", () => {
  it("renders prices and buttons", () => {
    const out = html(<BundleBanner bundle={bundle} detailHref="#isi" />);
    expect(out).toContain("BUNDLE 5 TAHAP · 9 TEMPLATE");
    expect(out).toContain("Rp199.000");
    expect(out).toContain("Rp243.000");
    expect(out).toContain("Beli bundle");
    expect(out).toContain("Lihat isi bundle");
  });

  it("overrides --color-focus to ink-900 so focus rings stay visible on brand-500 in dark sections", () => {
    const out = html(<BundleBanner bundle={bundle} detailHref="#isi" />);
    expect(out).toContain("[--color-focus:var(--color-ink-900)]");
  });
});

describe("misc", () => {
  it("Breadcrumb marks the current page", () => {
    const out = html(
      <Breadcrumb
        items={[{ label: "Beranda", href: "/" }, { label: "Webinar & Class" }]}
      />,
    );
    expect(out).toContain('aria-current="page"');
    expect(out).toContain("Beranda");
  });

  it("SearchField is a GET form with a q input", () => {
    const out = html(
      <SearchField action="/webinar" label="Cari webinar" defaultValue="ux" />,
    );
    expect(out).toContain('method="get"');
    expect(out).toContain('name="q"');
    expect(out).toContain('value="ux"');
  });

  it("ListingHero renders title, description and stat chips", () => {
    const out = html(
      <ListingHero
        breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Webinar" }]}
        title="Semua webinar, class, dan workshop."
        description="Semua sesi bareng praktisi."
        stats={[{ id: "1", value: "8", label: "SESI SEJAK MEI 2025" }]}
      />,
    );
    expect(out).toContain("<h1");
    expect(out).toContain("SESI SEJAK MEI 2025");
  });

  it("LoadMoreLink renders nothing without an href", () => {
    expect(html(<LoadMoreLink href={null} />)).toBe("");
    expect(html(<LoadMoreLink href="?n=24" />)).toContain("?n=24");
  });

  it("SpeakerBlock and SessionStrip render people and sessions", () => {
    expect(
      html(
        <SpeakerBlock
          speakers={[
            {
              id: "s1",
              kind: "speaker",
              name: "Hadian Rahmat",
              roleTitle: "Founder nawaetu.com",
              photoUrl: null,
            },
          ]}
        />,
      ),
    ).toContain("Hadian Rahmat");
    expect(
      html(
        <SessionStrip
          sessions={[
            {
              id: "x",
              stage: 1,
              stageLabel: "TAHAP 01 · KENALI MASALAH",
              startsAt: "2026-11-04T12:00:00Z",
              formattedDate: "Rabu, 4 Nov 2026",
              title: "Sesi 1",
              description: null,
            },
          ]}
        />,
      ),
    ).toContain("TAHAP 01 · KENALI MASALAH");
  });
});
