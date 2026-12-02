export interface ParseListOptions {
  max?: number;
  itemMax?: number;
  label?: string;
}

export type ParseListResult =
  | { ok: true; items: string[] }
  | { ok: false; error: string };

const DEFAULT_MAX_ITEMS = 8;
const DEFAULT_ITEM_MAX = 200;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function collectRawStrings(formData: FormData, name: string): string[] {
  const indexedPattern = new RegExp(`^${escapeRegex(name)}\\[(\\d+)\\]$`);
  const indexed: { index: number; value: string }[] = [];
  const bracketed: string[] = [];
  const plain: string[] = [];

  for (const [key, value] of formData.entries()) {
    if (typeof value !== "string") continue;

    if (key === `${name}[]`) {
      bracketed.push(value);
      continue;
    }

    const match = indexedPattern.exec(key);
    if (match) {
      indexed.push({ index: Number(match[1]), value });
      continue;
    }

    if (key === name) {
      plain.push(value);
    }
  }

  if (indexed.length > 0) {
    indexed.sort((a, b) => a.index - b.index);
    return indexed.map((entry) => entry.value);
  }
  if (bracketed.length > 0) {
    return bracketed;
  }
  return plain;
}

export function parseList(
  formData: FormData,
  name: string,
  opts?: ParseListOptions,
): ParseListResult {
  const max = opts?.max ?? DEFAULT_MAX_ITEMS;
  const itemMax = opts?.itemMax ?? DEFAULT_ITEM_MAX;
  const label = opts?.label?.trim();

  const items = collectRawStrings(formData, name)
    .map((v) => v.trim())
    .filter((v) => v.length > 0);

  if (items.length > max) {
    return {
      ok: false,
      error: label
        ? `${label} maksimal ${max} butir.`
        : `Maksimal ${max} butir.`,
    };
  }

  for (const item of items) {
    if (item.length > itemMax) {
      return {
        ok: false,
        error: label
          ? `Setiap butir ${label} maksimal ${itemMax} karakter.`
          : `Setiap butir maksimal ${itemMax} karakter.`,
      };
    }
  }

  return { ok: true, items };
}

export interface ParseObjectListOptions<T> {
  max?: number;
  label?: string;
  schema?: {
    safeParse: (value: unknown) =>
      | { success: true; data: T }
      | { success: false; error: { issues: { message: string }[] } };
  };
  isEmpty?: (item: Record<string, unknown>) => boolean;
}

export type ParseObjectListResult<T> =
  | { ok: true; items: T[] }
  | { ok: false; error: string };

function isRecordEmpty(record: Record<string, unknown>): boolean {
  const values = Object.values(record);
  if (values.length === 0) return true;
  return values.every((v) => {
    if (v === null || v === undefined) return true;
    if (typeof v === "string") return v.trim().length === 0;
    return false;
  });
}

function trimRecordStrings(record: Record<string, unknown>): Record<string, unknown> {
  const next: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(record)) {
    next[k] = typeof v === "string" ? v.trim() : v;
  }
  return next;
}

export function parseObjectList<T extends Record<string, unknown>>(
  formData: FormData,
  name: string,
  opts?: ParseObjectListOptions<T>,
): ParseObjectListResult<T> {
  const raw = formData.get(name);
  if (raw === null || raw === "") {
    return { ok: true, items: [] };
  }
  if (typeof raw !== "string") {
    return { ok: false, error: "Format daftar tidak valid." };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: "Format daftar tidak valid." };
  }

  if (!Array.isArray(parsed)) {
    return { ok: false, error: "Format daftar tidak valid." };
  }

  const label = opts?.label?.trim();
  const isEmptyFn = opts?.isEmpty ?? isRecordEmpty;
  const nonEmpty: Record<string, unknown>[] = [];

  for (const entry of parsed) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      return { ok: false, error: "Format daftar tidak valid." };
    }
    const cleaned = trimRecordStrings(entry as Record<string, unknown>);
    if (!isEmptyFn(cleaned)) {
      nonEmpty.push(cleaned);
    }
  }

  if (opts?.max !== undefined && nonEmpty.length > opts.max) {
    return {
      ok: false,
      error: label
        ? `${label} maksimal ${opts.max} item.`
        : `Maksimal ${opts.max} item.`,
    };
  }

  if (opts?.schema) {
    const validated: T[] = [];
    for (let i = 0; i < nonEmpty.length; i++) {
      const check = opts.schema.safeParse(nonEmpty[i]);
      if (!check.success) {
        const msg = check.error.issues[0]?.message ?? "Data tidak valid.";
        return { ok: false, error: `Item ${i + 1}: ${msg}` };
      }
      validated.push(check.data);
    }
    return { ok: true, items: validated };
  }

  return { ok: true, items: nonEmpty as T[] };
}
