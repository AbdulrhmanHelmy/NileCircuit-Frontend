import { createReadStream } from "node:fs";
import { reactRouter } from "@react-router/dev/vite";
import tailwind from "@tailwindcss/vite";
import { defineConfig } from "vite";
export default defineConfig({
  cacheDir:
    process.env.NC_DEMO === "1"
      ? "node_modules/.vite-demo"
      : process.env.NC_LAB === "1"
        ? "node_modules/.vite-lab"
        : "node_modules/.vite",
  resolve: { dedupe: ["react", "react-dom", "react-router"] },
  ssr: { external: ["mysql2", "mysql2/promise"] },
  optimizeDeps: {
    exclude: ["mysql2", "mysql2/promise"],
    include: [
      "react",
      "react-dom",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      "react-dom/client",
      "react-router",
      "react-router/dom",
      "@tanstack/react-query",
      "lucide-react",
      "zustand",
      "zod",
    ],
  },
  plugins: [
    {
      name: "local-demo",
      apply: "serve",
      configureServer(server) {
        if (
          process.env.NC_DEMO === "1" ||
          (process.env.NC_LAB === "1" &&
            process.env.VITE_API_BASE_URL?.startsWith("http://127.0.0.1:") &&
            process.env.NODE_ENV !== "production" &&
            !process.env.VERCEL)
        )
          server.middlewares.use("/demo", (req, res, next) => {
            if (!/^\/\d+-(main|detail)\.webp$/.test(req.url || ""))
              return next();
            res.setHeader("Content-Type", "image/webp");
            createReadStream("fixtures/photos" + req.url)
              .on("error", () => res.end())
              .pipe(res);
          });
      },
    },
    tailwind(),
    reactRouter(),
  ],
});
