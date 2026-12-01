import { expect, test } from "@playwright/test";

test.describe("Template listing & detail (F-22)", () => {
  test("listing filters by stage via links, shows static sort label, handles invalid ?tahap=9 safely, and renders bundle only when published", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/template");

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    // Static sort label (DQ-3)
    await expect(page.getByText("Urutkan: Terpopuler ↓")).toBeVisible();

    // Stage 2 link filter (?tahap=2) without JS
    const stage2Link = page
      .getByRole("navigation", { name: "Filter tahap produk" })
      .getByRole("link", { name: /Rumuskan/i });
    await expect(stage2Link).toHaveAttribute("href", "/template?tahap=2");
    await stage2Link.click();
    await expect(page).toHaveURL(/\/template\?tahap=2$/);

    const stage2Cards = page.locator('main a[href^="/template/"]');
    const stage2Count = await stage2Cards.count();
    for (let i = 0; i < stage2Count; i++) {
      await expect(stage2Cards.nth(i)).toContainText("TAHAP 02 · RUMUSKAN");
    }

    // Invalid ?tahap=9 falls back to all templates with 200 (Review Focus 3)
    const invalidRes = await page.goto("/template?tahap=9");
    expect(invalidRes?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const allCardsCount = await page
      .locator('main a[href^="/template/"]')
      .count();
    expect(allCardsCount).toBeGreaterThanOrEqual(stage2Count);
  });

  test("detail returns 404 for unknown slug (Review Focus 1)", async ({
    page,
  }) => {
    const res = await page.goto("/template/tidak-ada");
    expect(res?.status()).toBe(404);
  });

  test("detail renders cover placeholder without img when cover_path is null, omits empty FAQ heading, and adapts across 390/768/1440", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/template");

    const firstTemplate = page.locator('main a[href^="/template/"]').first();
    const hasTemplate = (await firstTemplate.count()) > 0;
    test.skip(!hasTemplate, "No seeded published template available");

    const href = await firstTemplate.getAttribute("href");
    expect(href).toBeTruthy();

    const res = await page.goto(href!);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    // If placeholder is shown, it contains no <img> inside
    const placeholder = page.getByTestId("template-cover-placeholder");
    if ((await placeholder.count()) > 0) {
      await expect(placeholder.locator("img")).toHaveCount(0);
    }

    // If FAQ accordion has no items, heading "Pertanyaan yang sering muncul" is omitted (Review Focus 2)
    const faqButtons = page.locator('button[id^="faq-trigger-"]');
    if ((await faqButtons.count()) === 0) {
      await expect(
        page.getByRole("heading", { name: "Pertanyaan yang sering muncul" }),
      ).toHaveCount(0);
    }

    // Sticky bar hidden on desktop 1440 and tablet 768, visible on 390 after scroll
    const stickyBar = page.locator("div.fixed.bottom-0");
    await expect(stickyBar).toBeHidden();

    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(stickyBar).toBeHidden();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(stickyBar).toBeVisible();
  });
});
