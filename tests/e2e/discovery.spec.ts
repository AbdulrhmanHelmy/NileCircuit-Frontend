import { test, expect } from "@playwright/test";
import sharp from "sharp";
import { mkdirSync } from "node:fs";
test("SSR alternates and fixture isolation", async ({ request }) => {
  const response = await request.get("/en/product/nova-s9");
  expect(response.status()).toBe(200);
  const html = await response.text();
  for (const token of [
    "Nova S9",
    "canonical",
    'hrefLang="ar"',
    "noindex",
    "BreadcrumbList",
  ])
    expect(html.toLowerCase()).toContain(token.toLowerCase());
  expect((await request.get("/en/product/missing-slug")).status()).toBe(404);
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain(
    "nova-s9",
  );
});
test("pagination, category, availability and empty search", async ({
  page,
}) => {
  await page.goto("/en/products?page=1");
  await expect(page.locator("article")).toHaveCount(8);
  await page.locator("aside select[name=category]").selectOption("3");
  await page.locator("aside input[type=checkbox]").check();
  await page.locator("aside button").click();
  await expect(page.locator("article")).toHaveCount(4);
  await page
    .getByRole("searchbox")
    .or(page.locator("header input"))
    .first()
    .fill("unknown-test");
  await page.locator("header input").press("Enter");
  await expect(page.getByText("No matching products")).toBeVisible();
});
test("keyboard quick view and reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/products");
  await page.waitForSelector("html[data-ready]");
  await page.locator("article button").first().press("Enter");
  await expect(page.locator("dialog[open]")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  expect(
    await page
      .locator("main")
      .evaluate((el) => getComputedStyle(el).animationName),
  ).toBe("none");
});
for (const width of [390, 1440])
  test("discovery screenshots " + width, async ({ page }) => {
    test.setTimeout(90000);
    mkdirSync("docs/design/screens", { recursive: true });
    await page.setViewportSize({ width, height: 930 });
    for (const [name, path] of Object.entries({
      ar: "ar",
      en: "en",
      products: "en/products",
      category: "ar/categories/3",
      detail: "en/product/nova-s9",
      search: "en/search?term=Pulse",
      menu: "ar",
      mobileDetail: "ar/product/pulse-h1-pro",
    })) {
      await page.goto("/" + path, { waitUntil: "domcontentloaded" });
      await page.waitForSelector("html[data-ready]");
      if (name === "menu")
        await page
          .locator("header button[aria-expanded]:visible")
          .first()
          .click();
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          Array.from(document.images).map((img) => {
            img.loading = "eager";
            return img.decode();
          }),
        );
      });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await sharp(
        await page.screenshot({ fullPage: true, animations: "disabled" }),
      )
        .resize({ width: Math.min(width, 1280) })
        .webp({ quality: 80 })
        .toFile("docs/design/screens/" + name + "-" + width + ".webp");
    }
  });

test("mobile drawer, keyboard zoom and error metadata", async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 390, height: 850 });
  await page.goto("/en/products");
  await page.waitForSelector("html[data-ready]");
  await page.locator("main button.mobile").click();
  await expect(page.locator("dialog[open] select[name=sort]")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.goto("/ar/product/nova-s9");
  await page.waitForSelector("html[data-ready]");
  await page.locator(".zoom").press("Enter");
  await expect(page.locator("dialog[open] img")).toBeVisible();
  await page.keyboard.press("Escape");
  const invalid = await request.get("/ar/no-such-page");
  expect(invalid.status()).toBe(404);
  expect(await invalid.text()).toContain("noindex");
});
