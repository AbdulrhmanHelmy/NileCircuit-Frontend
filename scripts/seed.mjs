import { format } from "prettier";
import fs from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { z } from "zod";
import { setTimeout as wait } from "node:timers/promises";
const groups = [
  "Mobiles & Accessories",
  "Laptops & Computers",
  "Audio & Headphones",
  "Gaming",
  "Wearables",
  "Monitors & Displays",
  "Power & Charging",
  "Smart Home",
];
const families = [
  "Pulse",
  "Strike",
  "Vector",
  "Orbit",
  "ChargeMax",
  "Wave",
  "Nova",
  "Core",
  "Atlas",
  "Volt",
  "Nexus",
  "Sentry",
];
const specs = [
  ["Phone", "هاتف", 6200, "GB storage", "جيجابايت تخزين", [64, 128, 256]],
  ["Laptop", "حاسوب محمول", 16500, "GB RAM", "جيجابايت ذاكرة", [8, 16, 32]],
  [
    "Headphones",
    "سماعات رأس",
    950,
    "hours playback",
    "ساعة تشغيل",
    [20, 35, 50],
  ],
  [
    "Controller",
    "ذراع تحكم",
    750,
    "hours wireless play",
    "ساعة لعب لاسلكي",
    [12, 18, 24],
  ],
  [
    "Watch",
    "ساعة ذكية",
    1350,
    "days battery life",
    "أيام للبطارية",
    [5, 7, 12],
  ],
  ["Monitor", "شاشة", 4400, "Hz refresh", "هرتز", [75, 120, 165]],
  [
    "Power Bank",
    "بطارية محمولة",
    680,
    "mAh capacity",
    "مللي أمبير ساعة",
    [5000, 10000, 20000],
  ],
  ["Camera", "كاميرا منزلية", 1150, "MP sensor", "ميجابكسل", [2, 4, 8]],
];
const series = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
const categories = groups.map((name) => ({
  name,
  description: name + " · NileCircuit",
}));
const products = series(120, (i) => {
  const g = Math.floor(i / 15),
    model = i % 15,
    [kind, ar, price, unit, arabic, values] = specs[g],
    spec = values[model % 3],
    brand = families[(g * 5 + model) % 12];
  const name = brand + " " + kind + " " + (100 + model * 10 + g);
  return {
    name,
    sku: "NC4-" + (1000 + i),
    slug: name.toLowerCase().replaceAll(" ", "-"),
    description:
      name +
      " · " +
      spec +
      " " +
      unit +
      " · " +
      ["Graphite", "Glacier blue", "Pearl", "Copper", "Sage"][
        Math.floor(model / 3)
      ],
    ar:
      ar +
      " " +
      brand +
      " " +
      (100 + model * 10 + g) +
      " · " +
      spec +
      " " +
      arabic +
      " · " +
      ["جرافيت", "أزرق جليدي", "لؤلؤي", "نحاسي", "أخضر"][Math.floor(model / 3)],
    price: Math.round((price * (1 + model * 0.092)) / 10) * 10 - 1,
    currency: "EGP",
    stock: model === 14 ? 0 : model === 13 ? 4 : 30 + (i % 45),
    isAvailable: model !== 14,
    categoryDto: categories[g],
    assets: ["front", "side"].map(
      (view) => "/studio/nc4-" + (1000 + i) + "-" + view + ".webp",
    ),
  };
});
const coupons = series(15, (i) => ({
  code: "NILE4" + (100 + i),
  discountType: i % 2 ? "FIXED" : "PERCENTAGE",
  discountValue: 5 + i,
  expiryDate: "2030-12-31",
  minOrderValue: 100,
  maxUsage: 100,
}));
const customers = series(50, (i) => ({
  username:
    ["Noor", "Ali", "Sara", "Hana", "Karim"][i % 5] +
    " " +
    [
      "Zaki",
      "Adel",
      "Sayed",
      "Hassan",
      "Nabil",
      "Amin",
      "Samir",
      "Kamel",
      "Farid",
      "Fathy",
    ][Math.floor(i / 5)],
  email: "nc4user" + i + "@example.invalid",
}));
const orders = series(250, (i) => ({
  customer: Math.floor(i / 5),
  sku: products[(Math.floor(i / 13) % 8) * 15 + (i % 13)].sku,
  key: "nc4-order-" + i,
  address: "Demo building " + i + ", Cairo",
  phone1: "0000000000",
  stage: i % 10,
}));
for (const [items, key, count] of [
  [customers, "email", 50],
  [orders, "key", 250],
  [orders, "address", 250],
  [categories, "name", 8],
  [coupons, "code", 15],
])
  assert.equal(new Set(items.map((r) => r[key])).size, count);
z.array(
  z.object({
    email: z.email().endsWith("@example.invalid"),
    username: z.string().min(1).max(100),
  }),
)
  .length(50)
  .parse(customers);
z.array(
  z.object({
    code: z.string().regex(/^[A-Z0-9]+$/),
    discountValue: z.number().positive().max(100),
    expiryDate: z.iso.date(),
    maxUsage: z.number().int().positive(),
  }),
)
  .length(15)
  .parse(coupons);
z.array(
  z.object({
    stage: z.number().int().min(0).max(9),
    customer: z.number().int().min(0).max(49),
    sku: z
      .string()
      .refine((v) => products.some((p) => p.sku === v && p.isAvailable)),
    phone1: z.literal("0000000000"),
  }),
)
  .length(250)
  .parse(orders);
for (const field of ["name", "slug", "sku"])
  assert.equal(new Set(products.map((p) => p[field])).size, 120);
z.array(
  z.object({
    name: z.string().min(1),
    price: z.number().positive(),
    stock: z.number().int().nonnegative(),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    ar: z.string().min(1),
    description: z.string().max(255),
    assets: z.array(z.string()).length(2),
  }),
)
  .length(120)
  .parse(products);
const save = async (name, value) =>
  fs.writeFileSync(
    "data/demo/" + name + ".json",
    await format(JSON.stringify(value), { parser: "json" }),
  );
for (const [name, value] of Object.entries({
  categories,
  products,
  coupons,
  customers,
  orders,
}))
  await save(name, value);
if (process.argv.includes("--assets") || process.argv.includes("--apply")) {
  const { default: sharp } = await import("sharp");
  const assets = products.flatMap((p) => p.assets);
  const files = [];
  for (const path of assets) {
    const bytes = fs.readFileSync("public" + path);
    assert.equal((await sharp(bytes).metadata()).format, "webp");
    files.push({
      path,
      bytes: bytes.length,
      sha256: createHash("sha256").update(bytes).digest("hex"),
    });
  }
  assert.equal(new Set(files.map((f) => f.sha256)).size, 240);
  await save("manifest", {
    source: "Original NileCircuit procedural models, scripts/studio.mjs",
    bytes: files.reduce((a, b) => a + b.bytes, 0),
    files,
  });
}
console.log(
  "Public plan: 8 categories, 120 products, 240 local files. Private lab: 15 coupons, 50 customers, 250 orders",
);
const plan = {
  categories: categories.map((c) => c.name),
  products: products.map((p) => ({
    sku: p.sku,
    slug: p.slug,
    category: p.categoryDto.name,
    assets: p.assets,
  })),
  target: "Public catalog only · no writes",
  cloudUploads: 0,
};
await save("public-plan", plan);
if (process.argv.includes("--read-public")) {
  assert(!process.argv.includes("--apply"));
  const host = fs
    .readFileSync(".env.example", "utf8")
    .split(/\r?\n/)[0]
    .split("=")[1];
  assert.equal(new URL(host).protocol, "https:");
  const pages = async (endpoint) => {
    const items = [];
    for (let page = 0; page < 10; page++) {
      const res = await fetch(
        host + "/v1/" + endpoint + "?size=100&page=" + page,
        {
          method: "GET",
          credentials: "omit",
          redirect: "error",
          signal: AbortSignal.timeout(20000),
        },
      );
      assert(res.ok);
      const { data } = await res.json();
      items.push(...data.items);
      if (data.last) return items;
    }
    throw Error("Read cap reached");
  };
  const remoteGroups = await pages("categories");
  const remoteProducts = await pages("product");
  const names = new Set(remoteGroups.map((g) => g.name.toLowerCase()));
  const conflicts = remoteProducts.filter((row) =>
    products.some(
      (p) => p.sku === row.sku || p.slug === row.slug || p.name === row.name,
    ),
  );
  const summary = {
    current: {
      categories: remoteGroups.length,
      products: remoteProducts.length,
    },
    wouldCreate: {
      categories: categories.filter((g) => !names.has(g.name.toLowerCase()))
        .length,
      products: products.length - conflicts.length,
    },
    collisions: conflicts.length,
    mutations: 0,
    cloudWrites: 0,
  };
  await save("public-check", summary);
  console.log(summary);
  assert(!summary.collisions, "Resolve catalog conflicts before proceeding");
}
if (!process.argv.includes("--apply")) process.exit();
const env = process.env;
assert.equal(env.NC_LAB, "1");
assert.equal(
  env.ECOMMERCE_DB_URL,
  "jdbc:mysql://127.0.0.1:3349/ecommerce_nc4_test?allowPublicKeyRetrieval=true&useSSL=false",
);
assert.equal(env.ECOMMERCE_MAIL_HOST, "127.0.0.1");
assert.equal(env.ECOMMERCE_MAIL_PORT, "2529");
assert.equal(env.VITE_API_BASE_URL, "http://127.0.0.1:8194/api");
assert(!env.VERCEL && env.NODE_ENV !== "production");
assert(
  env.ECOMMERCE_SEED_CUSTOMER_PASSWORD?.length >= 16 &&
    env.ECOMMERCE_SEED_ADMIN_PASSWORD?.length >= 16,
);
assert.equal(env.ECOMMERCE_SEED_DATABASE_NAME, "ecommerce_nc4_test");
const api = async (path, method = "GET", input, token, key) => {
  for (let attempt = 0; attempt < 4; attempt++) {
    const r = await fetch("http://127.0.0.1:8194/api/v1/" + path, {
      method,
      redirect: "error",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: "Bearer " + token } : {}),
        ...(key ? { "Idempotency-Key": key } : {}),
      },
      body: JSON.stringify(input),
    });
    if (r.status === 429) {
      console.log("Rate limit pause");
      await wait(61000);
      continue;
    }
    if (!r.ok)
      throw Error(
        method +
          " " +
          path.split("?")[0] +
          " " +
          r.status +
          " " +
          (await r.json()).message,
      );
    return r.status === 204 ? null : (await r.json()).data;
  }
  throw Error("Retry limit");
};
const login = async (email, password) =>
  (await api("auth/login", "POST", { email, password })).accessToken;
const admin = await login(
  "demo.admin@example.test",
  env.ECOMMERCE_SEED_ADMIN_PASSWORD,
);
const manage = (path, method, input) => api(path, method, input, admin);
const all = async (path) => {
  const rows = [];
  for (let page = 0; page < 100; page++) {
    const data = await manage(path + "?size=100&page=" + page);
    rows.push(...data.items);
    if (data.last) return rows;
  }
  throw Error("Pagination limit");
};
const groupsNow = await all("categories");
for (const item of categories)
  if (!groupsNow.some((c) => c.name === item.name))
    await manage("categories/admin", "POST", item);
const stock = await all("product");
const created = [];
const knownCoupons = (await all("admin/coupon")).filter((row) =>
  coupons.some((c) => c.code === row.code),
);
for (const row of knownCoupons) {
  const target = coupons.find((c) => c.code === row.code);
  for (const k of Object.keys(target))
    assert.equal(target[k], row[k], row.code + " mismatch: " + k);
}
for (const original of products) {
  const item = Object.fromEntries(
    Object.entries(original).filter(([key]) => !["ar", "assets"].includes(key)),
  );
  const found = stock.find((p) => p.sku === item.sku);
  if (found) {
    for (const key of ["slug", "name", "price", "currency", "description"])
      assert.equal(found[key], item[key], item.sku + " drift: " + key);
    assert.equal(found.category.name, item.categoryDto.name);
  } else {
    stock.push(await manage("product/admin", "POST", item));
    created.push(item.sku);
    if (created.length % 15 === 0)
      console.log("Added products", created.length);
  }
}
const verified = (await all("product")).filter((p) =>
  products.some((row) => row.sku === p.sku),
);
assert.equal(verified.length, 120);
console.log("Catalog verified", verified.length, "of", stock.length);
if (!process.argv.includes("--transactions")) process.exit();
const existing = knownCoupons;
for (const item of coupons)
  if (!existing.some((c) => c.code === item.code))
    await manage("admin/coupon", "POST", item);
const accounts = await all("admin/customers");
const plannedAddresses = new Set(orders.map((o) => o.address));
const previous = (await all("orders/all")).filter((o) =>
  plannedAddresses.has(o.address),
);
const completed = new Map(previous.map((o) => [o.address, o]));
assert.equal(previous.length, completed.size);
const desired = [
  "CANCELED",
  "NEW",
  "NEW",
  "NEW",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "DELIVERED",
  "DELIVERED",
  "RETURNED",
];
for (const [index, person] of customers.entries()) {
  const password = createHash("sha256")
    .update(env.ECOMMERCE_SEED_CUSTOMER_PASSWORD + person.email)
    .digest("hex");
  let user = accounts.find((a) => a.email === person.email);
  if (!user) await api("auth/register", "POST", { ...person, password });
  if (!user?.verified) {
    if (user)
      await api("auth/verification/resend", "POST", { email: person.email });
    let token;
    for (let n = 0; n < 40 && !token; n++) {
      await wait(500);
      token = await (
        await fetch("http://127.0.0.1:2530/" + person.email, {
          redirect: "error",
        })
      ).text();
    }
    assert(token, "Missing local verification");
    await api("auth/verify", "POST", { token });
  }
  const batch = orders.filter((o) => o.customer === index);
  if (
    user?.verified &&
    batch.every(
      (o) => completed.get(o.address)?.orderStatus === desired[o.stage],
    )
  )
    continue;
  const access = await login(person.email, password);
  const own = (path, method, input, key) =>
    api(path, method, input, access, key);
  const history = await own("orders?size=100");
  for (const { sku, key, address, phone1, stage } of batch) {
    let order = history.items.find((o) => o.address === address);
    if (!order) {
      const product = stock.find((p) => p.sku === sku);
      const cart = await own("cart");
      if (!cart.cartItemList.length)
        await own("cart?productId=" + product.id + "&quantity=1", "POST");
      else
        assert(
          cart.cartItemList.length === 1 &&
            cart.cartItemList[0].product.id === product.id,
        );
      order = await own(
        "orders/checkout",
        "POST",
        { address, phone1, couponCode: coupons[index % 15].code },
        key,
      );
    }
    const id = order.id;
    if (["CANCELED", "RETURNED"].includes(order.orderStatus)) continue;
    if (stage === 0) {
      await own("orders/" + id + "/cancel", "PUT");
      continue;
    }
    if (stage === 1) continue;
    if (order.orderStatus === "NEW") {
      const existingPayment = await own("payment/" + id);
      if (existingPayment.method)
        assert.equal(
          existingPayment.method,
          stage === 2 ? "CASH_ON_DELIVERY" : "TEST",
        );
      if (!existingPayment.method)
        await own(
          "payment/" + (stage === 2 ? "cod" : "test") + "?orderId=" + id,
          "POST",
        );
      if (stage === 2) continue;
      if (existingPayment.status !== "PAID")
        await own("payment/test/confirm?orderId=" + id, "POST");
      if (stage === 3) continue;
    }
    const states = ["NEW", "PROCESSING", "SHIPPED", "DELIVERED"];
    for (
      let j = states.indexOf(order.orderStatus) + 1;
      j <= Math.min(stage - 3, 3);
      j++
    )
      await manage("orders/admin/" + id + "/status", "PUT", {
        status: states[j],
        trackingNumber: "NC4-" + id,
      });
    if (stage === 9) await manage("orders/admin/" + id + "/return", "PUT");
  }
  console.log("Completed customer", index + 1);
}
const result = (await all("orders/all")).filter((o) =>
  plannedAddresses.has(o.address),
);
assert.equal(result.length, 250);
for (const plan of orders) {
  const matches = result.filter((o) => o.address === plan.address);
  assert.equal(matches.length, 1);
  assert.equal(matches[0].orderStatus, desired[plan.stage]);
  assert.equal(matches[0].orderItems[0].product.sku, plan.sku);
}
const customersNow = await all("admin/customers");
assert.equal(
  customersNow.filter(
    (c) => c.active && c.verified && customers.some((p) => p.email === c.email),
  ).length,
  50,
);
const couponsNow = await all("admin/coupon");
assert.equal(
  couponsNow.filter((c) => coupons.some((p) => p.code === c.code)).length,
  15,
);
console.log("Verified order count", result.length);
const stats = {};
for (const row of result)
  stats[row.orderStatus] = (stats[row.orderStatus] || 0) + 1;
await save("lab-result", {
  plannedCustomers: 50,
  verifiedCustomers: 50,
  coupons: 15,
  orders: result.length,
  states: stats,
  products: verified.length,
  additionalProducts: stock.length - verified.length,
  catalogInsertedThisRun: created.length,
  ordersBefore: previous.length,
  ordersAdded: result.length - previous.length,
});
