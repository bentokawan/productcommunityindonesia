export const STAGES = [
  { n: 1, slug: "kenali-masalah", name: "Kenali masalah" },
  { n: 2, slug: "rumuskan", name: "Rumuskan" },
  { n: 3, slug: "rancang", name: "Rancang" },
  { n: 4, slug: "bangun", name: "Bangun" },
  { n: 5, slug: "belajar", name: "Belajar" },
] as const satisfies readonly {
  n: 1 | 2 | 3 | 4 | 5;
  slug: string;
  name: string;
}[];

export function stageLabel(n: number): string {
  const stage = STAGES.find((s) => s.n === n);
  if (!stage) {
    throw new RangeError(`Stage must be an integer from 1 to 5, got ${n}`);
  }
  return `TAHAP ${String(stage.n).padStart(2, "0")} · ${stage.name.toUpperCase()}`;
}
