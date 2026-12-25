import { handle, privateHeaders } from "../commerce/bridge.server";
export function loader() {
  return new Response(null, { status: 405, headers: privateHeaders() });
}
export function action({ request }: { request: Request }) {
  return handle(request);
}
