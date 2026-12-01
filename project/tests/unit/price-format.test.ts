import { describe, expect, it } from "vitest";
import { stageLabel, STAGES } from "@/content/stages";
import { formatEventDate, formatPriceIdr, priceChipLabel } from "@/lib/utils";

describe("formatPriceIdr", () => {
  it("formats rupiah without a space after Rp", () => {
    expect(formatPriceIdr(49000)).toBe("Rp49.000");
    expect(formatPriceIdr(1250000)).toBe("Rp1.250.000");
  });
});

describe("priceChipLabel", () => {
  it("returns GRATIS for 0 and the price otherwise", () => {
    expect(priceChipLabel(0)).toBe("GRATIS");
    expect(priceChipLabel(49000)).toBe("Rp49.000");
  });
});

describe("formatEventDate", () => {
  it("formats in Asia/Jakarta (23.30 WIB stays on Nov 4)", () => {
    expect(formatEventDate("2026-11-04T16:30:00Z")).toBe("Rabu, 4 Nov 2026");
  });
});

describe("stageLabel", () => {
  it("builds the uppercase zero-padded label", () => {
    expect(stageLabel(2)).toBe("TAHAP 02 · RUMUSKAN");
    expect(stageLabel(1)).toBe("TAHAP 01 · KENALI MASALAH");
  });

  it("throws RangeError outside 1-5", () => {
    expect(() => stageLabel(0)).toThrow(RangeError);
    expect(() => stageLabel(6)).toThrow(RangeError);
    expect(() => stageLabel(1.5)).toThrow(RangeError);
  });

  it("lists five stages in order", () => {
    expect(STAGES.map((s) => s.name)).toEqual([
      "Kenali masalah",
      "Rumuskan",
      "Rancang",
      "Bangun",
      "Belajar",
    ]);
  });
});
