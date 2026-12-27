import { z } from "zod";
import { manifest } from "./demo.server";
export const demo =
  import.meta.env.DEV &&
  process.env.NODE_ENV !== "production" &&
  process.env.NC_DEMO === "1";
export const category = z.object({ id: z.number(), name: z.string() });
export const product = z
  .object({
    id: z.number(),
    name: z.string(),
    description: z.string().nullish(),
    price: z.number(),
    currency: z.string().regex(/^[A-Z]{3}$/),
    stock: z.number(),
    isAvailable: z.boolean(),
    category,
    images: z.array(z.object({ url: z.string().nullable() })),
    sku: z.string().nullish(),
    slug: z
      .string()
      .regex(/^[a-z0-9-]{1,120}$/)
      .nullish(),
  })
  .transform((p) =>
    p.images.length ? p : { ...p, images: illustration(p.id, p.sku) },
  );
export type Product = z.infer<typeof product>;
export const page = <T extends z.ZodType>(item: T) =>
  z.object({ items: z.array(item), totalPages: z.number() });
export function illustration(id: number, sku?: string | null) {
  if (
    import.meta.env.DEV &&
    process.env.NC_LAB === "1" &&
    !process.env.VERCEL &&
    import.meta.env.VITE_API_BASE_URL?.startsWith("http://127.0.0.1:") &&
    sku &&
    /^NC4-(10[0-9]{2}|11[01][0-9])$/.test(sku)
  )
    return ["front", "side"].map((view) => ({
      url: "/studio/" + sku.toLowerCase() + "-" + view + ".webp",
    }));
  if (
    import.meta.env.DEV &&
    process.env.NC_LAB === "1" &&
    process.env.NODE_ENV !== "production" &&
    !process.env.VERCEL &&
    import.meta.env.VITE_API_BASE_URL?.startsWith("http://127.0.0.1:") &&
    Number.isInteger(id) &&
    id > 0 &&
    id <= 32 &&
    sku === "NC-" + id
  )
    return ["/demo/" + id + "-main.webp", "/demo/" + id + "-detail.webp"].map(
      (url) => ({ url }),
    );
  return [];
}
const cache = new Map<string, { until: number; value: Promise<unknown> }>();
export async function read<T>(path: string, schema: z.ZodType<T>): Promise<T> {
  const existing = cache.get(path);
  if (existing && existing.until > Date.now())
    return existing.value as Promise<T>;
  const task: Promise<T> = Promise.resolve().then(async () => {
    try {
      const endpoint =
        (import.meta.env.VITE_API_BASE_URL ||
          "https://springbootecommerceapi.rimbra.live/api") +
        "/v1/" +
        path;
      const deadline = AbortSignal.timeout(24000);
      async function request(attempt: number): Promise<Response> {
        try {
          const response = await fetch(endpoint, {
            credentials: "omit",
            signal: AbortSignal.any([deadline, AbortSignal.timeout(16000)]),
          });
          if (attempt === 0 && [502, 503, 504].includes(response.status)) {
            await response.body?.cancel();
            return request(1);
          }
          if (!response.ok)
            console.warn(
              "catalog status",
              path.split(/[/?]/)[0],
              response.status,
            );
          return response;
        } catch (error) {
          console.warn(
            "catalog transport",
            path.split(/[/?]/)[0],
            error instanceof Error ? error.name : "unknown",
            attempt,
          );
          if (!attempt && !deadline.aborted) return request(1);
          throw error;
        }
      }
      const response = await request(0);
      if (response.status === 400) throw new Response(null, { status: 400 });
      if (response.status === 404) throw new Response(null, { status: 404 });
      if (!response.ok) throw Error();
      return schema.parse((await response.json()).data);
    } catch (error) {
      if (error instanceof z.ZodError || error instanceof SyntaxError)
        console.warn("catalog payload", path.split(/[/?]/)[0], error.name);
      if (cache.get(path)?.value === task) cache.delete(path);
      if (error instanceof Response) throw error;
      throw new Response(null, { status: 503 });
    }
  });
  if (cache.size >= 100) cache.clear();
  cache.set(path, { until: Date.now() + 45000, value: task });
  return task;
}
export async function catalog(
  en: boolean,
  path: string,
  params: URLSearchParams,
) {
  const local = demo ? manifest(en) : null;
  const [groups, home] = local
    ? ([{ items: local.categories }, null] as const)
    : await Promise.all([
        read("categories?size=100", page(category)),
        !path && !params.toString() ? search(0, "", 32) : null,
      ]);
  const categories = groups.items;
  const [kind, key] = path.split("/");
  const selected =
    kind === "categories" && key ? Number(key) : Number(params.get("category"));
  if (!Number.isSafeInteger(selected) || selected < 0)
    throw new Response(null, { status: 400 });
  const current =
    categories.find((c) => c.id === selected) ??
    (selected > 0 && !local
      ? await read("categories/" + selected, category)
      : null);
  if (selected && !current) throw new Response(null, { status: 404 });
  const term = params.get("term")?.trim() || "";
  const sort = params.get("sort") || "id";
  const offset = Number(params.get("page") || 0);
  const available = params.get("available") === "true";
  if (
    !["id", "price", "price-desc", "name"].includes(sort) ||
    !Number.isInteger(offset) ||
    offset < 0 ||
    offset > 10000 ||
    term.length > 100
  )
    throw new Response(null, { status: 400 });
  async function search(
    group: number,
    query = "",
    size = 8,
    index = 0,
    order = "id",
    stock = false,
  ) {
    const args = new URLSearchParams({
      size: String(size),
      page: String(index),
      sort: order,
    });
    if (group) args.set("category", String(group));
    if (query) args.set("term", query);
    if (stock) args.set("available", "true");
    if (!local) return read("product/search?" + args, page(product));
    const rows = local.products.filter(
      (p) =>
        (!group || p.category.id === group) &&
        (!stock || p.isAvailable) &&
        [p.name, p.description].some((value) =>
          value.toLowerCase().includes(query.toLowerCase()),
        ),
    );
    rows.sort((a, b) =>
      order === "name"
        ? a.name.localeCompare(b.name)
        : order === "price"
          ? a.price - b.price
          : order === "price-desc"
            ? b.price - a.price
            : a.id - b.id,
    );
    return {
      items: rows.slice(index * size, index * size + size),
      totalPages: Math.ceil(rows.length / size),
    };
  }
  let detail: Product | null = null;
  if (kind === "product") {
    detail = local
      ? (local.products.find((p) => p.slug === key || String(p.id) === key) ??
        null)
      : await read(
          "product/" +
            (/^\d+$/.test(key) ? key : "slug/" + encodeURIComponent(key)),
          product,
        );
    if (!detail) throw new Response(null, { status: 404 });
  }
  async function loadListing() {
    if (!local && !term && !available && sort === "id") {
      const paging = "size=8&page=" + offset;
      if (kind === "categories" && key)
        return (
          await read(
            "categories/" + selected + "/products?" + paging,
            z.object({ products: page(product) }),
          )
        ).products;
      if (path === "products" && !selected)
        return read("product?" + paging, page(product));
    }
    return detail
      ? await search(detail.category.id, "", 5)
      : await search(selected, term, path ? 8 : 32, offset, sort, available);
  }
  const listing = home ?? (await loadListing());
  if (offset > 0 && offset >= listing.totalPages)
    throw new Response(null, { status: 404 });
  return {
    categories,
    current,
    detail,
    ...listing,
    term,
    sort,
    offset,
    available,
  };
}
