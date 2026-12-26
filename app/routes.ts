import { index, route } from "@react-router/dev/routes";
export default [
  route("customer", "routes/customer.ts"),
  route("admin-action", "routes/admin-action.ts"),
  route(":locale/admin/*", "routes/admin.tsx"),
  index("routes/start.ts"),
  route("sitemap.xml", "routes/sitemap.ts"),
  route("sitemaps/:kind/:page", "routes/sitemap.ts", { id: "sitemap-page" }),
  ...[
    "login",
    "register",
    "verify-email",
    "forgot-password",
    "reset-password",
    "account/*",
    "cart",
    "wishlist",
    "checkout/*",
  ].map((path, i) =>
    route(":locale/" + path, "routes/customer-page.tsx", {
      id: "customer" + i,
    }),
  ),
  route(":locale/*", "routes/browse.tsx"),
];
