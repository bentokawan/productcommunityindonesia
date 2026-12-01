import { expect, test } from "@playwright/test";

test.describe("Webinar listing & detail (F-07, F-21)", () => {
  test("listing shows empty upcoming state, search narrows results, load more updates counter, and bad params never 500", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/webinar");

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    // Empty upcoming section shows friendly Indonesian copy when no upcoming event exists
    const upcomingSection = page.locator("section", {
      has: page.getByRole("heading", { name: /Akan datang/i }),
    });
    await expect(upcomingSection).toBeVisible();
    const upcomingLinks = upcomingSection.locator('a[href^="/webinar/"]');
    if ((await upcomingLinks.count()) === 0) {
      await expect(
        upcomingSection.getByText("Jadwal berikutnya lagi disiapin."),
      ).toBeVisible();
    }

    // Counter text "Menampilkan x dari y sesi"
    const counter = page.getByText(/Menampilkan \d+ dari \d+ sesi/);
    await expect(counter).toBeVisible();
    const initialCounterText = (await counter.textContent()) ?? "";

    // Load more increments shown rows & updates counter when available
    const loadMore = page.getByRole("link", { name: /Muat lebih banyak/i });
    if (await loadMore.isVisible()) {
      const initialRowCount = await page
        .locator('main a[href^="/webinar/"]')
        .count();
      await loadMore.click();
      await expect(page).toHaveURL(/[?&]n=\d+/);
      const nextRowCount = await page
        .locator('main a[href^="/webinar/"]')
        .count();
      expect(nextRowCount).toBeGreaterThan(initialRowCount);
      await expect(counter).not.toHaveText(initialCounterText);
    }

    // Search form (method=get) narrows results for "Hadian"
    const searchInput = page.getByRole("searchbox");
    await searchInput.fill("Hadian");
    await page.getByRole("button", { name: "Cari" }).click();
    await expect(page).toHaveURL(/[?&]q=Hadian/);
    await expect(
      page.locator('main a[href^="/webinar/"]').first(),
    ).toContainText(/Hadian/i);

    // Invalid query params never cause 500 (Review Focus 3)
    const badRes = await page.goto("/webinar?n=abc&q=%25&kategori=!!!");
    expect(badRes?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("detail returns 404 for unknown slug (Review Focus 1)", async ({
    page,
  }) => {
    const res = await page.goto("/webinar/slug-tidak-ada");
    expect(res?.status()).toBe(404);
  });

  test("detail omits empty sections and toggles sticky bar across 390px and 1440px (Review Focus 2)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/webinar");

    const firstEventLink = page.locator('main a[href^="/webinar/"]').first();
    const href = await firstEventLink.getAttribute("href");
    expect(href).toBeTruthy();

    await page.goto(href!);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    // Review Focus 2: event without speakers/agenda omits empty headings and never shows "Kuota 0"
    await expect(
      page.getByRole("heading", { name: /^Pembicara$/ }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("heading", { name: /^Yang bakal dibahas$/ }),
    ).toHaveCount(0);
    await expect(page.getByText(/Kuota\s+0/i)).toHaveCount(0);

    // At 1440px, mobile sticky bar is hidden
    const stickyBar = page.locator("div.fixed.bottom-0");
    await expect(stickyBar).toBeHidden();

    // At 390px, scrolling past PriceBox reveals the sticky bar
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(stickyBar).toBeVisible();
  });

  test("multi_session event without sessions falls back to single layout (Review Focus 5)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/webinar?kategori=class");

    const classLink = page.locator('main a[href^="/webinar/"]').first();
    const hasClassEvent = (await classLink.count()) > 0;
    test.skip(!hasClassEvent, "No seeded class event available");

    const href = await classLink.getAttribute("href");
    expect(href).toBeTruthy();

    const res = await page.goto(href!);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const sessionStripHeading = page.getByRole("heading", {
      name: "Jadwal & rangkaian sesi",
    });
    if ((await sessionStripHeading.count()) === 0) {
      await expect(page.locator("#event-price-box")).toBeVisible();
      await expect(page.locator("#class-price-box")).toHaveCount(0);
    } else {
      await expect(page.locator("#class-price-box")).toBeVisible();
    }
  });
});
