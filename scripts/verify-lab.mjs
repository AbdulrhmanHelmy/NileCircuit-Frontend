import { exerciseRotation } from "./session-lab.mjs";
import { chromium, firefox, webkit, expect } from "@playwright/test";
import sharp from "sharp";
import { mkdirSync } from "node:fs";
import { randomUUID, randomBytes } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
const origin = process.env.SITE_ORIGIN;
if (
  process.env.NC_LAB !== "1" ||
  process.env.NODE_ENV === "production" ||
  !/^http:\/\/localhost:\d{4,5}$/.test(origin) ||
  !/^http:\/\/127\.0\.0\.1:\d+\/api$/.test(process.env.VITE_API_BASE_URL || "")
)
  throw Error("Requires local lab");
const sink = Number(process.env.NC_MAIL_CAPTURE_PORT || 2530);
if (!Number.isInteger(sink) || sink < 1024 || sink > 65535)
  throw Error("Invalid loopback sink");
const email = "lab" + randomUUID().slice(0, 8) + "@example.invalid";
const password = randomBytes(20).toString("base64url");
const channel = {
  Origin: origin,
  "Content-Type": "application/json",
  "X-NC-Action": "1",
};
const expanded = process.argv.includes("--expanded");
const directory = expanded
  ? "docs/design/admin/regression"
  : "docs/design/commerce";
mkdirSync(directory, { recursive: true });
let count = 0;
const stage = (name) => console.log(++count, name);
async function codeFor(address) {
  for (let n = 0; n < 50; n++) {
    const text = await (
      await fetch("http://127.0.0.1:" + sink + "/" + address)
    ).text();
    if (text.length === 43) return text;
    await delay(250);
  }
  throw Error("No local message");
}
async function api(context, op, input = {}, expected = 200) {
  const response = await context.request.post(origin + "/customer", {
    headers: channel,
    data: { op, input },
  });
  if (response.status() !== expected)
    throw Error(
      op + " expected " + expected + " received " + response.status(),
    );
  if (!response.headers()["cache-control"].includes("no-store"))
    throw Error("Missing private headers");
  const body = await response.text();
  if (/accessToken|refreshToken|Bearer |eyJhbGci/.test(body))
    throw Error("Leaked credential");
  return JSON.parse(body);
}

const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({
  locale: "en-US",
  reducedMotion: "reduce",
});
const page = await context.newPage();
page.setDefaultTimeout(12000);
page.on("pageerror", (error) => console.log("browser failure", error.name));
page.on("response", (response) => {
  if (response.url().endsWith("/customer") && response.status() >= 400)
    console.log(
      "bridge",
      response.request().postDataJSON().op,
      response.status(),
    );
});
async function go(path) {
  await page.goto(origin + path, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("html[data-ready]");
  if (await page.locator(".ncSkeleton").count())
    await page.locator(".ncSkeleton").first().waitFor({ state: "hidden" });
  await page.waitForTimeout(400);
}
async function shot(name) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images]
        .filter((i) => i.src.includes("/symbol") || i.src.includes("/demo"))
        .map((i) => i.decode()),
    );
  });
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 940 });
    await delay(160);
    await page.evaluate(() => {
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
      );
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (
          node.parentElement?.tagName !== "SCRIPT" &&
          node.textContent?.includes("@example.invalid")
        )
          node.textContent = "noor@example.invalid";
      }
    });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    if (overflow > 2)
      throw Error("Overflow " + name + " " + width + " " + overflow);
    const screenshot = await page.screenshot({
      fullPage: true,
      animations: "disabled",
      mask: [page.locator("input[type=password],input[type=email]")],
      maskColor: "#d4ebe7",
    });
    await sharp(screenshot)
      .resize(Math.min(width, 1280))
      .webp({ quality: 78 })
      .toFile(directory + "/" + name + "-" + width + ".webp");
  }
  await page.setViewportSize({ width: 1440, height: 940 });
}
async function write(op, trigger, status = 200) {
  const res = page.waitForResponse(
    (r) =>
      r.url() === origin + "/customer" && r.request().postDataJSON().op === op,
  );
  await trigger();
  const response = await res;
  if (response.status() !== status)
    throw Error(op + " returned " + response.status());
  await page.waitForTimeout(550);
}
async function form(op, fields) {
  for (const [name, value] of Object.entries(fields))
    await page
      .locator("form")
      .first()
      .locator("[name=" + name + "]")
      .fill(value);
  await write(op, () => page.locator("form .action").first().click());
}
const customer = { username: "Noor Adel", email, password };
const addr = {
  label: "Studio",
  address: "8 Demo Street, Garden City, Cairo",
  phone: "01000000000",
};
try {
  const localCheck = await context.request.post(origin + "/customer", {
    headers: { ...channel, "X-NC-Lab": "isolated" },
    data: { op: "preview", input: {} },
  });
  if (!localCheck.ok() || (await localCheck.json())?.lab !== true)
    throw Error("Local lab verification failed");
  const csrf = await context.request.post(origin + "/customer", {
    headers: { ...channel, Origin: "https://foreign.invalid" },
    data: { op: "clear", input: {} },
  });
  expect(csrf.status()).toBe(403);
  await api(context, "summary", {}, 401);
  const protectedRoute = await context.request.get(origin + "/ar/cart", {
    maxRedirects: 0,
  });
  expect(protectedRoute.status()).toBe(302);
  expect(protectedRoute.headers().location).toContain("/ar/login");
  stage("CSRF and anonymous guard");
  await go("/ar/register");
  await shot("register");
  await form("register", customer);
  await go("/en/verify-email");
  await shot("verify");
  await form("verify", { token: await codeFor(email) });
  stage("Registration and email verification");
  await go("/ar/forgot-password");
  await shot("forgot");
  await form("forgot", { email });
  const replacement = randomUUID();
  await go("/en/reset-password");
  await shot("reset");
  await form("reset", { token: await codeFor(email), password: replacement });
  stage("Forgot and reset");
  await go("/en/login?next=//foreign.invalid");
  await shot("login");
  await api(context, "login", { email, password }, 401);
  await form("login", { email, password: replacement });
  await page.waitForURL("**/en/account");
  await page.waitForSelector(".intro");
  const cookie = (await context.cookies()).find((c) => c.httpOnly);
  if (
    !cookie ||
    !cookie.secure ||
    cookie.sameSite !== "Lax" ||
    cookie.value.length !== 43
  )
    throw Error("Session flags");
  const html = await context.request.get(origin + "/en/account");
  if (
    !(html.headers()["cache-control"] || "").includes("no-store") ||
    !(await html.text()).includes("noindex") ||
    (await html.text()).includes(email)
  )
    throw Error("Private SSR");
  if (
    await page.evaluate(() =>
      /accessToken|refreshToken|eyJhbGci/.test(
        JSON.stringify([
          localStorage,
          sessionStorage,
          document.cookie,
          location.href,
        ]),
      ),
    )
  )
    throw Error("Exposed session");
  stage("Login, redirect, session cookie, private SSR and browser storage");
  await go("/ar/account/profile");
  await page.waitForSelector("input[name=username]");
  await shot("profile");
  await form("rename", { username: "Noor Karim" });
  expect((await api(context, "profile")).username).toBe("Noor Karim");
  await go("/en/account/addresses");
  await page.waitForSelector("input[name=label]");
  await form("saveAddress", addr);
  await shot("addresses");
  const [address] = await api(context, "addresses");
  await api(context, "saveAddress", { ...addr, id: address.id, label: "Home" });
  expect((await api(context, "addresses"))[0].label).toBe("Home");
  stage("Profile and saved address");
  await go("/en/products");
  await page.locator(".customerTools b").first().waitFor();
  await write("like", () =>
    page.locator("article .purchase [aria-pressed]").nth(2).click(),
  );
  await go("/ar/wishlist");
  await page.waitForSelector(".saved img");
  await shot("wishlist");
  await write("add", () => page.locator(".saved .mint").first().click());
  await page.waitForSelector(".drawer[open]");
  await page.keyboard.press("Escape");
  await api(context, "unlike", { productId: 3 });
  expect((await api(context, "summary")).products.length).toBe(0);
  stage("Favourites and cart synchronization");
  await go(expanded ? "/en/product/4" : "/en/product/2");
  await page.locator(".customerTools b").first().waitFor();
  await write("add", () => page.locator(".detail .mint").first().click());
  await page.waitForSelector(".drawer[open]");
  await shot("drawer");
  await page.keyboard.press("Escape");
  await api(context, "update", { productId: 3, quantity: 2 });
  await api(context, "remove", { productId: expanded ? 4 : 2 });
  await api(
    context,
    "add",
    { productId: expanded ? 17 : 7, quantity: 30 },
    409,
  );
  await go("/ar/cart");
  await page.waitForSelector("input[name=quantity]");
  await shot("cart");
  const list = await api(context, "cart");
  expect(list.cartItemList[0].quantity).toBe(2);
  stage("Cart drawer, detail, quantity, removal and unavailable item");
  await go("/en/checkout");
  await page.waitForSelector("input[name=phone1]");
  await page.selectOption("select", String(address.id));
  await page.fill("input[name=code]", expanded ? "NILE4100" : "LAB10");
  await write("quote", () =>
    page.locator("form:has(input[name=code]) button").first().click(),
  );
  await page.locator("input[value=selectTest]").check();
  await shot("checkout");
  await page.setViewportSize({ width: 390, height: 900 });
  const submit = page.locator("form:has(input[name=phone1]) button.action");
  await submit.click();
  await write("checkout", () => submit.click());
  await page.waitForURL("**/en/checkout/success?**");
  await page.waitForSelector(".timeline");
  await shot("confirmation");
  const id = Number(new URL(page.url()).searchParams.get("order"));
  const order = await api(context, "order", { id });
  expect(order.discountAmount).toBeGreaterThan(0);
  expect((await api(context, "cart")).cartItemList.length).toBe(0);
  stage("Mobile checkout, coupon, server confirmation");
  await write("selectTest", () =>
    page.locator(".panelBox .bar button.action").first().click(),
  );
  await write("confirmTest", () =>
    page.locator(".panelBox > button.action").first().click(),
  );
  expect((await api(context, "payment", { id })).status).toBe("PAID");
  await shot("paid");
  await api(context, "cancel", { id });
  expect((await api(context, "payment", { id })).status).toBe("REFUNDED");
  stage("Explicit test payment, cancellation and test refund");
  await api(context, "add", { productId: 5, quantity: 1 });
  const { revision } = await api(context, "summary");
  const checkout = { revision, address: addr.address, phone1: addr.phone };
  const first = await Promise.allSettled([
    api(context, "checkout", checkout),
    api(context, "checkout", checkout, 409),
  ]);
  expect(first.filter((r) => r.status === "fulfilled").length).toBe(2);
  const recent = await api(context, "summary");
  const cod = await api(context, "cod", { id: recent.lastOrder });
  expect(cod.status).toBe("PENDING");
  await api(context, "cancel", { id: recent.lastOrder });
  expect((await api(context, "orders")).items.length).toBe(2);
  stage("Concurrent submission, cash on delivery and cancellation");
  for (const [path, name, selector] of [
    ["/ar/account", "account", ".intro"],
    ["/en/account/orders", "orders", "a.line"],
    ["/ar/account/orders/" + id, "detail", ".timeline"],
    ["/en/account/notifications", "notifications", ".deck .line"],
  ]) {
    await go(path);
    await page.waitForSelector(selector);
    await shot(name);
  }
  const alerts = await api(context, "notifications");
  if (alerts.items.length) {
    await api(context, "mark", { id: alerts.items[0].id });
    expect((await api(context, "notifications")).items[0].readAt).toBeTruthy();
  }
  await api(context, "deleteAddress", { id: address.id });
  stage("History, details, notifications and delete address");
  const second = await browser.newContext();
  const other = {
    username: "Omar",
    email: "omar" + Date.now() + "@example.invalid",
    password: randomUUID(),
  };
  await api(second, "register", other);
  await api(second, "verify", { token: await codeFor(other.email) });
  await api(second, "login", other);
  expect((await api(second, "summary")).user.email).toBe(other.email);
  const denied = await second.request.post(origin + "/customer", {
    headers: channel,
    data: { op: "order", input: { id } },
  });
  expect([403, 404]).toContain(denied.status());
  await exerciseRotation(second, api);
  stage("Concurrent refresh, replay detection, expiry and revocation");
  await api(second, "summary", {}, 401);
  await second.close();
  stage("Identity isolation and cross-account denial " + denied.status());
  const capture = await context.storageState();
  await api(context, "logout");
  const replay = await browser.newContext({ storageState: capture });
  await api(replay, "summary", {}, 401);
  await replay.close();
  stage("Logout and replay rejection");
  for (const browserType of [firefox, webkit]) {
    let otherBrowser;
    try {
      otherBrowser = await browserType.launch();
    } catch {
      console.log(browserType.name(), "unavailable");
      continue;
    }
    try {
      const secure = process.env.NC_LOCAL_TLS;
      const session = await otherBrowser.newContext({
        ignoreHTTPSErrors: !!secure,
      });
      await api(session, "login", { email, password: replacement });
      const tab = await session.newPage();
      if (secure) {
        if (!/^https:\/\/localhost:\d{4,5}$/.test(secure))
          throw Error("Only local TLS");
        const cookies = (await session.cookies()).filter((c) => c.httpOnly);
        await session.clearCookies();
        await session.addCookies(
          cookies.map(({ name, value }) => ({
            name,
            value,
            secure: true,
            httpOnly: true,
            sameSite: "Lax",
            url: secure + "/",
          })),
        );
      }
      await tab.goto((secure || origin) + "/ar/account");
      await tab.waitForSelector(".intro", { timeout: 14000 });
      await tab.goto((secure || origin) + "/en/account/orders");
      await tab.waitForSelector("a.line", { timeout: 14000 });
      await tab
        .locator(".signOut")
        .click({ noWaitAfter: true })
        .catch(async (error) => {
          if (!error.message.includes("NS_BINDING_ABORTED")) throw error;
        });
      await expect
        .poll(() => new URL(tab.url()).pathname, { timeout: 11000 })
        .toBe("/en/login");
      expect((await session.cookies()).filter((c) => c.httpOnly)).toHaveLength(
        0,
      );
      stage(browserType.name() + " restored account");
    } finally {
      await otherBrowser.close();
    }
  }
} finally {
  await browser.close();
}
