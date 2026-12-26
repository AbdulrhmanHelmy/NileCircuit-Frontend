import { randomUUID } from "node:crypto";
import { z } from "zod";
import {
  actions,
  guest,
  type Op,
  type Cart,
  type Order,
  type Profile,
  type Item,
  type Payment,
} from "./contract";
import {
  clear,
  Failure,
  establish,
  exclusive,
  tokens,
  digest,
  type Session,
} from "./vault.server";
import { demo, illustration } from "../catalog/source.server";
const production = "https://springbootecommerceapi.rimbra.live/api";
function target() {
  const value = import.meta.env.VITE_API_BASE_URL || production;
  if (process.env.NC_LAB === "1" && value === production)
    throw new Failure(503);
  if (
    value !== production &&
    !/^http:\/\/127\.0\.0\.1:\d{2,5}\/api$/.test(value)
  )
    throw new Failure(503);
  return value;
}
export function lab() {
  return (
    import.meta.env.DEV &&
    process.env.NC_LAB === "1" &&
    target().startsWith("http://127.0.0.1:") &&
    !process.env.VERCEL &&
    process.env.NODE_ENV !== "production"
  );
}
const endpoints = {
  login: "login",
  register: "register",
  verify: "verify",
  resend: "verification/resend",
  forgot: "password/forgot",
  reset: "password/reset",
};
const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  "CDN-Cache-Control": "no-store",
  "Vercel-CDN-Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "no-referrer",
  Vary: "Cookie, Origin",
  "X-Content-Type-Options": "nosniff",
};
export const privateHeaders = () => ({ ...headers });
type Api = <T>(
  path: string,
  method?: string,
  body?: unknown,
  key?: string,
) => Promise<T>;
async function call<T>(
  path: string,
  method = "GET",
  body?: unknown,
  access?: string,
  key?: string,
): Promise<T> {
  const response = await fetch(target() + "/v1/" + path, {
    method,
    redirect: "error",
    cache: "no-store",
    credentials: "omit",
    signal: AbortSignal.timeout(12000),
    headers: {
      Accept: "application/json",
      ...(body && !(body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : {}),
      ...(access ? { Authorization: "Bearer " + access } : {}),
      ...(key ? { "Idempotency-Key": key } : {}),
    },
    body:
      body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok)
    throw new Failure(
      response.status,
      response.headers.get("Retry-After") || undefined,
    );
  if (response.status === 204) return null as T;
  const result = await response.json();
  if (!Object.hasOwn(result, "data")) throw new Failure(502);
  return result.data;
}
export async function authenticated<T>(
  session: Session,
  save: () => Promise<void>,
  invalidate: () => Promise<void>,
  run: (api: Api) => Promise<T>,
) {
  async function rotate() {
    const token = session.credentials.refreshToken;
    session.credentials.refreshToken = "";
    await save();
    try {
      session.credentials = tokens(
        await call("auth/refresh", "POST", { token }),
      );
      await save();
    } catch (error) {
      await invalidate();
      throw new Failure(error instanceof Failure ? error.status : 401);
    }
  }
  if (!session.credentials.refreshToken) throw new Failure(401);
  let rotated = false;
  if (session.credentials.until < Date.now() + 10000) {
    await rotate();
    rotated = true;
  }
  const api: Api = async (path, method, body, key) => {
    try {
      return await call(
        path,
        method,
        body,
        session.credentials.accessToken,
        key,
      );
    } catch (error) {
      if (!(error instanceof Failure) || error.status !== 401 || rotated)
        throw error;
      rotated = true;
      await rotate();
      return call(path, method, body, session.credentials.accessToken, key);
    }
  };
  try {
    return await run(api);
  } catch (error) {
    if (error instanceof Failure && error.status === 401) await invalidate();
    throw error;
  }
}
const quantityOps = {
  add: "cart",
  remove: "cart/remove",
  update: "cart/update",
  like: "favourite/add",
  unlike: "favourite/remove",
};
type Parsed = { [K in Op]: z.output<(typeof actions)[K]> };
type Action = { [K in Op]: { op: K; input: Parsed[K] } }[Op];

function cartDigest(cart: Cart) {
  const values = cart.cartItemList
    .map(({ product, quantity, lineTotal }) => [
      product.id,
      quantity,
      product.price,
      product.currency,
      product.isAvailable,
      lineTotal,
    ])
    .sort((a, b) => Number(a[0]) - Number(b[0]));
  return digest(JSON.stringify([values, Object.entries(cart.totals).sort()]));
}
async function dispatch(
  action: Action,
  api: Api,
  state: Session,
  save: () => Promise<void>,
) {
  const { op, input } = action;
  switch (op) {
    case "preview":
    case "summary": {
      const user = await api<Profile & { role: string }>("user");
      const cart = await api<Cart>("cart");
      const snapshot = cartDigest(cart);
      if (!state.pending && snapshot !== state.cartDigest) {
        state.cartDigest = snapshot;
        state.revision = randomUUID();
        await save();
      }
      const { products } = await api<{ products: Item[] }>("favourite");
      const unread = await api<number>("notifications/unread-count");
      if (lab()) {
        for (const p of [
          ...products,
          ...cart.cartItemList.map((line) => line.product),
        ])
          if (!p.images.length) p.images = illustration(p.id, p.sku);
      }
      return {
        administrator: user.role === "ADMIN" && user.verified && user.active,
        user,
        cart,
        products,
        unread,
        revision: state.revision,
        lab: lab(),
        lastOrder: state.lastOrder,
      };
    }
    case "profile":
      return api("user");
    case "rename":
      return api("user", "PUT", input);
    case "addresses":
      return api("user/addresses");
    case "saveAddress": {
      const { id, ...body } = input;
      return api(
        "user/addresses" + (id ? "/" + id : ""),
        id ? "PUT" : "POST",
        body,
      );
    }
    case "deleteAddress":
      return api("user/addresses/" + input.id, "DELETE");
    case "cart":
      return api("cart");
    case "wishlist":
      return api("favourite");
    case "like":
    case "unlike":
    case "add":
    case "update":
    case "remove":
    case "clear": {
      if (state.pending && op !== "like" && op !== "unlike")
        throw new Failure(409);
      const path =
        op === "clear"
          ? "cart/clear"
          : quantityOps[op] +
            "?" +
            new URLSearchParams(
              Object.entries(input).map(([k, v]) => [k, String(v)]),
            );
      const data = await api(path, "POST");
      if (op !== "like" && op !== "unlike") {
        state.revision = randomUUID();
        await save();
      }
      return data;
    }
    case "notifications":
    case "orders":
      return api(op + "?page=" + input.page + "&size=10");
    case "mark":
      return api("notifications/" + input.id + "/read", "PUT");
    case "order":
      return api("orders/" + input.id);
    case "cancel":
      return api("orders/" + input.id + "/cancel", "PUT");
    case "payment":
      return api("payment/" + input.id);
    case "cod":
    case "selectTest":
    case "confirmTest": {
      if (!lab()) throw new Failure(403);
      const path = {
        cod: "cod",
        selectTest: "test",
        confirmTest: "test/confirm",
      }[op];
      const order = await api<Order>("orders/" + input.id);
      if (order.orderStatus !== "NEW") throw new Failure(409);
      if (op === "confirmTest") {
        const bill = await api<Payment>("payment/" + input.id);
        if (bill.method !== "TEST" || bill.status !== "PENDING")
          throw new Failure(409);
      }
      await api("payment/" + path + "?orderId=" + input.id, "POST");
      return api<Payment>("payment/" + input.id);
    }
    case "quote": {
      const cart = await api<Cart>("cart");
      const totals = Object.values(cart.totals);
      if (totals.length !== 1) throw new Failure(409);
      return api(
        "coupon/validate?" +
          new URLSearchParams({
            code: input.code,
            subtotal: String(totals[0]),
          }),
      );
    }
    case "checkout": {
      if (!lab()) throw new Failure(403);
      const { revision, ...body } = input;
      const fingerprint = digest(JSON.stringify(body));
      if (
        revision !== state.revision ||
        (state.pending && state.pending.fingerprint !== fingerprint)
      )
        throw new Failure(409);
      if (!state.pending) {
        const current = await api<Cart>("cart");
        if (
          !current.cartItemList.length ||
          Object.keys(current.totals).length !== 1 ||
          current.cartItemList.some(
            (line) =>
              !line.product.isAvailable || line.product.stock < line.quantity,
          ) ||
          cartDigest(current) !== state.cartDigest
        )
          throw new Failure(409);
        state.pending = { fingerprint, key: randomUUID() };
        await save();
      }
      let order: Order;
      try {
        order = await api<Order>(
          "orders/checkout",
          "POST",
          body,
          state.pending.key,
        );
      } catch (error) {
        if (
          error instanceof Failure &&
          [400, 403, 404, 409, 422, 429].includes(error.status)
        ) {
          state.pending = undefined;
          await save();
        }
        throw error;
      }
      if (!order?.id) throw new Failure(503);
      state.lastOrder = order.id;
      state.pending = undefined;
      state.revision = randomUUID();
      await save();
      return api<Order>("orders/" + order.id);
    }
    case "logout":
      await api("auth/logout", "POST");
      return null;
    default:
      throw new Failure(400);
  }
}
export function sameSite(req: Request, mime = "application/json") {
  const url = new URL(req.url);
  const trusted =
    process.env.SITE_ORIGIN ||
    (!process.env.VERCEL &&
    ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
      ? url.origin
      : "");
  return (
    !!trusted &&
    url.origin === new URL(trusted).origin &&
    req.headers.get("origin") === url.origin &&
    req.headers.get("x-nc-action") === "1" &&
    req.headers.get("content-type")?.split(";")[0] === mime &&
    (!req.headers.has("sec-fetch-site") ||
      req.headers.get("sec-fetch-site") === "same-origin")
  );
}
async function replacePrevious(req: Request) {
  if (!req.headers.has("cookie")) return;
  try {
    await exclusive(req, async (state, save, invalidate) => {
      try {
        await authenticated(state, save, invalidate, (api) =>
          api("auth/logout", "POST"),
        );
      } finally {
        await invalidate();
      }
    });
  } catch (error) {
    if (!(error instanceof Failure && error.status === 401)) throw error;
  }
}
export async function handle(req: Request) {
  const headers = new Headers(privateHeaders());
  let rejectCookie = false;
  try {
    if (req.method !== "POST" || !sameSite(req)) throw new Failure(403);
    if (demo) throw new Failure(503);
    if (Number(req.headers.get("content-length")) > 8192)
      throw new Failure(413);
    const raw = await req.text();
    if (new TextEncoder().encode(raw).length > 8192) throw new Failure(413);
    const payload = z
      .object({ op: z.string(), input: z.record(z.string(), z.unknown()) })
      .parse(JSON.parse(raw));
    if (!Object.hasOwn(actions, payload.op)) throw new Failure(400);
    const op = payload.op as Op;
    const input = actions[op].parse(payload.input);
    if (op === "preview" && lab() && req.headers.get("x-nc-lab") === "isolated")
      return Response.json({ lab: true }, { headers });
    if (
      op === "preview" &&
      !req.headers.get("cookie")?.includes(clear.split("=")[0] + "=")
    )
      return Response.json(null, { headers });
    if (guest.includes(op)) {
      const path = endpoints[op as keyof typeof endpoints];
      const result = await call("auth/" + path, "POST", input);
      if (op === "login") {
        await replacePrevious(req);
        headers.set("Set-Cookie", await establish(result));
      }
      return Response.json({ ok: true }, { headers });
    }
    rejectCookie = true;
    if (op === "logout") headers.set("Set-Cookie", clear);
    const result = await exclusive(req, async (state, save, remove) => {
      try {
        return await authenticated(state, save, remove, (api) =>
          dispatch({ op, input } as Action, api, state, save),
        );
      } finally {
        if (op === "logout") await remove();
      }
    });
    return Response.json(result, { headers });
  } catch (error) {
    const status =
      error instanceof Failure
        ? error.status
        : error instanceof z.ZodError || error instanceof SyntaxError
          ? 400
          : 503;
    if (status === 401 && rejectCookie && req.headers.has("cookie"))
      headers.set("Set-Cookie", clear);
    if (error instanceof Failure && error.retry)
      headers.set("Retry-After", error.retry);
    return Response.json({ status }, { status, headers });
  }
}
