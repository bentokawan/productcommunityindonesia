export const LISTING_STEP = 12;
export const LISTING_MAX = 96;
export const SEARCH_MAX_LENGTH = 80;

type RawParams = Record<string, string | string[] | undefined>;

export interface ListingParams {
  category?: string;
  q?: string;
  n: number;
  stage?: number;
}

/** Free-text searches are unbounded, so only q-less listings are cached. */
export function shouldCacheListing(q: string | undefined): boolean {
  return sanitizeSearchQuery(q) === undefined;
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * Strip everything that is meaningful to PostgREST `.or()` filters
 * (`,` `(` `)` `:` `;` quotes, backticks and `\`) and to ILIKE
 * (`%` `_` `*`), then collapse whitespace and cap the length. Dots are kept.
 */
export function sanitizeSearchQuery(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw
    .replace(/[%_*,()\\"'`:;]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, SEARCH_MAX_LENGTH)
    .trim();
  return cleaned === "" ? undefined : cleaned;
}

export function buildSearchFilter(raw: string): string {
  const q = sanitizeSearchQuery(raw) ?? "";
  return ["title", "speakers", "edition_label"]
    .map((column) => `${column}.ilike.%${q}%`)
    .join(",");
}

function parseCount(raw: string | undefined): number {
  if (!raw || !/^\d+$/.test(raw.trim())) return LISTING_STEP;
  const n = Number.parseInt(raw, 10);
  if (!Number.isSafeInteger(n) || n < 1) return LISTING_STEP;
  const stepped = Math.ceil(n / LISTING_STEP) * LISTING_STEP;
  return Math.min(stepped, LISTING_MAX);
}

function parseCategory(raw: string | undefined): string | undefined {
  if (!raw || raw === "all") return undefined;
  return /^[a-z0-9-]{1,60}$/.test(raw) ? raw : undefined;
}

function parseStage(raw: string | undefined): number | undefined {
  if (!raw || !/^[1-5]$/.test(raw.trim())) return undefined;
  return Number.parseInt(raw, 10);
}

export function parseListingParams(sp: RawParams): ListingParams {
  return {
    category: parseCategory(first(sp.kategori)),
    q: sanitizeSearchQuery(first(sp.q)),
    n: parseCount(first(sp.n)),
    stage: parseStage(first(sp.tahap)),
  };
}
