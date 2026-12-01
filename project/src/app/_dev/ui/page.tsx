import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { ListingHero } from "@/components/layout/listing-hero";
import { Section } from "@/components/layout/section";
import { Accordion } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { BenefitList } from "@/components/ui/benefit-list";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChipList } from "@/components/ui/chip-list";
import { Logo } from "@/components/ui/logo";
import { NumberedList } from "@/components/ui/numbered-list";
import { SearchField } from "@/components/ui/search-field";
import { SectionHeading } from "@/components/ui/section-heading";
import { BundleBanner } from "@/features/template/bundle-banner";
import { StageFilter } from "@/features/template/stage-filter";
import { TemplateCard } from "@/features/template/template-card";
import { EventRow } from "@/features/webinar/event-row";
import { LoadMoreLink } from "@/features/webinar/load-more-link";
import { PriceBox } from "@/features/webinar/price-box";
import { SessionStrip } from "@/features/webinar/session-strip";
import { SpeakerBlock } from "@/features/webinar/speaker-block";
import { StickyCtaBar } from "@/features/webinar/sticky-cta-bar";
import type {
  Bundle,
  EventRow as EventRowModel,
  EventSession,
  EventSpeaker,
  TemplateCard as TemplateCardModel,
} from "@/lib/queries/mappers";

const SAMPLE_EVENTS: EventRowModel[] = [
  {
    id: "dev-e1",
    slug: "building-a-product-with-purpose",
    categoryId: "c1",
    categorySlug: "collaboration",
    categoryName: "Collaboration",
    editionLabel: "Riung Class #1",
    title: "Building a Product with Purpose",
    speakers: "Hadian Rahmat · Founder nawaetu.com",
    posterUrl: "/hero/hero-1.webp",
    startsAt: "2026-11-04T12:30:00.000Z",
    endsAt: "2026-11-04T12:30:00.000Z",
    formattedDate: "Rabu, 4 Nov 2026",
    layout: "single",
    priceIdr: 49000,
    priceLabel: "Rp49.000",
    priceState: "berbayar",
  },
  {
    id: "dev-e2",
    slug: "sharing-session-discovery",
    categoryId: "c2",
    categorySlug: "sharing-session",
    categoryName: "Sharing Session",
    editionLabel: "#SharingSession7",
    title: "Discovery yang Nggak Berhenti di Interview",
    speakers: "Tim Pengurus PCI",
    posterUrl: "/hero/hero-1.webp",
    startsAt: "2025-10-12T12:30:00.000Z",
    endsAt: "2025-10-12T12:30:00.000Z",
    formattedDate: "Minggu, 12 Okt 2025",
    layout: "single",
    priceIdr: 0,
    priceLabel: "GRATIS",
    priceState: "selesai",
  },
];

const SAMPLE_SPEAKERS: EventSpeaker[] = [
  {
    id: "sp1",
    kind: "speaker",
    name: "Hadian Rahmat",
    roleTitle: "Founder nawaetu.com",
    photoUrl: null,
  },
  {
    id: "sp2",
    kind: "mentor",
    name: "Nadia Putri",
    roleTitle: "Lead Product Manager",
    photoUrl: null,
  },
];

const SAMPLE_SESSIONS: EventSession[] = [
  {
    id: "s1",
    stage: 1,
    stageLabel: "TAHAP 01 · KENALI MASALAH",
    startsAt: "2026-11-04T12:30:00.000Z",
    formattedDate: "Rabu, 4 Nov 2026",
    title: "Memetakan masalah user dari data nyata",
    description: "Praktik langsung membaca sinyal riset sebelum masuk solusi.",
  },
  {
    id: "s2",
    stage: 2,
    stageLabel: "TAHAP 02 · RUMUSKAN",
    startsAt: "2026-11-11T12:30:00.000Z",
    formattedDate: "Rabu, 11 Nov 2026",
    title: "Menulis problem statement & success metric",
    description: "Menyelaraskan tim product, design, dan engineering.",
  },
];

const SAMPLE_TEMPLATE: TemplateCardModel = {
  id: "tpl1",
  slug: "problem-statement-canvas",
  stage: 2,
  stageLabel: "TAHAP 02 · RUMUSKAN",
  sortOrder: 1,
  title: "Problem Statement Canvas",
  summary:
    "Petain masalah user, konteks bisnis, dan indikator sukses dalam satu halaman.",
  priceIdr: 0,
  priceLabel: "GRATIS",
  formats: ["figjam", "google_docs"],
  coverUrl: null,
};

const SAMPLE_BUNDLE: Bundle = {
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

const PRICE_ROWS = [
  { label: "Tanggal", value: "Rabu, 4 Nov 2026" },
  { label: "Waktu", value: "19.30 WIB" },
  { label: "Format", value: "Live webinar · Online" },
  { label: "Kuota", value: "50 peserta" },
] as const;

export default function DevUiPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <main className="pb-24 md:pb-0">
      <ListingHero
        breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Galeri UI" }]}
        title="Galeri komponen situs publik."
        description="Preview primitif dan komponen bersama C-51 sampai C-65 untuk verifikasi lintas breakpoint."
        stats={[
          { id: "1", value: "8+", label: "SESI SEJAK MEI 2025" },
          { id: "2", value: "9", label: "TEMPLATE PRODUK" },
        ]}
      >
        <SearchField
          action="/_dev/ui"
          label="Cari komponen"
          placeholder="Cari judul atau pembicara"
        />
      </ListingHero>

      <Section tone="dark">
        <Container className="space-y-8">
          <Logo variant="navbar" />
          <div className="flex flex-wrap gap-3">
            <Badge variant="pill">💡 Step by step, sampai idenya nyala</Badge>
            <Badge variant="chip">#SharingSession7</Badge>
            <Badge variant="status">WEBINAR BERIKUTNYA</Badge>
            <Badge variant="caption">PCI × IPC 2026</Badge>
          </div>
          <SectionHeading
            align="left"
            eyebrow="UI PRIMITIVES (DARK)"
            title={
              <>
                Belajar & Bertumbuh Bersama <em>Komunitas Product Indonesia</em>
              </>
            }
            description="Halaman review varian komponen situs publik."
          />
          <div className="flex flex-wrap gap-4">
            <Button variant="primary" href="#light" external>
              Gabung Grup WhatsApp
            </Button>
            <Button variant="outline" href="#light">
              Lihat Webinar
            </Button>
          </div>
        </Container>
      </Section>

      <Section tone="light" id="light">
        <Container className="space-y-12">
          <SectionHeading
            align="center"
            eyebrow="UI PRIMITIVES (LIGHT)"
            title={
              <>
                Dari product people, <em>untuk product people.</em>
              </>
            }
            description="Review Card, Button, Accordion, dan komponen C-51…C-65."
          />

          <div className="grid gap-6 md:grid-cols-2">
            <Card tone="outlined" className="p-6">
              <p className="text-title">Card Outlined</p>
              <p className="mt-2 text-small text-(--color-fg-muted)">
                Contoh konten di dalam kartu outlined.
              </p>
            </Card>
            <Card tone="inverse">
              <p className="text-eyebrow text-brand-500">VISI</p>
              <p className="mt-3 text-quote">
                Card inverse dengan latar ink-900 dan teks putih.
              </p>
            </Card>
          </div>

          <div className="space-y-4">
            <h2 className="text-h4">PriceBox (4 state)</h2>
            <div className="grid gap-6 md:grid-cols-2">
              <PriceBox
                id="dev-price-box"
                state="berbayar"
                priceLabel="Rp49.000"
                priceOriginalLabel="Rp99.000"
                note="Early bird sampai 1 Nov."
                rows={PRICE_ROWS}
                ctaHref="https://example.com/daftar"
                whatsappHref="https://wa.me/628123"
              />
              <PriceBox
                state="gratis"
                priceLabel="GRATIS"
                rows={PRICE_ROWS}
                ctaHref="https://example.com/daftar"
                whatsappHref="https://wa.me/628123"
              />
              <PriceBox
                state="penuh"
                priceLabel="Rp49.000"
                rows={[
                  PRICE_ROWS[0],
                  { label: "Kuota", value: "50 / 50 peserta" },
                ]}
                ctaHref="https://example.com/waitlist"
                whatsappHref={null}
              />
              <PriceBox
                state="selesai"
                priceLabel="Rp49.000"
                rows={[PRICE_ROWS[0], { label: "Peserta", value: "50 orang" }]}
                ctaHref="/webinar"
                whatsappHref={null}
              />
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-h4">EventRow & LoadMoreLink</h2>
            <div>
              {SAMPLE_EVENTS.map((item) => (
                <EventRow key={item.id} event={item} />
              ))}
            </div>
            <LoadMoreLink href="?n=24" />
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            <BenefitList
              heading="Yang kamu dapet"
              items={[
                "Rekaman penuh sesi bisa ditonton ulang",
                "Slide materi & studi kasus praktisi",
                "Akses diskusi bareng peserta di grup",
              ]}
            />
            <div className="space-y-4">
              <h2 className="text-h4">Cocok buat</h2>
              <ChipList
                label="Cocok buat"
                items={[
                  "Product Manager",
                  "Product Designer",
                  "Founder tahap awal",
                ]}
              />
            </div>
          </div>

          <NumberedList
            heading="Agenda"
            items={[
              {
                id: "ag1",
                tag: "Pembukaan",
                title: "Kenalan & konteks masalah",
                description: "Menyamakan definisi masalah sebelum masuk materi.",
              },
              {
                id: "ag2",
                tag: "Inti",
                title: "Studi kasus membangun produk dari nol",
                description: "Bedah keputusan nyata di lapangan.",
              },
            ]}
          />

          <SpeakerBlock heading="Pembicara & Mentor" speakers={SAMPLE_SPEAKERS} />
          <SessionStrip heading="Jadwal Sesi" sessions={SAMPLE_SESSIONS} />

          <div className="space-y-6">
            <h2 className="text-h4">Template Components</h2>
            <StageFilter activeStage={2} basePath="/_dev/ui" />
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              <TemplateCard template={SAMPLE_TEMPLATE} />
              <TemplateCard
                template={{
                  ...SAMPLE_TEMPLATE,
                  id: "tpl2",
                  title: "Product Discovery Board",
                  priceIdr: 49000,
                  priceLabel: "Rp49.000",
                  coverUrl: "/hero/hero-1.webp",
                }}
              />
            </div>
            <BundleBanner bundle={SAMPLE_BUNDLE} detailHref="#light" />
          </div>

          <Accordion
            items={[
              {
                id: "1",
                question: "Apakah gabung komunitas PCI berbayar?",
                answer:
                  "Gabung grup komunitasnya gratis dan terbuka untuk umum.",
              },
            ]}
          />
        </Container>
      </Section>

      <StickyCtaBar
        targetId="dev-price-box"
        priceLabel="Rp49.000"
        meta="Rabu, 4 Nov · 50 peserta"
        ctaLabel="Daftar sekarang"
        ctaHref="https://example.com/daftar"
      />
    </main>
  );
}
