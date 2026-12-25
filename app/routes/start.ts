import { redirect } from "react-router";
export function loader({ request }: { request: Request }) {
  return redirect(
    request.headers.get("Cookie")?.split("; ").includes("locale=en")
      ? "/en"
      : "/ar",
    { headers: { "Cache-Control": "private,no-store", Vary: "Cookie" } },
  );
}
