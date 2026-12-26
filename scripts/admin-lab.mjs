import { chromium, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";
import sharp from "sharp";
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
const env = process.env;
const origin = "http://localhost:5203";
assert.equal(env.SITE_ORIGIN, origin);
assert.equal(env.NC_LAB, "1");
assert.equal(env.ECOMMERCE_SEED_DATABASE_NAME, "ecommerce_nc4_test");
assert.equal(env.ECOMMERCE_MAIL_HOST, "127.0.0.1");
assert(!env.VERCEL && env.NODE_ENV !== "production");
assert.equal(env.VITE_API_BASE_URL, "http://127.0.0.1:8194/api");
assert(
  env.ECOMMERCE_SEED_ADMIN_PASSWORD && env.ECOMMERCE_SEED_CUSTOMER_PASSWORD,
);
const directory = "docs/design/admin";
mkdirSync(directory, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const admin = await browser.newContext();
const guest = await browser.newContext();
const customer = await browser.newContext();
const headers = { Origin: origin, "X-NC-Action": "1" };
const page = await admin.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.name));
async function send(
  context,
  op,
  input,
  status = 200,
  url = "/admin-action",
  originHeader = origin,
) {
  const response = await context.request.post(origin + url, {
    headers: { ...headers, Origin: originHeader },
    data: { op, input },
  });
  assert.equal(response.status(), status, op + " " + response.status());
  assert.match(response.headers()["cache-control"], /no-store/);
}
const email = "nc4user0@example.invalid";
const password = createHash("sha256")
  .update(env.ECOMMERCE_SEED_CUSTOMER_PASSWORD + email)
  .digest("hex");
const tag = "Check" + randomUUID().slice(0, 7);
try {
  if (process.argv.includes("--gallery")) {
    await send(
      admin,
      "login",
      {
        email: "demo.admin@example.test",
        password: env.ECOMMERCE_SEED_ADMIN_PASSWORD,
      },
      200,
      "/customer",
    );
  } else {
    await send(guest, "deleteProduct", { id: 1 }, 401);
    await send(
      guest,
      "transition",
      { id: 1, status: "DELIVERED" },
      403,
      "/admin-action",
      "https://foreign.invalid",
    );
    await send(guest, "login", { email, password }, 200, "/customer");
    assert.equal((await guest.request.get(origin + "/en/admin")).status(), 403);
    await send(guest, "deleteProduct", { id: 1 }, 403);
    await send(
      customer,
      "login",
      {
        email: "demo.admin@example.test",
        password: env.ECOMMERCE_SEED_ADMIN_PASSWORD,
      },
      200,
      "/customer",
    );
    await admin.addCookies(await customer.cookies());
    await send(admin, "proxy", { path: "user" }, 400);
    const tablet = await admin.newPage();
    await tablet.setViewportSize({ width: 820, height: 1080 });
    tablet.on("dialog", (d) => d.accept());
    await tablet.goto(origin + "/en/admin/products/3");
    await tablet.waitForSelector("html[data-ready]");
    const editForm = tablet.locator("form.ncEdit");
    await expect(editForm.locator("select[name=category]")).toHaveValue("2");
    const stockField = editForm.locator("input[name=stock]");
    const before = Number(await stockField.inputValue());
    assert(before > 0);
    await stockField.fill("-1");
    assert(!(await stockField.evaluate((n) => n.checkValidity())));
    await tablet.goto(origin + "/ar/admin/orders/6");
    await expect(tablet.locator("main table")).toBeVisible();
    assert(
      await tablet.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await tablet.close();
    await send(admin, "active", { id: 2, active: false, role: "ADMIN" }, 400);
    await send(admin, "active", { id: "1/../../auth", active: false }, 400);
    await send(admin, "transition", { id: 2, status: "DELIVERED" }, 409);
    await send(admin, "retry", { id: 1 }, 409);
    await send(admin, "collect", { id: 2 }, 409);
    await send(admin, "upload", { id: 3 }, 400);
    const blocked = await admin.request.post(origin + "/admin-action", {
      headers,
      multipart: {
        id: "3",
        image: {
          name: "lab.jpg",
          mimeType: "image/jpeg",
          buffer: Buffer.from("invalid"),
        },
      },
    });
    assert.equal(blocked.status(), 403);
    await send(admin, "active", { id: 2, active: false });
    try {
      assert.equal(
        (await guest.request.get(origin + "/en/admin")).status(),
        403,
      );
    } finally {
      await send(admin, "active", { id: 2, active: true });
    }
    const group = { name: tag, description: "Lab" };
    await send(admin, "categories", { body: group });
    async function get(path) {
      const response = await admin.request.get(
        origin + "/en/admin/" + path.replace(/^([^?]+)/, "$1.data"),
      );
      assert.equal(response.status(), 200, path);
      return response.text();
    }
    async function lookup(path) {
      const result = await fetch(env.VITE_API_BASE_URL + "/v1/" + path);
      assert(result.ok);
      return (await result.json()).data;
    }
    const category = await lookup("categories/search?name=" + tag);
    await send(admin, "categories", {
      id: category.id,
      body: { ...group, description: "Test" },
    });
    const product = {
      name: tag,
      sku: tag.toUpperCase(),
      slug: tag.toLowerCase(),
      categoryDto: group,
      description: "Local verification",
      stock: 5,
      price: 120,
      currency: "EGP",
      isAvailable: true,
    };
    await send(admin, "products", { body: product });
    const productId = (await lookup("product/slug/" + product.slug)).id;
    await get("categories/" + category.id);
    await send(
      admin,
      "products",
      { id: productId, body: { ...product, stock: -1 } },
      400,
    );
    await send(admin, "products", {
      id: productId,
      body: { ...product, stock: 12 },
    });
    assert.equal((await lookup("product/" + productId)).stock, 12);
    await send(admin, "deleteCategory", { id: category.id }, 409);
    await send(admin, "deleteProduct", { id: productId });
    await send(admin, "deleteCategory", { id: category.id });
    await send(admin, "coupons", {
      body: {
        code: tag,
        discountType: "FIXED",
        discountValue: 25,
        expiryDate: "2030-12-31",
        minOrderValue: 300,
        maxUsage: 3,
      },
    });
    await get("inventory/3");
    const own = async (op, input = {}) => {
      const res = await guest.request.post(origin + "/customer", {
        headers,
        data: { op, input },
      });
      assert.equal(res.status(), 200, op);
      return res.json();
    };
    const cart = await own("cart");
    assert.equal(cart.cartItemList.length, 0);
    await own("add", { productId: 8, quantity: 1 });
    const { revision } = await own("summary");
    const placed = await own("checkout", {
      address: "Isolated COD " + tag,
      phone1: "0000000000",
      revision,
    });
    const id = placed.id || placed.orderId;
    assert(Number.isSafeInteger(id));
    await own("cod", { id });
    await send(admin, "transition", { id, status: "PROCESSING" });
    await send(admin, "transition", {
      id,
      status: "SHIPPED",
      trackingNumber: tag,
    });
    await send(admin, "transition", { id, status: "DELIVERED" }, 409);
    await send(admin, "collect", { id });
    await send(admin, "transition", { id, status: "DELIVERED" });
    await send(admin, "returnOrder", { id, cashRefundConfirmed: false }, 409);
    await send(admin, "returnOrder", { id, cashRefundConfirmed: true });
    assert.equal((await own("payment", { id })).status, "REFUNDED");
    const check = await get("coupons?page=1");
    assert(check.toLowerCase().includes(tag.toLowerCase()));
    const current = await getCoupon();
    assert(current.code.toUpperCase() === tag.toUpperCase());
    await send(admin, "coupons", {
      id: current.id,
      body: {
        code: current.code,
        discountType: "FIXED",
        discountValue: 26,
        expiryDate: "2030-12-31",
        minOrderValue: 300,
        maxUsage: 4,
      },
    });
    async function getCoupon() {
      const auth = await fetch(env.VITE_API_BASE_URL + "/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "demo.admin@example.test",
          password: env.ECOMMERCE_SEED_ADMIN_PASSWORD,
        }),
      });
      const token = (await auth.json()).data.accessToken;
      const response = await fetch(
        env.VITE_API_BASE_URL + "/v1/admin/coupon/code?code=" + tag,
        { headers: { Authorization: "Bearer " + token } },
      );
      return (await response.json()).data;
    }
    assert.equal(
      (await guest.request.get(origin + "/en/admin/audit")).status(),
      403,
    );
    console.log(
      "Direct session, origin, order, retry, CRUD and stock checks passed",
    );
  }
  for (const lang of ["en", "ar"]) {
    for (const [name, path] of Object.entries({
      overview: "admin",
      reports: "admin/reports",
      products: "admin/products",
      create: "admin/products/new",
      edit: "admin/products/3",
      images: "admin/products/3",
      categories: "admin/categories",
      inventory: "admin/inventory?threshold=10",
      movements: "admin/inventory/3",
      orders: "admin/orders",
      detail: "admin/orders/6",
      customers: "admin/customers",
      coupons: "admin/coupons",
      audit: "admin/audit",
      notifications: "admin/notifications",
      mobile: "admin",
      home: "",
      catalog: "products",
      product: "product/pulse-phone-100",
    })) {
      const width = name === "mobile" ? 390 : 1440;
      await page.setViewportSize({ width, height: width === 390 ? 844 : 960 });
      const response = await page.goto(origin + "/" + lang + "/" + path);
      assert.equal(response.status(), 200, path);
      await page.waitForSelector("html[data-ready]");
      if (path.startsWith("admin")) {
        assert.equal(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          true,
          name,
        );
        assert.match(response.headers()["cache-control"], /no-store/);
        assert.match(response.headers()["x-robots-tag"], /noindex/);
        await expect(page.locator(".ncAdmin")).toHaveCount(1);
        if (["overview", "reports", "mobile"].includes(name))
          await page.waitForSelector(".ncBar");
        if (name === "images") {
          await page.locator("input[type=file]").setInputFiles({
            name: "sample.png",
            mimeType: "image/png",
            buffer: await sharp("public/studio/nc4-1000-front.webp")
              .png()
              .toBuffer(),
          });
          await page.locator("img[src^='blob:']").scrollIntoViewIfNeeded();
        }
      } else await page.locator("main").waitFor();
      await page.evaluate(() => document.fonts.ready);
      await wait(350);
      if (name === "mobile") {
        await page.locator("header button").first().click();
        await expect(page.locator("aside")).toBeVisible();
        await page.locator("header button").first().click();
      }
      const mask = page.locator("input[type=password],input[type=email]");
      await sharp(await page.screenshot({ mask: [mask] }))
        .resize({ width: Math.min(1220, width) })
        .webp({ quality: 83 })
        .toFile(directory + "/" + lang + "-" + name + ".webp");
      console.log(lang, name);
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
