import { createReadStream } from "node:fs";
import { reactRouter } from "@react-router/dev/vite";
import tailwind from "@tailwindcss/vite";
import { defineConfig } from "vite";
export default defineConfig({
  plugins: [
    {
      name: "local-demo",
      apply: "serve",
      configureServer(server) {
        if (process.env.NC_DEMO === "1")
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
