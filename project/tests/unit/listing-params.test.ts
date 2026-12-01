import { describe, expect, it } from "vitest";
import {
  buildSearchFilter,
  parseListingParams,
} from "@/lib/queries/listing-params";

describe("parseListingParams", () => {
  it("defaults n to 12 and leaves other params undefined", () => {
    expect(parseListingParams({})).toEqual({
      category: undefined,
      q: undefined,
      n: 12,
      stage: undefined,
    });
  });

  it("falls back to 12 for negative or non-numeric n and caps at 96", () => {
    expect(parseListingParams({ n: "-5" }).n).toBe(12);
    expect(parseListingParams({ n: "abc" }).n).toBe(12);
    expect(parseListingParams({ n: "0" }).n).toBe(12);
    expect(parseListingParams({ n: "10000" }).n).toBe(96);
    expect(parseListingParams({ n: "24" }).n).toBe(24);
  });

  it("rounds n up to the next step of 12", () => {
    expect(parseListingParams({ n: "13" }).n).toBe(24);
  });

  it("trims q, cuts at 80 chars and strips filter metacharacters", () => {
    const long = "a".repeat(120);
    expect(parseListingParams({ q: long }).q).toHaveLength(80);
    expect(parseListingParams({ q: "  100%, (pm)  " }).q).toBe("100 pm");
    expect(parseListingParams({ q: "%,()" }).q).toBeUndefined();
    expect(parseListingParams({ q: "   " }).q).toBeUndefined();
  });

  it("accepts only [a-z0-9-] categories", () => {
    expect(parseListingParams({ category: "sharing-session" }).category).toBe(
      "sharing-session",
    );
    expect(parseListingParams({ category: "Sharing Session" }).category).toBe(
      undefined,
    );
    expect(parseListingParams({ category: "a;drop" }).category).toBe(undefined);
    expect(parseListingParams({ category: "all" }).category).toBe(undefined);
  });

  it("accepts stage 1..5 only", () => {
    expect(parseListingParams({ stage: "3" }).stage).toBe(3);
    expect(parseListingParams({ stage: "9" }).stage).toBeUndefined();
    expect(parseListingParams({ stage: "0" }).stage).toBeUndefined();
    expect(parseListingParams({ stage: "2.5" }).stage).toBeUndefined();
    expect(parseListingParams({ stage: "x" }).stage).toBeUndefined();
  });

  it("uses the first value when a param is repeated", () => {
    expect(parseListingParams({ stage: ["2", "4"] }).stage).toBe(2);
  });
});

describe("buildSearchFilter", () => {
  it("builds an ilike or-filter over title, speakers and edition_label", () => {
    expect(buildSearchFilter("product")).toBe(
      "title.ilike.%product%,speakers.ilike.%product%,edition_label.ilike.%product%",
    );
  });

  it("re-sanitizes raw input", () => {
    expect(buildSearchFilter("a,b(c)%")).toBe(
      "title.ilike.%a b c%,speakers.ilike.%a b c%,edition_label.ilike.%a b c%",
    );
  });
});
