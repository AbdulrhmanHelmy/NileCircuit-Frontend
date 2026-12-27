import { test, expect } from "@playwright/test";
for (const [locale, dir, width] of [
  ["ar", "rtl", 375],
  ["en", "ltr", 1280],
] as const)
  test(locale, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/" + locale);
    await expect(page.locator("html")).toHaveAttribute("dir", dir);
    await page.waitForSelector("html[data-ready]");
    await page.locator("header button[aria-expanded]:visible").first().click();
    await expect(page.locator("#menu")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#menu")).toBeHidden();
    await page.locator("a[lang]").first().click();
    await expect(page.locator("html")).toHaveAttribute(
      "dir",
      dir === "rtl" ? "ltr" : "rtl",
    );
  });
test("hero controls across storefront widths", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const locale of ["ar", "en"]) {
    await page.goto("/" + locale);
    await page.waitForSelector("html[data-ready]");
    for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await expect(page.locator(".hero .action")).toBeVisible();
    }
    await page.locator(".hero aside button").first().click();
    await expect(page.locator(".hero b span")).toHaveText("02");
  }
});
test("search panel follows typed matches and dismisses with Escape", async ({
  page,
}) => {
  await page.goto("/en");
  await page.waitForSelector("html[data-ready]");
  const field = page.locator("header input");
  const name = await page.locator(".itemName").first().innerText();
  await field.fill(name);
  const suggestion = page.locator(".searchPanel a").first();
  await expect(suggestion).toHaveText(name);
  await field.press("Escape");
  await expect(page.locator(".searchPanel")).toHaveCount(0);
  await expect(field).toBeFocused();
});
