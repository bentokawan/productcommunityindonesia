import type { Metadata } from "next";
import type { SiteLinks } from "@/content/fallback-links";
import type {
  EventDetail,
  FaqViewModel,
  TemplateDetail,
} from "@/lib/queries/mappers";

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return raw.replace(/\/$/, "");
}

export function buildPageMetadata({
  title,
  description,
  path = "/",
}: {
  title: string;
  description: string;
  path?: string;
}): Metadata {
  const siteUrl = getSiteUrl();
  const canonical = `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "Product Community Indonesia",
      locale: "id_ID",
      type: "website",
      images: [
        {
          url: "/logo-meta.jpg",
          alt: "Product Community Indonesia",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/logo-meta.jpg"],
    },
  };
}

export function buildOrganizationJsonLd(links: SiteLinks) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Product Community Indonesia",
    alternateName: "PCI",
    url: siteUrl,
    description:
      "Komunitas terbuka bagi para antusias dan profesional di bidang product digital di Indonesia.",
    sameAs: [links.instagramUrl, links.linkedinUrl, links.whatsappUrl],
  };
}

export function buildFaqJsonLd(faqs: FaqViewModel[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildEventJsonLd(event: EventDetail) {
  const siteUrl = getSiteUrl();
  const eventUrl = `${siteUrl}/webinar/${event.slug}`;
  const imageUrl = event.posterUrl.startsWith("http")
    ? event.posterUrl
    : `${siteUrl}${event.posterUrl.startsWith("/") ? event.posterUrl : `/${event.posterUrl}`}`;

  const availability =
    event.priceState === "penuh"
      ? "https://schema.org/SoldOut"
      : event.priceState === "selesai"
        ? "https://schema.org/Discontinued"
        : "https://schema.org/InStock";

  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description:
      event.summary ??
      event.description ??
      `${event.categoryName} bersama Product Community Indonesia.`,
    startDate: event.startsAt,
    endDate: event.endsAt,
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    url: eventUrl,
    image: [imageUrl],
    organizer: {
      "@type": "Organization",
      name: "Product Community Indonesia",
      url: siteUrl,
    },
    ...(event.speakers.length > 0
      ? {
          performer: event.speakers.map((speaker) => ({
            "@type": "Person",
            name: speaker.name,
          })),
        }
      : {}),
    offers: {
      "@type": "Offer",
      price: event.priceIdr,
      priceCurrency: "IDR",
      availability,
      url: event.registrationUrl ?? eventUrl,
    },
  };
}

export function buildProductJsonLd(template: TemplateDetail) {
  const siteUrl = getSiteUrl();
  const templateUrl = `${siteUrl}/template/${template.slug}`;
  const imageUrl = template.coverUrl
    ? template.coverUrl.startsWith("http")
      ? template.coverUrl
      : `${siteUrl}${template.coverUrl.startsWith("/") ? template.coverUrl : `/${template.coverUrl}`}`
    : null;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: template.title,
    description: template.description ?? template.summary,
    url: templateUrl,
    ...(imageUrl ? { image: [imageUrl] } : {}),
    brand: {
      "@type": "Organization",
      name: "Product Community Indonesia",
      url: siteUrl,
    },
    offers: {
      "@type": "Offer",
      price: template.priceIdr,
      priceCurrency: "IDR",
      availability: "https://schema.org/InStock",
      url: template.purchaseUrl ?? templateUrl,
    },
  };
}

/** Safely serialize JSON-LD for embedding inside a <script> tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
