import { pages } from "../content";
import { demo, catalog } from "../catalog/source.server";
export async function loader({ request }: { request: Request }) {
  const origin = new URL(process.env.SITE_ORIGIN || request.url).origin;
  const paths = ["", "products", "categories", ...Object.keys(pages)];
  if (!demo) {
    try {
      const home = await catalog(true, "", new URLSearchParams());
      paths.push(
        ...home.categories.map((c) => "categories/" + c.id),
        ...home.items.map((p) => "product/" + (p.slug || p.id)),
      );
    } catch {
      throw new Response(null, { status: 503 });
    }
  }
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
