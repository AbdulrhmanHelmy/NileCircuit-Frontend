import { pages } from "../content";
import { demo, read, page, category, product } from "../catalog/source.server";

async function sitePages(
  params: Record<string, string | undefined>,
  origin: string,
) {
  const base = ["", "products", "categories", ...Object.keys(pages)];
  if (demo) return [];
  const kind = params.kind;
  const position = Number(params.page || 0);
  if (
    !Number.isInteger(position) ||
    position < 0 ||
    position > 10000 ||
    (kind && !["base", "products", "categories"].includes(kind)) ||
    (kind === "base" && position !== 0)
  )
    throw new Response(null, { status: 404 });
  if (kind === "base") return base;
  const query = "?size=100&page=" + position;
  try {
    const [items, groups] = await Promise.all([
      kind !== "categories"
        ? read("product" + query, page(product))
        : undefined,
      kind !== "products"
        ? read("categories" + query, page(category))
        : undefined,
    ]);
    if (
      !kind &&
      items &&
      groups &&
      (items.totalPages > 1 || groups.totalPages > 1)
    ) {
      const maps = ["sitemaps/base/0"];
      for (const [key, count] of [
        ["categories", groups.totalPages],
        ["products", items.totalPages],
      ] as const) {
        for (let i = 0; i < Math.min(count, 10001); i++)
          maps.push("sitemaps/" + key + "/" + i);
      }
      return new Response(
        '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
          maps
            .map(
              (path) =>
                "<sitemap><loc>" + origin + "/" + path + "</loc></sitemap>",
            )
            .join("") +
          "</sitemapindex>",
        {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public,max-age=60",
          },
        },
      );
    }
    const routes = kind ? [] : base;
    for (const group of groups?.items || [])
      routes.push("categories/" + group.id);
    for (const item of items?.items || [])
      routes.push("product/" + (item.slug || item.id));
    if (!routes.length) throw new Response(null, { status: 404 });
    return routes;
  } catch (error) {
    if (error instanceof Response && error.status === 404) throw error;
    throw new Response(null, { status: 503 });
  }
}
export async function loader({
  request,
  params = {},
}: {
  request: Request;
  params?: Record<string, string | undefined>;
}) {
  const origin = new URL(process.env.SITE_ORIGIN || request.url).origin;
  const paths = await sitePages(params, origin);
  if (paths instanceof Response) return paths;
  const entries = demo
    ? ""
    : ["ar", "en"]
        .flatMap((locale) =>
          paths.map(
            (path) =>
              "<url><loc>" +
              origin +
              "/" +
              locale +
              (path ? "/" + path : "") +
              "</loc></url>",
          ),
        )
        .join("");
  return new Response(
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      entries +
      "</urlset>",
    { headers: { "Content-Type": "application/xml" } },
  );
}
