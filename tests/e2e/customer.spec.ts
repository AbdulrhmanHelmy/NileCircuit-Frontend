import { test, expect } from "@playwright/test";
test("anonymous personalized routes redirect and are excluded from the sitemap", async ({
  request,
}) => {
  for (const path of [
    "account",
    "account/orders/1",
    "account/security",
    "account/profile",
    "cart",
    "checkout",
    "wishlist",
    "account/notifications",
    "checkout/success",
    "checkout/failure",
  ]) {
    const res = await request.get("/ar/" + path, { maxRedirects: 0 });
    expect(res.status()).toBe(302);
    expect(res.headers().location).toContain("/ar/login?next=");
    expect(res.headers()["cache-control"]).toContain("no-store");
  }
  const xml = await (await request.get("/sitemap.xml")).text();
  expect(xml).not.toMatch(/cart|wishlist|login|checkout|account|customer/);
});
test("auth form SSR and token privacy", async ({ page, request }) => {
  const res = await request.get("/en/login");
  expect(res.status()).toBe(200);
  expect(res.headers()["cache-control"]).toContain("no-store");
  expect(res.headers()["x-robots-tag"]).toContain("noindex");
  expect(await res.text()).toContain("noindex");
  await page.goto("/ar/register");
  await page.waitForSelector("html[data-ready]");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  const secret = page.locator("[name=password]");
  await expect(secret).toHaveAttribute("type", "password");
  await page.locator(".secret button").press("Enter");
  await expect(secret).toHaveAttribute("type", "text");
  const invalid = await page
    .locator("form")
    .first()
    .evaluate((el) => (el as HTMLFormElement).checkValidity());
  expect(invalid).toBe(false);
  await page.goto("/en/verify-email");
  await expect(page.locator("input[name=token]")).toHaveAttribute(
    "type",
    "password",
  );
});
test("catalog demo refuses customer mutations, even for valid JSON", async ({
  request,
  baseURL,
}) => {
  const path = "/customer";
  const payload = { op: "summary", input: {} };
  const req = await request.post(path, {
    headers: { origin: baseURL!, "X-NC-Action": "1" },
    data: payload,
  });
  expect(req.status()).toBe(503);
  expect(req.headers()["cache-control"]).toContain("no-store");
  expect(
    (
      await request.post(path, {
        headers: { origin: "https://wrong.invalid" },
        data: payload,
      })
    ).status(),
  ).toBe(403);
  expect((await request.get(path)).status()).toBe(405);
});
test("demo commerce controls remain disabled and redirect targets stay local", async ({
  page,
}) => {
  await page.goto("/en/products");
  await page.waitForSelector("html[data-ready]");
  await expect(page.locator("article .purchase button").first()).toBeDisabled();
  await page.goto("/ar/login?next=//bad.invalid");
  await page.waitForSelector("html[data-ready]");
  await expect(page.locator('.accessForm a[href*="register"]')).toHaveAttribute(
    "href",
    /next=%2Far%2Faccount/,
  );
});
