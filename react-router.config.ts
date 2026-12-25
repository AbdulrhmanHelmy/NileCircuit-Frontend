import { vercelPreset } from "@vercel/react-router/vite";
export default {
  ssr: true,
  prerender: ["/ar", "/en"],
  presets: [vercelPreset()],
};
