import { z } from "zod";
const base =
  import.meta.env.VITE_API_BASE_URL ||
  "https://springbootecommerceapi.rimbra.live/api";
const page = z.object({
  data: z.object({
    items: z.array(z.object({ id: z.number(), name: z.string() })),
  }),
});
export async function categories() {
  const response = await fetch(base + "/v1/categories", {
    credentials: "omit",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(String(response.status));
  return page.parse(await response.json()).data.items;
}
