import { index, route } from "@react-router/dev/routes";
export default [
  index("routes/start.ts"),
  route("sitemap.xml", "routes/sitemap.ts"),
  route(":locale/*", "routes/browse.tsx"),
];
