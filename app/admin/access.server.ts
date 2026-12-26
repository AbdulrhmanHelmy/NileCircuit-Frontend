import { z } from "zod";
import { exclusive, Failure } from "../commerce/vault.server";
import {
  authenticated,
  sameSite,
  privateHeaders,
  lab,
} from "../commerce/bridge.server";
const identity = z.object({
  active: z.literal(true),
  verified: z.literal(true),
  role: z.literal("ADMIN"),
});
const id = z.number().int().positive().safe();
const label = z.string().trim().min(1).max(255);
const description = z.string().max(255).nullable();
const number = z.number().int().nonnegative().max(2147483647);
const money = z.number().nonnegative().max(999999999999.99).multipleOf(0.01);
const category = z.object({ name: label, description }).strict();
const product = z
  .object({
    name: label,
    description,
    categoryDto: category,
    stock: number,
    isAvailable: z.boolean(),
    price: money,
    currency: z.string().regex(/^[A-Z]{3}$/),
    sku: z.string().regex(/^[A-Za-z0-9_-]{1,64}$/),
    slug: z.string().regex(/^[a-z0-9-]{1,120}$/),
  })
  .strict();
const coupon = z
  .object({
    code: z.string().regex(/^[A-Za-z0-9_-]{1,64}$/),
    discountType: z.enum(["FIXED", "PERCENTAGE"]),
    discountValue: money.positive(),
    expiryDate: z.iso.date(),
    minOrderValue: money,
    maxUsage: number.positive(),
  })
  .strict()
  .refine((c) => c.discountType === "FIXED" || c.discountValue <= 100);
const save = <T extends z.ZodType>(schema: T) =>
  z.object({ id: id.optional(), body: schema }).strict();
export const commands = {
  products: save(product),
  categories: save(category),
  coupons: save(coupon),
  deleteProduct: z.object({ id }).strict(),
  deleteCategory: z.object({ id }).strict(),
  active: z.object({ id, active: z.boolean() }).strict(),
  retry: z.object({ id }).strict(),
  transition: z
    .object({
      id,
      status: z.enum(["PROCESSING", "SHIPPED", "DELIVERED"]),
      trackingNumber: z.string().trim().max(100).optional(),
    })
    .strict()
    .refine((v) => v.status !== "SHIPPED" || v.trackingNumber),
  collect: z.object({ id }).strict(),
  returnOrder: z.object({ id, cashRefundConfirmed: z.boolean() }).strict(),
  removeImage: z.object({ id, imageId: id }).strict(),
  upload: z
    .object({
      id,
      image: z.file().max(5242880).min(1).mime(["image/png", "image/jpeg"]),
    })
    .strict(),
};
type Command = {
  [K in keyof typeof commands]: {
    op: K;
    input: z.output<(typeof commands)[K]>;
  };
}[keyof typeof commands];
type Api = Parameters<Parameters<typeof authenticated>[3]>[0];
async function perform(api: Api, c: Command) {
  const { op, input } = c;
  const key = input.id;
  switch (c.op) {
    case "products":
    case "categories":
    case "coupons": {
      const path = {
        products: "product/admin",
        categories: "categories/admin",
        coupons: "admin/coupon",
      }[c.op];
      return api(
        path + (key ? "/" + key : ""),
        key ? "PUT" : "POST",
        c.input.body,
      );
    }
    case "deleteProduct":
      return api("product/admin/" + key, "DELETE");
    case "deleteCategory":
      return api("categories/admin/" + key, "DELETE");
    case "active":
      return api(
        "admin/customers/" + key + "/active?active=" + c.input.active,
        "PUT",
      );
    case "retry":
      return api("admin/notifications/" + key + "/retry", "POST");
    case "transition": {
      const { status, trackingNumber } = c.input;
      return api("orders/admin/" + key + "/status", "PUT", {
        status,
        trackingNumber,
      });
    }
    case "returnOrder":
    case "collect":
      if (!lab()) throw new Failure(403);
      return op === "collect"
        ? api("payment/admin/cod/collect?orderId=" + key, "POST")
        : api(
            "orders/admin/" +
              key +
              "/return?cashRefundConfirmed=" +
              c.input.cashRefundConfirmed,
            "PUT",
          );
    case "upload":
    case "removeImage": {
      if (
        process.env.NC_CLOUD_WRITES !== "approved" ||
        process.env.NC_LAB === "1"
      )
        throw new Failure(403);
      if (c.op === "removeImage")
        return api(
          "product/admin/img/" + key + "/" + c.input.imageId,
          "DELETE",
        );
      const form = new FormData();
      form.set(
        "image",
        c.input.image,
        "product." + (c.input.image.type === "image/png" ? "png" : "jpg"),
      );
      return api("product/admin/img/" + key, "POST", form);
    }
  }
}
export const sections = [
  "overview",
  "reports",
  "products",
  "categories",
  "inventory",
  "orders",
  "customers",
  "coupons",
  "audit",
  "notifications",
] as const;
const routes = {
  products: "product/search",
  categories: "categories",
  inventory: "product/admin/inventory/low-stock",
  orders: "orders/all",
  customers: "admin/customers",
  coupons: "admin/coupon",
  audit: "admin/audit",
  notifications: "admin/notifications",
};
const day = (offset: number) =>
  new Date(Date.now() - offset * 86400000).toISOString().slice(0, 10);
export async function readWorkspace(api: Api, url: URL) {
  const [locale, , area = "overview", key, extra] = url.pathname
    .replace(/\/$/, "")
    .slice(1)
    .split("/");
  const parsed = z.enum(sections).safeParse(area);
  if (!parsed.success) throw new Failure(404);
  const section = parsed.data;
  const create = key === "new";
  if (key && !create && !/^[1-9][0-9]{0,14}$/.test(key)) throw new Failure(404);
  if (
    extra !== undefined ||
    (create && !["products", "categories", "coupons"].includes(section))
  )
    throw new Failure(404);
  const item = key && !create ? id.parse(Number(key)) : undefined;
  const query = url.searchParams;
  const page = z
    .number()
    .int()
    .min(0)
    .max(10000)
    .parse(Number(query.get("page") || 0));
  const term = z
    .string()
    .max(100)
    .parse(query.get("term") || "");
  const sort = z
    .enum(["id", "name", "price", "price-desc"])
    .parse(query.get("sort") || "id");
  const from = z.iso.date().parse(query.get("from") || day(29));
  const to = z.iso.date().parse(query.get("to") || day(0));
  const base = {
    locale,
    section,
    item,
    create,
    page,
    term,
    sort,
    from,
    to,
    lab: lab(),
    cloud:
      process.env.NC_CLOUD_WRITES === "approved" && process.env.NC_LAB !== "1",
  };
  if (section === "overview" || section === "reports") {
    if (
      from > to ||
      Date.parse(to) - Date.parse(from) > 364 * 86400000 ||
      to === "9999-12-31"
    )
      throw new Failure(400);
    const report = await api(
      "admin/reports/commerce?from=" +
        from +
        "&to=" +
        new Date(Date.parse(to) + 86400000).toISOString().slice(0, 10),
    );
    if (section === "reports") return { ...base, report };
    type Slice = {
      items: { id: number; orderStatus: string }[];
      totalElements: number;
      totalPages: number;
    };
    const stock = await api<Slice>(
      "product/admin/inventory/low-stock?threshold=5&size=1",
    );
    const dead = await api<Slice>("admin/notifications?status=DEAD&size=1");
    const first = await api<Slice>("orders/all?size=5");
    const tail =
      first.totalPages > 1
        ? await api<Slice>("orders/all?size=5&page=" + (first.totalPages - 1))
        : first;
    return {
      ...base,
      report,
      signals: {
        low: stock.totalElements,
        failed: dead.totalElements,
        latest: tail.items
          .map(({ id, orderStatus }) => ({ id, orderStatus }))
          .reverse(),
      },
    };
  }
  if (section === "customers" && item) {
    const list = await api<{ items: { id: number }[] }>(
      "admin/customers?size=15&page=" + page,
    );
    const record = list.items.find((row) => row.id === item);
    if (!record) throw new Failure(404);
    return {
      ...base,
      record: {
        id: record.id,
        ...Object.fromEntries(
          ["username", "verified", "active", "email"].map((field) => [
            field,
            (record as Record<string, unknown>)[field],
          ]),
        ),
      },
    };
  }
  if (section === "orders" && item) {
    const record = await api("orders/" + item);
    const payment = await api("payment/" + item);
    const reconciliation = await api("payment/admin/" + item + "/reconcile");
    const list = await api(
      "admin/audit?resourceType=ORDER&resourceId=" + item + "&page=" + page,
    );
    return { ...base, record, payment, reconciliation, list };
  }
  if (section === "inventory" && item) {
    const reconciliation = await api(
      "product/admin/inventory/" + item + "/reconcile",
    );
    const list = await api(
      "product/admin/inventory/" + item + "/movements?page=" + page,
    );
    return { ...base, list, reconciliation };
  }
  if (
    section === "products" ||
    section === "categories" ||
    section === "coupons"
  ) {
    if (item || create) {
      const record = item
        ? await api(
            {
              products: "product",
              categories: "categories",
              coupons: "admin/coupon",
            }[section] +
              "/" +
              item,
          )
        : {};
      const categories =
        section === "products"
          ? await api<{ items: { id: number }[]; totalPages: number }>(
              "categories?size=100",
            )
          : null;
      if (categories) {
        for (let p = 1; p < Math.min(categories.totalPages, 10); p++) {
          const next = await api<{ items: { id: number }[] }>(
            "categories?size=100&page=" + p,
          );
          categories.items.push(...next.items);
        }
      }
      if (section === "categories" && item) {
        const categoryProducts = await api<{
          products: { totalElements: number };
        }>("categories/" + item + "/products?size=1");
        return {
          ...base,
          record,
          categories,
          productCount: categoryProducts.products.totalElements,
        };
      }
      return { ...base, record, categories };
    }
  }
  if (item) throw new Failure(404);
  const params = new URLSearchParams({ page: String(page), size: "15" });
  if (section === "products") {
    params.set("sort", sort);
    if (term) params.set("term", term);
  }
  if (section === "inventory")
    params.set(
      "threshold",
      String(
        z
          .number()
          .int()
          .nonnegative()
          .max(1000000)
          .parse(Number(query.get("threshold") || 5)),
      ),
    );
  if (section === "notifications" && query.get("status"))
    params.set(
      "status",
      z
        .enum(["DEAD", "PENDING", "PROCESSING", "DELIVERED"])
        .parse(query.get("status")),
    );
  const list = await api<{
    items: Record<string, unknown>[];
    totalPages: number;
    totalElements: number;
  }>(routes[section] + "?" + params);
  if (section === "orders" || section === "customers") {
    const keys =
      section === "orders"
        ? ["id", "orderStatus", "totalAmount", "currency", "trackingNumber"]
        : ["id", "username", "active", "verified", "email"];
    list.items = list.items.map((row) =>
      Object.fromEntries(keys.map((k) => [k, row[k]])),
    );
  }
  return { ...base, list };
}
export async function workspace(request: Request, write = false) {
  const headers = privateHeaders();
  try {
    if (
      write &&
      (request.method !== "POST" ||
        !sameSite(
          request,
          request.headers
            .get("content-type")
            ?.startsWith("multipart/form-data;")
            ? "multipart/form-data"
            : "application/json",
        ))
    )
      throw new Failure(403);
    let command: Command | undefined;
    if (write) {
      const limit = request.headers
        .get("content-type")
        ?.startsWith("multipart/")
        ? 5300000
        : 8192;
      const length = Number(request.headers.get("content-length"));
      if (!length || length > limit) throw new Failure(413);
      const payload =
        limit === 8192
          ? await request.json()
          : {
              op: "upload",
              input: await request.formData().then((form) => ({
                id: Number(form.get("id")),
                image: form.get("image"),
              })),
            };
      if (
        !payload ||
        typeof payload.op !== "string" ||
        !Object.hasOwn(commands, payload.op)
      )
        throw new Failure(400);
      command = {
        op: payload.op,
        input: commands[payload.op as keyof typeof commands].parse(
          payload.input,
        ),
      } as Command;
    }
    const result = await exclusive(request, (session, save, remove) =>
      authenticated<unknown>(session, save, remove, async (api) => {
        if (!identity.safeParse(await api("user")).success)
          throw new Failure(403);
        if (command) {
          if (
            command.op === "deleteProduct" &&
            (process.env.NC_CLOUD_WRITES !== "approved" ||
              process.env.NC_LAB === "1")
          ) {
            const current = await api<{ images: unknown[] }>(
              "product/" + command.input.id,
            );
            if (current.images.length) throw new Failure(403);
          }
          await perform(api, command);
          return { ok: true };
        }
        return readWorkspace(api, new URL(request.url));
      }),
    );
    return Response.json(result, { headers });
  } catch (error) {
    const status =
      error instanceof Failure
        ? error.status
        : error instanceof z.ZodError || error instanceof SyntaxError
          ? 400
          : 503;
    return Response.json({ status }, { status, headers });
  }
}
