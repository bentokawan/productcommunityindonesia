import type { Tables } from "@/lib/supabase/database.types";
import { publicUrl } from "@/lib/supabase/storage";
import { stageLabel } from "@/content/stages";
import {
  getEventEndsAt,
  getEventPriceState,
  isEventEnded,
  type EventPriceState,
} from "@/lib/events/state";
import { formatEventDate, formatPriceIdr, priceChipLabel } from "@/lib/utils";
import { FALLBACK_LINKS, type SiteLinks } from "@/content/fallback-links";

export interface StatViewModel {
  id: string;
  value: string;
  label: string;
}

export interface SlideViewModel {
  id: string;
  imageUrl: string;
  alt: string;
  caption: string;
  captionLong: string;
}

export interface PartnerViewModel {
  id: string;
  name: string;
  url: string | null;
}

export type Partner = PartnerViewModel;

export interface ActivityViewModel {
  id: string;
  emoji: string;
  title: string;
  description: string;
  imageUrl: string | null;
  imageCaption: string | null;
}

export interface CommunityGroupViewModel {
  id: string;
  name: string;
  description: string;
  logoUrl: string;
}

export interface EventCategoryViewModel {
  id: string;
  slug: string;
  name: string;
}

export interface WebinarCardData {
  id: string;
  slug: string;
  categorySlug: string;
  categoryName: string;
  editionLabel: string;
  title: string;
  speakers: string;
  posterUrl: string;
  startsAt: string;
  formattedDate: string;
  instagramUrl: string;
  priceIdr: number;
  priceLabel: string;
}

export interface TeamMemberViewModel {
  id: string;
  name: string;
  role: string;
  photoUrl: string;
  linkedinUrl: string | null;
}

export interface FaqViewModel {
  id: string;
  question: string;
  answer: string;
}

export function mapSiteSettings(rows: Tables<"site_settings">[]): SiteLinks {
  const map = new Map(rows.map((r) => [r.key, r.value]));
  const adminWhatsappUrl = map.get("admin_whatsapp_url")?.trim() || null;
  return {
    whatsappUrl: map.get("whatsapp_url") ?? FALLBACK_LINKS.whatsappUrl,
    adminWhatsappUrl,
    instagramUrl: map.get("instagram_url") ?? FALLBACK_LINKS.instagramUrl,
    instagramHandle:
      map.get("instagram_handle") ?? FALLBACK_LINKS.instagramHandle,
    linkedinUrl: map.get("linkedin_url") ?? FALLBACK_LINKS.linkedinUrl,
  };
}

export function mapStatRow(row: Tables<"site_stats">): StatViewModel {
  return {
    id: row.id,
    value: row.value,
    label: row.label,
  };
}

export function mapSlideRow(row: Tables<"hero_slides">): SlideViewModel {
  return {
    id: row.id,
    imageUrl: publicUrl(row.image_path),
    alt: row.alt,
    caption: row.caption,
    captionLong: row.caption_long ?? row.caption,
  };
}

export function mapPartnerRow(row: Tables<"partners">): PartnerViewModel {
  return {
    id: row.id,
    name: row.name,
    url: row.url,
  };
}

export function mapActivityRow(row: Tables<"activities">): ActivityViewModel {
  return {
    id: row.id,
    emoji: row.emoji ?? "",
    title: row.title,
    description: row.description,
    imageUrl: row.image_path ? publicUrl(row.image_path) : null,
    imageCaption: row.image_caption ?? null,
  };
}

export function mapCommunityGroupRow(
  row: Tables<"community_groups">,
): CommunityGroupViewModel {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    logoUrl: publicUrl(row.logo_path),
  };
}

export function mapEventCategoryRow(
  row: Tables<"event_categories">,
): EventCategoryViewModel {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
  };
}

export type EventWithCategoryRow = Tables<"events"> & {
  event_categories: Pick<Tables<"event_categories">, "slug" | "name"> | null;
};

export function mapEventRow(row: EventWithCategoryRow): WebinarCardData {
  const priceIdr = row.price_idr ?? 0;
  return {
    id: row.id,
    slug: row.slug,
    categorySlug: row.event_categories?.slug ?? "",
    categoryName: row.event_categories?.name ?? "",
    editionLabel: row.edition_label,
    title: row.title,
    speakers: row.speakers,
    posterUrl: publicUrl(row.poster_path),
    startsAt: row.starts_at,
    formattedDate: formatEventDate(row.starts_at),
    instagramUrl: row.instagram_url ?? FALLBACK_LINKS.instagramUrl,
    priceIdr,
    priceLabel: priceChipLabel(priceIdr),
  };
}

export function pickNextWebinar(
  events: WebinarCardData[],
  now: Date = new Date(),
): WebinarCardData | null {
  const nowMs = now.getTime();
  const upcoming = events
    .filter((event) => new Date(event.startsAt).getTime() > nowMs)
    .sort(
      (a, b) =>
        new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
    );
  return upcoming[0] ?? null;
}

export function mapTeamMemberRow(
  row: Tables<"team_members">,
): TeamMemberViewModel {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    photoUrl: publicUrl(row.photo_path),
    linkedinUrl: row.linkedin_url,
  };
}

export function mapFaqRow(row: Tables<"faqs">): FaqViewModel {
  return {
    id: row.id,
    question: row.question,
    answer: row.answer,
  };
}

// ---------------------------------------------------------------------------
// Events: card, detail, related
// ---------------------------------------------------------------------------

export type EventLayout = Tables<"events">["layout"];

export interface EventRow {
  id: string;
  slug: string;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  editionLabel: string;
  title: string;
  /** One-line speakers text shown on cards. */
  speakers: string;
  posterUrl: string;
  startsAt: string;
  /** ISO string of the last session (or `startsAt` for single layout). */
  endsAt: string;
  formattedDate: string;
  layout: EventLayout;
  priceIdr: number;
  /** "GRATIS" or "Rp49.000". */
  priceLabel: string;
  priceState: EventPriceState;
}

export interface EventSpeaker {
  id: string;
  kind: "speaker" | "mentor";
  name: string;
  roleTitle: string;
  photoUrl: string | null;
}

export interface EventAgendaItem {
  id: string;
  /** "01", "02", ... derived from order. */
  number: string;
  tag: string | null;
  title: string;
  description: string | null;
}

export interface EventSession {
  id: string;
  stage: number | null;
  stageLabel: string | null;
  startsAt: string;
  formattedDate: string;
  title: string;
  description: string | null;
}

export interface EventDetail extends Omit<EventRow, "speakers"> {
  /** Card line; structured people live in `speakers`. */
  speakersLine: string;
  speakers: EventSpeaker[];
  summary: string | null;
  description: string | null;
  formatLabel: string | null;
  durationLabel: string | null;
  partner: { id: string; name: string; url: string | null } | null;
  priceOriginalIdr: number | null;
  priceOriginalLabel: string | null;
  priceNote: string | null;
  paymentNote: string | null;
  /** `null` hides the quota line. */
  capacity: number | null;
  participantCount: number;
  registrationUrl: string | null;
  benefits: string[];
  audiences: string[];
  agenda: EventAgendaItem[];
  sessions: EventSession[];
  faqs: FaqViewModel[];
  related: EventRow[];
}

export type EventListRow = EventWithCategoryRow & {
  event_sessions?: Pick<Tables<"event_sessions">, "starts_at">[] | null;
};

export type EventDetailRow = EventWithCategoryRow & {
  event_speakers: Tables<"event_speakers">[];
  event_agenda_items: Tables<"event_agenda_items">[];
  event_sessions: Tables<"event_sessions">[];
  faqs: Tables<"faqs">[];
  partners: Pick<Tables<"partners">, "id" | "name" | "url"> | null;
};

const bySortOrder = <T extends { sort_order: number }>(a: T, b: T): number =>
  a.sort_order - b.sort_order;

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function buildEventRow(
  row: EventWithCategoryRow,
  sessionStarts: string[],
  layout: EventLayout,
  now: Date,
): EventRow {
  const endsAt = getEventEndsAt({
    startsAt: row.starts_at,
    sessionStarts: layout === "multi_session" ? sessionStarts : [],
  });
  return {
    id: row.id,
    slug: row.slug,
    categoryId: row.category_id,
    categorySlug: row.event_categories?.slug ?? "",
    categoryName: row.event_categories?.name ?? "",
    editionLabel: row.edition_label,
    title: row.title,
    speakers: row.speakers,
    posterUrl: publicUrl(row.poster_path),
    startsAt: row.starts_at,
    endsAt: endsAt.toISOString(),
    formattedDate: formatEventDate(row.starts_at),
    layout,
    priceIdr: row.price_idr,
    priceLabel: priceChipLabel(row.price_idr),
    priceState: getEventPriceState(
      {
        priceIdr: row.price_idr,
        capacity: row.capacity,
        participantCount: row.participant_count,
        endsAt,
      },
      now,
    ),
  };
}

export function mapEventCard(
  row: EventListRow,
  now: Date = new Date(),
): EventRow {
  const sessionStarts = (row.event_sessions ?? []).map((s) => s.starts_at);
  const layout: EventLayout =
    row.layout === "multi_session" && sessionStarts.length > 0
      ? "multi_session"
      : "single";
  return buildEventRow(row, sessionStarts, layout, now);
}

export function isEventRowEnded(
  event: Pick<EventRow, "endsAt">,
  now: Date = new Date(),
): boolean {
  return isEventEnded(new Date(event.endsAt), now);
}

export function mapEventDetail(
  row: EventDetailRow,
  now: Date = new Date(),
): EventDetail {
  const sessions = [...row.event_sessions].sort(
    (a, b) =>
      new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime() ||
      a.sort_order - b.sort_order,
  );
  const layout: EventLayout =
    row.layout === "multi_session" && sessions.length > 0
      ? "multi_session"
      : "single";
  const card = buildEventRow(
    row,
    sessions.map((s) => s.starts_at),
    layout,
    now,
  );
  const { speakers: speakersLine, ...cardRest } = card;

  return {
    ...cardRest,
    speakersLine,
    speakers: [...row.event_speakers].sort(bySortOrder).map((s) => ({
      id: s.id,
      kind: s.kind === "mentor" ? "mentor" : "speaker",
      name: s.name,
      roleTitle: s.role_title,
      photoUrl: s.photo_path ? publicUrl(s.photo_path) : null,
    })),
    summary: row.summary,
    description: row.description,
    formatLabel: row.format_label,
    durationLabel: row.duration_label,
    partner: row.partners
      ? { id: row.partners.id, name: row.partners.name, url: row.partners.url }
      : null,
    priceOriginalIdr: row.price_original_idr,
    priceOriginalLabel:
      row.price_original_idr === null
        ? null
        : formatPriceIdr(row.price_original_idr),
    priceNote: row.price_note,
    paymentNote: row.payment_note,
    capacity: row.capacity ?? null,
    participantCount: row.participant_count,
    registrationUrl: row.registration_url,
    benefits: row.benefits,
    audiences: row.audiences,
    agenda: [...row.event_agenda_items]
      .sort(bySortOrder)
      .map((a, index) => ({
        id: a.id,
        number: pad2(index + 1),
        tag: a.tag,
        title: a.title,
        description: a.description,
      })),
    sessions: sessions.map((s) => ({
      id: s.id,
      stage: s.stage,
      stageLabel: s.stage === null ? null : stageLabel(s.stage),
      startsAt: s.starts_at,
      formattedDate: formatEventDate(s.starts_at),
      title: s.title,
      description: s.description,
    })),
    faqs: row.faqs
      .filter((f) => f.is_published)
      .sort(bySortOrder)
      .map(mapFaqRow),
    related: [],
  };
}

/** "Sesi lainnya": same category first, then newest; never the event itself. */
export function pickRelatedEvents(
  current: Pick<EventRow, "id" | "categorySlug">,
  candidates: EventRow[],
  limit = 3,
): EventRow[] {
  const byNewest = (a: EventRow, b: EventRow) =>
    new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime();
  const others = candidates.filter((e) => e.id !== current.id);
  const same = others
    .filter((e) => e.categorySlug === current.categorySlug)
    .sort(byNewest);
  const rest = others
    .filter((e) => e.categorySlug !== current.categorySlug)
    .sort(byNewest);
  return [...same, ...rest].slice(0, limit);
}

// ---------------------------------------------------------------------------
// Templates
// ---------------------------------------------------------------------------

export type TemplateFormat = Tables<"templates">["formats"][number];

export interface TemplateCard {
  id: string;
  slug: string;
  stage: number;
  stageLabel: string;
  sortOrder: number;
  title: string;
  summary: string;
  priceIdr: number;
  priceLabel: string;
  formats: TemplateFormat[];
  /** `null` renders the branded placeholder. */
  coverUrl: string | null;
}

export interface TemplateSection {
  id: string;
  number: string;
  title: string;
  description: string | null;
}

export interface Bundle {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  priceIdr: number;
  priceLabel: string;
  priceOriginalIdr: number | null;
  priceOriginalLabel: string | null;
  purchaseUrl: string | null;
}

export interface TemplateDetail extends TemplateCard {
  description: string | null;
  contentsLabel: string | null;
  licenseLabel: string | null;
  lastUpdatedOn: string;
  lastUpdatedLabel: string;
  purchaseUrl: string | null;
  benefits: string[];
  audiences: string[];
  sections: TemplateSection[];
  faqs: FaqViewModel[];
  related: TemplateCard[];
  bundle: Bundle | null;
}

export interface EventListing {
  categories: EventCategoryViewModel[];
  upcoming: EventRow[];
  past: EventRow[];
  /** Matching events before the `n` limit. */
  total: number;
  /** Events actually returned (upcoming + past). */
  shown: number;
  stats: StatViewModel[];
}

export interface TemplateListing {
  stats: StatViewModel[];
  bundle: Bundle | null;
  items: TemplateCard[];
}

export function mapTemplateCard(row: Tables<"templates">): TemplateCard {
  return {
    id: row.id,
    slug: row.slug,
    stage: row.stage,
    stageLabel: stageLabel(row.stage),
    sortOrder: row.sort_order,
    title: row.title,
    summary: row.summary,
    priceIdr: row.price_idr,
    priceLabel: priceChipLabel(row.price_idr),
    formats: row.formats,
    coverUrl: row.cover_path ? publicUrl(row.cover_path) : null,
  };
}

export function mapBundleRow(row: Tables<"template_bundles">): Bundle {
  return {
    id: row.id,
    eyebrow: row.eyebrow,
    title: row.title,
    description: row.description,
    priceIdr: row.price_idr,
    priceLabel: priceChipLabel(row.price_idr),
    priceOriginalIdr: row.price_original_idr,
    priceOriginalLabel:
      row.price_original_idr === null
        ? null
        : formatPriceIdr(row.price_original_idr),
    purchaseUrl: row.purchase_url,
  };
}

export type TemplateDetailRow = Tables<"templates"> & {
  template_sections: Tables<"template_sections">[];
  faqs: Tables<"faqs">[];
};

export function mapTemplateDetail(
  row: TemplateDetailRow,
  extra: { related: TemplateCard[]; bundle: Bundle | null },
): TemplateDetail {
  return {
    ...mapTemplateCard(row),
    description: row.description,
    contentsLabel: row.contents_label,
    licenseLabel: row.license_label,
    lastUpdatedOn: row.last_updated_on,
    lastUpdatedLabel: formatEventDate(row.last_updated_on),
    purchaseUrl: row.purchase_url,
    benefits: row.benefits,
    audiences: row.audiences,
    sections: [...row.template_sections]
      .sort(bySortOrder)
      .map((s, index) => ({
        id: s.id,
        number: pad2(index + 1),
        title: s.title,
        description: s.description,
      })),
    faqs: row.faqs
      .filter((f) => f.is_published)
      .sort(bySortOrder)
      .map(mapFaqRow),
    related: extra.related,
    bundle: extra.bundle,
  };
}

/** "Template lainnya": next templates by (stage, sort_order), wrapping around. */
export function pickRelatedTemplates(
  current: Pick<TemplateCard, "id">,
  all: TemplateCard[],
  limit = 3,
): TemplateCard[] {
  const ordered = [...all].sort(
    (a, b) => a.stage - b.stage || a.sortOrder - b.sortOrder,
  );
  const index = ordered.findIndex((t) => t.id === current.id);
  if (index === -1) return ordered.slice(0, limit);
  const rotated = [...ordered.slice(index + 1), ...ordered.slice(0, index)];
  return rotated.slice(0, limit);
}
