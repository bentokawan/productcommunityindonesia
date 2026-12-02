import { describe, expect, it } from "vitest";
import { faqSchema } from "@/features/admin/faqs/schema";
import {
  activitySchema,
  eventCategorySchema,
  partnerSchema,
} from "@/features/admin/content/schemas";
import { eventSchema, isoToWibLocal, wibLocalToIso } from "@/features/admin/events/schema";
import {
  formatAuthIdentity,
  loginSchema,
  usernameToAuthEmail,
} from "@/features/admin/auth/schema";
import { parseList, parseObjectList } from "@/features/admin/ui/form/parse-list";

describe("CMS zod schemas", () => {
  it("validates FAQ schema and checkbox coercion", () => {
    const ok = faqSchema.safeParse({
      question: "Apakah gratis?",
      answer: "Ya, gratis.",
      is_published: "on",
    });
    expect(ok.success).toBe(true);
    if (ok.success) expect(ok.data.is_published).toBe(true);

    const bad = faqSchema.safeParse({
      question: " ",
      answer: "Isi",
      is_published: false,
    });
    expect(bad.success).toBe(false);
  });

  it("validates activity emoji length and partner https URL", () => {
    expect(
      activitySchema.safeParse({
        emoji: "🎙️",
        title: "Sharing",
        description: "Deskripsi",
      }).success,
    ).toBe(true);

    expect(
      partnerSchema.safeParse({
        name: "Partner",
        url: "http://insecure.example.com",
      }).success,
    ).toBe(false);

    expect(
      partnerSchema.safeParse({
        name: "Partner",
        url: "",
      }).success,
    ).toBe(true);
  });

  it("validates event category slug and event WIB conversion", () => {
    expect(
      eventCategorySchema.safeParse({
        name: "Sharing Session",
        slug: "sharing-session",
      }).success,
    ).toBe(true);

    expect(
      eventCategorySchema.safeParse({
        name: "Invalid",
        slug: "Invalid Slug!",
      }).success,
    ).toBe(false);

    const iso = wibLocalToIso("2026-11-04T19:00");
    expect(iso).toBe("2026-11-04T12:00:00.000Z");
    expect(isoToWibLocal(iso)).toBe("2026-11-04T19:00");

    expect(
      eventSchema.safeParse({
        title: "Webinar Test",
        slug: "webinar-test",
        category_id: "00000000-0000-4000-8000-000000000001",
        edition_label: "#1",
        speakers: "A · B",
        starts_at_local: "2026-11-04T19:00",
        instagram_url: "https://example.com/not-ig",
        is_published: true,
      }).success,
    ).toBe(false);
  });

  it("validates username login schema and maps username to internal auth email", () => {
    expect(
      loginSchema.safeParse({
        username: "adminpci",
        password: "admin123321",
      }).success,
    ).toBe(true);

    expect(
      loginSchema.safeParse({
        username: "ab",
        password: "secret",
      }).success,
    ).toBe(false);

    expect(usernameToAuthEmail("AdminPCI")).toBe("adminpci@cms.pci.id");
    expect(usernameToAuthEmail("user@example.com")).toBe("user@example.com");
    expect(formatAuthIdentity("adminpci@cms.pci.id")).toBe("@adminpci");
    expect(formatAuthIdentity("user@example.com")).toBe("user@example.com");
  });

  it("parses string lists from FormData, strips empty items, and enforces limits in Indonesian", () => {
    const indexed = new FormData();
    indexed.append("benefits[0]", "  a  ");
    indexed.append("benefits[1]", "   ");
    indexed.append("benefits[2]", "b");
    expect(parseList(indexed, "benefits")).toEqual({ ok: true, items: ["a", "b"] });

    const brackets = new FormData();
    brackets.append("benefits[]", "a");
    brackets.append("benefits[]", "");
    expect(parseList(brackets, "benefits")).toEqual({ ok: true, items: ["a"] });

    const tooMany = new FormData();
    for (let i = 0; i < 9; i++) {
      tooMany.append(`benefits[${i}]`, `item ${i + 1}`);
    }
    const maxRes = parseList(tooMany, "benefits");
    expect(maxRes.ok).toBe(false);
    if (!maxRes.ok) {
      expect(maxRes.error).toMatch(/maksimal 8/i);
    }

    const tooLong = new FormData();
    tooLong.append("benefits[]", "x".repeat(21));
    const lenRes = parseList(tooLong, "benefits", { itemMax: 20 });
    expect(lenRes.ok).toBe(false);
    if (!lenRes.ok) {
      expect(lenRes.error).toMatch(/maksimal 20 karakter/i);
    }
  });

  it("parses object lists from FormData JSON and drops empty objects", () => {
    const fd = new FormData();
    fd.set(
      "agenda",
      JSON.stringify([
        { title: "Pembukaan", description: "Intro singkat" },
        { title: "   ", description: "" },
        { title: "Sesi utama", description: "Materi inti" },
      ]),
    );
    const res = parseObjectList<{ title: string; description: string }>(fd, "agenda");
    expect(res).toEqual({
      ok: true,
      items: [
        { title: "Pembukaan", description: "Intro singkat" },
        { title: "Sesi utama", description: "Materi inti" },
      ],
    });

    const bad = new FormData();
    bad.set("agenda", "{not-json");
    const badRes = parseObjectList(bad, "agenda");
    expect(badRes.ok).toBe(false);
    if (!badRes.ok) {
      expect(badRes.error).toMatch(/tidak valid/i);
    }
  });
});
