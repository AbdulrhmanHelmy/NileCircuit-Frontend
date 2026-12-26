import { expect, test, vi, afterEach } from "vitest";
import { commands, workspace, readWorkspace } from "../app/admin/access.server";
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});
test("orders accept only one of the three fulfillment targets", () => {
  expect(
    commands.transition.safeParse({ id: 1, status: "SHIPPED" }).success,
  ).toBe(false);
  expect(
    commands.transition.safeParse({
      id: 1,
      status: "SHIPPED",
      trackingNumber: "NC4",
    }).success,
  ).toBe(true);
  expect(
    commands.transition.safeParse({ id: 1, status: "CANCELED" }).success,
  ).toBe(false);
});
test("management rejects mass assignment and invalid stock", () => {
  expect(
    commands.active.safeParse({ id: 2, active: true, role: "ADMIN" }).success,
  ).toBe(false);
  expect(
    commands.products.safeParse({
      body: {
        name: "Pulse",
        description: "Phone",
        stock: -1,
        price: 30,
        currency: "EGP",
        sku: "NC4",
        slug: "pulse",
        categoryDto: { name: "Audio", description: null },
        isAvailable: true,
      },
    }).success,
  ).toBe(false);
});
test("coupon limit and calendar validation", () => {
  const body = {
    code: "TEST4",
    discountType: "PERCENTAGE",
    discountValue: 100,
    expiryDate: "2030-02-28",
    minOrderValue: 0,
    maxUsage: 1,
  };
  expect(commands.coupons.safeParse({ body }).success).toBe(true);
  for (const change of [
    { discountValue: 101 },
    { expiryDate: "2030-02-29" },
    { maxUsage: 0 },
    { discountType: "OTHER" },
  ])
    expect(
      commands.coupons.safeParse({ body: { ...body, ...change } }).success,
    ).toBe(false);
});
test("images are bounded and reject unrelated media", () => {
  for (const image of [
    new File(["data"], "x.svg", { type: "image/svg+xml" }),
    new File([new Uint8Array(5242881)], "x.jpg", { type: "image/jpeg" }),
  ])
    expect(commands.upload.safeParse({ id: 4, image }).success).toBe(false);
});
test("inclusive reports preserve the backend exclusive end contract", async () => {
  const api = vi.fn();
  await readWorkspace(
    api,
    new URL(
      "https://example.test/ar/admin/reports?from=2028-02-29&to=2028-02-29",
    ),
  );
  expect(api).toHaveBeenCalledWith(
    "admin/reports/commerce?from=2028-02-29&to=2028-03-01",
  );
});
test("arbitrary admin paths never reach Spring", async () => {
  const api = vi.fn();
  for (const path of [
    "products/1/secret",
    "proxy",
    "reports?from=invalid",
    "products?sort=privileged",
    "customers/-1",
    "products/1e7e",
  ]) {
    await expect(
      readWorkspace(api, new URL("https://example.test/en/admin/" + path)),
    ).rejects.toThrow();
  }
  expect(api).not.toHaveBeenCalled();
});
test("direct anonymous, foreign and invalid writes fail closed", async () => {
  vi.stubEnv("SITE_ORIGIN", "https://nc.example");
  const fetchSpy = vi.spyOn(globalThis, "fetch");
  for (const [origin, op, expected] of [
    ["https://nc.example", "deleteProduct", 401],
    ["https://other.example", "deleteProduct", 403],
    ["https://nc.example", "constructor", 400],
  ] as const) {
    const body = JSON.stringify({ op, input: { id: 1 } });
    const req = new Request("https://nc.example/admin-action", {
      method: "POST",
      headers: {
        Origin: origin,
        "X-NC-Action": "1",
        "Content-Type": "application/json",
        "Content-Length": String(body.length),
      },
      body,
    });
    const response = await workspace(req, true);
    expect(response.status).toBe(expected);
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(response.headers.get("x-robots-tag")).toContain("noindex");
  }
  expect(fetchSpy).not.toHaveBeenCalled();
});
