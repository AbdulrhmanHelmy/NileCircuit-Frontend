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
