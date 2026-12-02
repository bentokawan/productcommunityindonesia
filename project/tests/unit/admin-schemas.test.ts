import { describe, expect, it } from "vitest";
import { faqSchema } from "@/features/admin/faqs/schema";
import {
  activitySchema,
  eventCategorySchema,
  partnerSchema,
} from "@/features/admin/content/schemas";
import {
  siteStatSchema,
  validateStatScopeLimit,
} from "@/features/admin/media/schemas";
import { siteLinksSchema } from "@/features/admin/settings/schema";
import {
  eventAgendaItemSchema,
  eventSchema,
  eventSessionSchema,
  eventSpeakerSchema,
  isoToWibLocal,
  wibLocalToIso,
} from "@/features/admin/events/schema";
import {
  formatAuthIdentity,
  loginSchema,
  usernameToAuthEmail,
} from "@/features/admin/auth/schema";
import { parseList, parseObjectList } from "@/features/admin/ui/form/parse-list";
import { publishToggleSchema } from "@/features/admin/ui/publish";
import {
  bundleSchema,
  ensureUniqueSlug,
  resolveTemplateSlug,
  templateSchema,
  toTemplateSlug,
} from "@/features/admin/templates/schema";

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

  it("validates extended event pricing, capacity, DB-6 speakers fallback, and WIB datetime (F-04)", () => {
    const baseEvent = {
      title: "Product Discovery Workshop",
      slug: "product-discovery-workshop",
      category_id: "00000000-0000-4000-8000-000000000001",
      edition_label: "#Class1",
      speakers: "Nadia Putri",
      starts_at_local: "2026-11-04T23:30",
      instagram_url: "",
      is_published: true,
    };

    // WIB 23:30 -> UTC 16:30 same day
    expect(wibLocalToIso("2026-11-04T23:30")).toBe("2026-11-04T16:30:00.000Z");
    expect(isoToWibLocal("2026-11-04T16:30:00.000Z")).toBe("2026-11-04T23:30");

    // F-04: invalid starts_at_local returns field error without throwing
    const badDate = eventSchema.safeParse({
      ...baseEvent,
      starts_at_local: "2026-02-30T19:00",
    });
    expect(badDate.success).toBe(false);
    if (!badDate.success) {
      expect(badDate.error.issues.some((i) => i.path[0] === "starts_at_local")).toBe(true);
    }

    const garbageDate = eventSchema.safeParse({
      ...baseEvent,
      starts_at_local: "bukan-tanggal",
    });
    expect(garbageDate.success).toBe(false);
    if (!garbageDate.success) {
      expect(garbageDate.error.issues.some((i) => i.path[0] === "starts_at_local")).toBe(true);
    }

    // price_original_idr <= price_idr rejected on price_original_idr
    const badOriginalEqual = eventSchema.safeParse({
      ...baseEvent,
      price_idr: "100000",
      price_original_idr: "100000",
    });
    expect(badOriginalEqual.success).toBe(false);
    if (!badOriginalEqual.success) {
      expect(
        badOriginalEqual.error.issues.some((i) => i.path[0] === "price_original_idr"),
      ).toBe(true);
    }

    const badOriginalLower = eventSchema.safeParse({
      ...baseEvent,
      price_idr: 150000,
      price_original_idr: 120000,
    });
    expect(badOriginalLower.success).toBe(false);
    if (!badOriginalLower.success) {
      expect(
        badOriginalLower.error.issues.some((i) => i.path[0] === "price_original_idr"),
      ).toBe(true);
    }

    // Valid struck-through price + nullable instagram_url
    const okPaid = eventSchema.safeParse({
      ...baseEvent,
      price_idr: "99000",
      price_original_idr: "150000",
      capacity: "50",
      participant_count: "12",
      registration_url: "https://lu.ma/pci-class-1",
    });
    expect(okPaid.success).toBe(true);
    if (okPaid.success) {
      expect(okPaid.data.price_idr).toBe(99000);
      expect(okPaid.data.price_original_idr).toBe(150000);
      expect(okPaid.data.instagram_url).toBeNull();
    }

    // participant_count > capacity rejected on participant_count
    const overCapacity = eventSchema.safeParse({
      ...baseEvent,
      capacity: "30",
      participant_count: "31",
    });
    expect(overCapacity.success).toBe(false);
    if (!overCapacity.success) {
      expect(
        overCapacity.error.issues.some((i) => i.path[0] === "participant_count"),
      ).toBe(true);
    }

    // capacity = 0 rejected on capacity
    const zeroCapacity = eventSchema.safeParse({
      ...baseEvent,
      capacity: "0",
    });
    expect(zeroCapacity.success).toBe(false);
    if (!zeroCapacity.success) {
      expect(zeroCapacity.error.issues.some((i) => i.path[0] === "capacity")).toBe(true);
    }

    // DB-6: blank speakers auto-populated from event_speakers
    const autoSpeakers = eventSchema.safeParse({
      ...baseEvent,
      speakers: "   ",
      event_speakers: [
        { name: "Budi Santoso", role_title: "Principal PM, Gojek", kind: "speaker" },
        { name: "Sari Dewi", role_title: "VP Product, Traveloka", kind: "speaker" },
      ],
    });
    expect(autoSpeakers.success).toBe(true);
    if (autoSpeakers.success) {
      expect(autoSpeakers.data.speakers).toBe("Budi Santoso, Sari Dewi");
    }

    // Both speakers and event_speakers empty -> rejected on speakers
    const noSpeakers = eventSchema.safeParse({
      ...baseEvent,
      speakers: "",
      event_speakers: [],
    });
    expect(noSpeakers.success).toBe(false);
    if (!noSpeakers.success) {
      expect(noSpeakers.error.issues.some((i) => i.path[0] === "speakers")).toBe(true);
    }

    // benefits / audiences limits match DB private.is_text_list
    const tooManyBenefits = eventSchema.safeParse({
      ...baseEvent,
      benefits: Array.from({ length: 9 }, (_, i) => `Manfaat ${i + 1}`),
    });
    expect(tooManyBenefits.success).toBe(false);

    const tooLongAudience = eventSchema.safeParse({
      ...baseEvent,
      audiences: ["x".repeat(41)],
    });
    expect(tooLongAudience.success).toBe(false);
  });

  it("validates event child schemas and layout normalization", () => {
    expect(
      eventSpeakerSchema.safeParse({
        kind: "mentor",
        name: "Raka Pratama",
        role_title: "Head of Product, FinTech",
        photo_path: "speakers/raka.webp",
      }).success,
    ).toBe(true);

    expect(
      eventSpeakerSchema.safeParse({
        kind: "speaker",
        name: "Raka",
        role_title: "PM",
        photo_path: "../etc/passwd",
      }).success,
    ).toBe(false);

    expect(
      eventAgendaItemSchema.safeParse({
        tag: "01",
        title: "Problem Framing",
        description: "Cara merumuskan masalah pengguna.",
      }).success,
    ).toBe(true);

    expect(
      eventSessionSchema.safeParse({
        stage: "5",
        starts_at_local: "2026-11-12T19:00",
        title: "Sesi 5: Capstone Review",
        description: "Review proyek akhir bersama mentor.",
      }).success,
    ).toBe(true);

    expect(
      eventSessionSchema.safeParse({
        stage: "6",
        starts_at_local: "2026-11-12T19:00",
        title: "Sesi 6",
        description: "",
      }).success,
    ).toBe(false);

    expect(
      eventSessionSchema.safeParse({
        stage: "1",
        starts_at_local: "invalid-date",
        title: "Sesi 1",
        description: "",
      }).success,
    ).toBe(false);

    // layout = single normalizes mentor -> speaker and clears sessions
    const singleParsed = eventSchema.safeParse({
      layout: "single",
      title: "Single Webinar",
      slug: "single-webinar",
      category_id: "00000000-0000-4000-8000-000000000001",
      edition_label: "#9",
      speakers: "",
      starts_at_local: "2026-11-10T19:00",
      instagram_url: "",
      is_published: true,
      event_speakers: [
        { kind: "mentor", name: "Dina", role_title: "PM, Tokopedia" },
      ],
      event_sessions: [
        { stage: "1", starts_at_local: "2026-11-10T19:00", title: "Sesi 1" },
      ],
    });
    expect(singleParsed.success).toBe(true);
    if (singleParsed.success) {
      expect(singleParsed.data.event_speakers[0]?.kind).toBe("speaker");
      expect(singleParsed.data.event_sessions).toEqual([]);
      expect(singleParsed.data.speakers).toBe("Dina");
    }

    // layout = multi_session preserves mentor kind and sessions
    const classParsed = eventSchema.safeParse({
      layout: "multi_session",
      title: "PM Bootcamp",
      slug: "pm-bootcamp",
      category_id: "00000000-0000-4000-8000-000000000001",
      edition_label: "#Class2",
      speakers: "",
      starts_at_local: "2026-11-10T19:00",
      instagram_url: "",
      is_published: true,
      event_speakers: [
        { kind: "mentor", name: "Dina", role_title: "PM, Tokopedia" },
      ],
      event_sessions: [
        { stage: "1", starts_at_local: "2026-11-10T19:00", title: "Sesi 1" },
      ],
    });
    expect(classParsed.success).toBe(true);
    if (classParsed.success) {
      expect(classParsed.data.event_speakers[0]?.kind).toBe("mentor");
      expect(classParsed.data.event_sessions).toHaveLength(1);
      expect(classParsed.data.event_sessions[0]?.stage).toBe(1);
    }
  });

  it("validates templateSchema formats, stage, free price, and auto-slug (F-17)", () => {
    const baseTemplate = {
      title: "PRD & Discovery Starter Kit",
      slug: "",
      stage: "2",
      summary: "Kerangka kerja PRD ringkas untuk tim produk Indonesia.",
      price_idr: "0",
      formats: ["notion", "google_docs"],
      is_published: "on",
      is_featured: false,
    };

    // Accepts price_idr = 0 and auto-generates URL-safe slug from title
    const okFree = templateSchema.safeParse(baseTemplate);
    expect(okFree.success).toBe(true);
    if (okFree.success) {
      expect(okFree.data.price_idr).toBe(0);
      expect(okFree.data.stage).toBe(2);
      expect(okFree.data.slug).toBe("prd-discovery-starter-kit");
      expect(okFree.data.formats).toEqual(["notion", "google_docs"]);
      expect(okFree.data.is_published).toBe(true);
      expect(okFree.data.is_featured).toBe(false);
    }

    // Rejects empty formats array
    const emptyFormats = templateSchema.safeParse({
      ...baseTemplate,
      formats: [],
    });
    expect(emptyFormats.success).toBe(false);
    if (!emptyFormats.success) {
      expect(emptyFormats.error.issues.some((i) => i.path[0] === "formats")).toBe(true);
    }

    // Rejects more than 4 formats (DB check: cardinality between 1 and 4)
    const tooManyFormats = templateSchema.safeParse({
      ...baseTemplate,
      formats: ["notion", "google_docs", "google_sheets", "figma", "figjam"],
    });
    expect(tooManyFormats.success).toBe(false);
    if (!tooManyFormats.success) {
      expect(tooManyFormats.error.issues.some((i) => i.path[0] === "formats")).toBe(true);
    }

    // Rejects stage = 6 (only 1..5 valid)
    const badStage = templateSchema.safeParse({
      ...baseTemplate,
      stage: 6,
    });
    expect(badStage.success).toBe(false);
    if (!badStage.success) {
      expect(badStage.error.issues.some((i) => i.path[0] === "stage")).toBe(true);
    }

    // Rejects stage = 0
    const zeroStage = templateSchema.safeParse({
      ...baseTemplate,
      stage: "0",
    });
    expect(zeroStage.success).toBe(false);

    // Unique slug helper appends numeric suffix and stays within 80 chars
    expect(toTemplateSlug("  User Interview & Synthesis (2026)! ")).toBe(
      "user-interview-synthesis-2026",
    );
    expect(ensureUniqueSlug("prd-kit", [])).toBe("prd-kit");
    expect(ensureUniqueSlug("prd-kit", ["prd-kit"])).toBe("prd-kit-2");
    expect(ensureUniqueSlug("prd-kit", ["prd-kit", "prd-kit-2"])).toBe("prd-kit-3");
    const longSlug = "a".repeat(80);
    const dedupedLong = ensureUniqueSlug(longSlug, [longSlug]);
    expect(dedupedLong.length).toBeLessThanOrEqual(80);
    expect(dedupedLong.endsWith("-2")).toBe(true);

    // Live-previewed slug (slugEdited = false) still auto-suffixes on collision
    expect(
      resolveTemplateSlug({
        slug: "prd-kit",
        rawSlugInput: "prd-kit",
        slugEdited: false,
        existingSlugs: ["prd-kit"],
      }),
    ).toEqual({ ok: true, slug: "prd-kit-2" });

    // Blank raw slug input auto-suffixes even if slugEdited = true
    expect(
      resolveTemplateSlug({
        slug: "prd-kit",
        rawSlugInput: "",
        slugEdited: true,
        existingSlugs: ["prd-kit", "prd-kit-2"],
      }),
    ).toEqual({ ok: true, slug: "prd-kit-3" });

    // Manually edited slug returns conflict when already taken
    expect(
      resolveTemplateSlug({
        slug: "prd-kit",
        rawSlugInput: "prd-kit",
        slugEdited: true,
        existingSlugs: ["prd-kit"],
      }),
    ).toEqual({ ok: false, message: "Slug sudah dipakai template lain." });

    // Manually edited unique slug is preserved as-is
    expect(
      resolveTemplateSlug({
        slug: "custom-prd-kit",
        rawSlugInput: "custom-prd-kit",
        slugEdited: true,
        existingSlugs: ["prd-kit"],
      }),
    ).toEqual({ ok: true, slug: "custom-prd-kit" });

    // Validates nested sections, benefits, audiences, and template FAQs
    const withChildren = templateSchema.safeParse({
      ...baseTemplate,
      benefits: ["Hemat waktu menyusun PRD"],
      audiences: ["Junior PM", "Product Lead"],
      sections: [
        { title: "Problem Statement", description: "Kerangka merumuskan masalah utama." },
      ],
      faqs: [
        {
          question: "Bisa dipakai untuk tim kecil?",
          answer: "Bisa, cukup duplikasi ke workspace Notion kamu.",
          is_published: true,
        },
      ],
    });
    expect(withChildren.success).toBe(true);
    if (withChildren.success) {
      expect(withChildren.data.sections).toHaveLength(1);
      expect(withChildren.data.faqs).toHaveLength(1);
    }
  });

  it("validates bundleSchema pricing and rejects price_original_idr <= price_idr (F-17)", () => {
    const baseBundle = {
      eyebrow: "PAKET HEMAT",
      title: "Full-Stack PM Template Bundle",
      description: "Semua 10 template dari tahap Kenali Masalah sampai Belajar.",
      price_idr: "199000",
      price_original_idr: "350000",
      purchase_url: "https://mayar.id/pci/bundle-pm",
      is_published: "on",
    };

    const ok = bundleSchema.safeParse(baseBundle);
    expect(ok.success).toBe(true);
    if (ok.success) {
      expect(ok.data.price_idr).toBe(199000);
      expect(ok.data.price_original_idr).toBe(350000);
      expect(ok.data.is_published).toBe(true);
    }

    // Equal price_original_idr rejected on price_original_idr
    const equalPrice = bundleSchema.safeParse({
      ...baseBundle,
      price_idr: 199000,
      price_original_idr: 199000,
    });
    expect(equalPrice.success).toBe(false);
    if (!equalPrice.success) {
      expect(
        equalPrice.error.issues.some((i) => i.path[0] === "price_original_idr"),
      ).toBe(true);
    }

    // Lower price_original_idr rejected on price_original_idr
    const lowerPrice = bundleSchema.safeParse({
      ...baseBundle,
      price_idr: "199000",
      price_original_idr: "150000",
    });
    expect(lowerPrice.success).toBe(false);
    if (!lowerPrice.success) {
      expect(
        lowerPrice.error.issues.some((i) => i.path[0] === "price_original_idr"),
      ).toBe(true);
    }

    // Blank price_original_idr accepted as null
    const noOriginal = bundleSchema.safeParse({
      ...baseBundle,
      price_original_idr: "",
      purchase_url: "",
    });
    expect(noOriginal.success).toBe(true);
    if (noOriginal.success) {
      expect(noOriginal.data.price_original_idr).toBeNull();
      expect(noOriginal.data.purchase_url).toBeNull();
    }
  });

  it("validates activity emoji-or-image requirement and optional caption (F-18)", () => {
    // Rejects when BOTH emoji and image are missing
    const neither = activitySchema.safeParse({
      emoji: "",
      image_path: "",
      title: "Sharing Session",
      description: "Diskusi rutin bersama praktisi produk.",
    });
    expect(neither.success).toBe(false);

    // Accepts image-only (emoji optional) with caption
    const imageOnly = activitySchema.safeParse({
      emoji: "",
      image_path: "activities/session.webp",
      image_caption: "Meetup Jakarta 2026",
      title: "Sharing Session",
      description: "Diskusi rutin bersama praktisi produk.",
    });
    expect(imageOnly.success).toBe(true);
    if (imageOnly.success) {
      expect(imageOnly.data.emoji).toBeNull();
      expect(imageOnly.data.image_path).toBe("activities/session.webp");
      expect(imageOnly.data.image_caption).toBe("Meetup Jakarta 2026");
    }

    // Accepts new uploaded file without emoji
    const newUpload = activitySchema.safeParse({
      emoji: "",
      has_new_image: true,
      title: "Workshop",
      description: "Latihan langsung membuat PRD.",
    });
    expect(newUpload.success).toBe(true);
  });

  it("validates site_stats scope and max-4-per-scope limit (F-18)", () => {
    const parsedEvents = siteStatSchema.safeParse({
      scope: "events",
      value: "40+",
      label: "edisi webinar terselenggara",
    });
    expect(parsedEvents.success).toBe(true);
    if (parsedEvents.success) {
      expect(parsedEvents.data.scope).toBe("events");
    }

    const badScope = siteStatSchema.safeParse({
      scope: "unknown",
      value: "10",
      label: "item",
    });
    expect(badScope.success).toBe(false);

    const fourHomeStats = [
      { id: "1", scope: "home" },
      { id: "2", scope: "home" },
      { id: "3", scope: "home" },
      { id: "4", scope: "home" },
    ];

    // Rejects 5th stat in the same scope
    expect(
      validateStatScopeLimit({ scope: "home", existing: fourHomeStats }).ok,
    ).toBe(false);

    // Accepts 1st stat in a different scope even when home already has 4
    expect(
      validateStatScopeLimit({ scope: "events", existing: fourHomeStats }).ok,
    ).toBe(true);
    expect(
      validateStatScopeLimit({ scope: "templates", existing: fourHomeStats }).ok,
    ).toBe(true);

    // Allows editing an existing stat in a full scope
    expect(
      validateStatScopeLimit({
        scope: "home",
        existing: fourHomeStats,
        editingId: "2",
      }).ok,
    ).toBe(true);
  });

  it("validates partner kind enum (F-18)", () => {
    const speakerCompany = partnerSchema.safeParse({
      name: "Gojek",
      url: "https://gojek.com",
      kind: "speaker_company",
    });
    expect(speakerCompany.success).toBe(true);
    if (speakerCompany.success) {
      expect(speakerCompany.data.kind).toBe("speaker_company");
    }

    const badKind = partnerSchema.safeParse({
      name: "Gojek",
      url: "",
      kind: "sponsor",
    });
    expect(badKind.success).toBe(false);
  });

  it("validates scoped FAQ single-scope constraint (F-18)", () => {
    const eventUuid = "00000000-0000-4000-8000-000000000010";
    const templateUuid = "00000000-0000-4000-8000-000000000020";

    const homeFaq = faqSchema.safeParse({
      question: "Apakah gratis?",
      answer: "Ya, gratis.",
      is_published: true,
      event_id: "",
      template_id: "",
    });
    expect(homeFaq.success).toBe(true);
    if (homeFaq.success) {
      expect(homeFaq.data.event_id).toBeNull();
      expect(homeFaq.data.template_id).toBeNull();
    }

    const eventFaq = faqSchema.safeParse({
      question: "Dapat rekaman?",
      answer: "Ya, dibagikan setelah sesi.",
      is_published: true,
      event_id: eventUuid,
      template_id: "",
    });
    expect(eventFaq.success).toBe(true);

    const bothScopes = faqSchema.safeParse({
      question: "Bisa keduanya?",
      answer: "Tidak.",
      is_published: true,
      event_id: eventUuid,
      template_id: templateUuid,
    });
    expect(bothScopes.success).toBe(false);
  });

  it("validates siteLinksSchema admin_whatsapp_url https requirement (F-18)", () => {
    const baseLinks = {
      whatsapp_url: "https://chat.whatsapp.com/pci",
      instagram_url: "https://instagram.com/productcommunityid",
      instagram_handle: "@productcommunityid",
      linkedin_url: "https://linkedin.com/company/productcommunityid",
    };

    const okWithAdminWa = siteLinksSchema.safeParse({
      ...baseLinks,
      admin_whatsapp_url: "https://wa.me/6281234567890",
    });
    expect(okWithAdminWa.success).toBe(true);
    if (okWithAdminWa.success) {
      expect(okWithAdminWa.data.admin_whatsapp_url).toBe(
        "https://wa.me/6281234567890",
      );
    }

    const okBlankAdminWa = siteLinksSchema.safeParse({
      ...baseLinks,
      admin_whatsapp_url: "",
    });
    expect(okBlankAdminWa.success).toBe(true);
    if (okBlankAdminWa.success) {
      expect(okBlankAdminWa.data.admin_whatsapp_url).toBeNull();
    }

    const badAdminWa = siteLinksSchema.safeParse({
      ...baseLinks,
      admin_whatsapp_url: "http://wa.me/6281234567890",
    });
    expect(badAdminWa.success).toBe(false);
    if (!badAdminWa.success) {
      expect(
        badAdminWa.error.issues.some((i) => i.path[0] === "admin_whatsapp_url"),
      ).toBe(true);
    }
  });

  it("validates publishToggleSchema uuid and boolean", () => {
    expect(() =>
      publishToggleSchema.parse({ id: "x", isPublished: true }),
    ).toThrow();

    const validId = "00000000-0000-4000-8000-000000000001";
    expect(
      publishToggleSchema.parse({ id: validId, isPublished: true }),
    ).toEqual({
      id: validId,
      isPublished: true,
    });
  });
});
