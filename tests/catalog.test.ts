import { test, expect, vi, afterEach } from "vitest";
import { catalog, demo } from "../app/catalog/source.server";
import { manifest } from "../app/catalog/demo.server";
afterEach(() => vi.unstubAllGlobals());
test("stable unique records and localized fixture parity", () => {
  const { products, categories } = manifest(true);
  expect(categories).toHaveLength(8);
  expect(new Set(products.map((p) => p.slug)).size).toBe(32);
  expect(products.flatMap((p) => p.images)).toHaveLength(64);
  expect(manifest(false).products.map((p) => p.id)).toEqual(
    products.map((p) => p.id),
  );
});
test("failure cannot become demo data", async () => {
  expect(demo).toBe(false);
  vi.stubGlobal("fetch", async () => {
    throw Error();
  });
  await expect(
    catalog(true, "products", new URLSearchParams()),
  ).rejects.toMatchObject({ status: 503 });
});
test("empty production page and deduplicated concurrent reads", async () => {
  const fetcher = vi.fn(async () =>
    Response.json({ data: { items: [], totalPages: 0 } }),
  );
  vi.stubGlobal("fetch", fetcher);
  const [result] = await Promise.all(
    [1, 2].map(() => catalog(false, "products", new URLSearchParams())),
  );
  expect(result.items).toEqual([]);
  expect(fetcher).toHaveBeenCalledTimes(2);
});
test("invalid sort rejected", async () => {
  vi.stubGlobal("fetch", async () =>
    Response.json({ data: { items: [], totalPages: 0 } }),
  );
  await expect(
    catalog(true, "products", new URLSearchParams("sort=rating")),
  ).rejects.toMatchObject({ status: 400 });
});

test("API slug lookup preserves missing status", async () => {
  vi.stubGlobal("fetch", async () => new Response(null, { status: 404 }));
  await expect(
    catalog(true, "product/nonexistent", new URLSearchParams()),
  ).rejects.toMatchObject({ status: 404 });
});
test("retry one transient catalog gateway response and share the read", async () => {
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 504 }))
    .mockResolvedValueOnce(
      Response.json({ data: { items: [], totalPages: 0 } }),
    );
  vi.stubGlobal("fetch", fetcher);
  const { read, page, product } = await import("../app/catalog/source.server");
  await Promise.all([1, 2].map(() => read("product?size=7", page(product))));
  expect(fetcher).toHaveBeenCalledTimes(2);
});
