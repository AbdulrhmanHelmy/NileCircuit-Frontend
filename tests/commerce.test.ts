import { afterEach, expect, test, vi } from "vitest";
import { handle, authenticated, sameSite } from "../app/commerce/bridge.server";
import {
  clear,
  Failure,
  type Session,
  digest,
} from "../app/commerce/vault.server";
import { actions, accountPath, safePath } from "../app/commerce/contract";
import { problem, messages } from "../app/commerce/messages";
import { randomUUID } from "node:crypto";
function request(
  overrides: Record<string, string> = {},
  body: unknown = { op: "cart", input: {} },
) {
  return new Request("https://nc.example/customer", {
    method: "POST",
    headers: {
      origin: "https://nc.example",
      "sec-fetch-site": "same-origin",
      "content-type": "application/json",
      "x-nc-action": "1",
      ...overrides,
    },
    body: JSON.stringify(body),
  });
}
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});
test("only accept a configured exact origin, JSON and action header", () => {
  vi.stubEnv("SITE_ORIGIN", "https://nc.example");
  expect(sameSite(request())).toBe(true);
  for (const headers of [
    { origin: "null" },
    { origin: "https://nc.example.evil" },
    { "sec-fetch-site": "same-site" },
    { "x-nc-action": "" },
    { "content-type": "text/plain" },
  ] as Record<string, string>[])
    expect(sameSite(request(headers))).toBe(false);
});
test.each(["login", "register"])(
  "%s reaches Spring on local preview",
  async (op) => {
    vi.stubEnv("SITE_ORIGIN", "");
    vi.stubEnv("VERCEL", "");
    vi.stubEnv("NC_LAB", "0");
    const upstream = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 400 }));
    vi.stubGlobal("fetch", upstream);
    const origin = "http://localhost:3000";
    const payload = {
      op,
      input: {
        username: "Noor",
        email: "noor@example.invalid",
        password: randomUUID(),
      },
    };
    const local = () =>
      new Request(origin + "/customer", {
        method: "POST",
        headers: request({ origin }).headers,
        body: JSON.stringify(payload),
      });
    expect(sameSite(request())).toBe(false);
    expect((await handle(local())).status).toBe(400);
    expect(upstream).toHaveBeenCalledWith(
      expect.stringContaining("/v1/auth/" + op),
      expect.objectContaining({ method: "POST" }),
    );
    vi.stubEnv("SITE_ORIGIN", "https://nc.example");
    expect((await handle(local())).status).toBe(403);
    expect(upstream).toHaveBeenCalledTimes(1);
  },
);
test("all gateway failures are private and deny indexing", async () => {
  vi.stubEnv("SITE_ORIGIN", "https://nc.example");
  for (const [req, status] of [
    [request({ origin: "https://foreign.invalid" }), 403],
    [request(), 401],
    [request({}, { op: "__proto__", input: {} }), 400],
    [request({}, { op: "admin", input: {} }), 400],
    [request({}, { op: "remove", input: { productId: "../user" } }), 400],
    [request({ "content-length": "20000" }), 413],
  ] as const) {
    const result = await handle(req);
    expect(result.status).toBe(status);
    expect(result.headers.get("cache-control")).toContain("no-store");
    expect(result.headers.get("x-robots-tag")).toContain("noindex");
  }
});
test("closed customer operations strip unauthorized attributes", () => {
  expect(
    actions.rename.parse({ username: "Noor", role: "ADMIN", id: 92 }),
  ).toEqual({ username: "Noor" });
  expect(
    actions.checkout.safeParse({
      revision: randomUUID(),
      address: "A",
      phone1: "01000000000",
      total: 1,
      owner: 2,
    }).data,
  ).not.toHaveProperty("total");
  expect(
    actions.checkout.safeParse({ address: "Cairo", phone1: "01234567890" })
      .success,
  ).toBe(false);
  expect(actions.add.safeParse({ productId: -1, quantity: 1 }).success).toBe(
    false,
  );
  expect(actions.add.safeParse({ productId: 1, quantity: 2.4 }).success).toBe(
    false,
  );
});
test("challenge lengths and registration UTF-8 boundaries", () => {
  const registration = {
    email: "person@example.invalid",
    username: "Noor",
    password: "ك".repeat(36),
  };
  expect(actions.register.safeParse(registration).success).toBe(true);
  expect(
    actions.register.safeParse({ ...registration, password: "ك".repeat(37) })
      .success,
  ).toBe(false);
  expect(
    actions.register.safeParse({ ...registration, password: "a".repeat(11) })
      .success,
  ).toBe(false);
  expect(
    actions.register.safeParse({ ...registration, email: "invalid" }).success,
  ).toBe(false);
  expect(actions.verify.safeParse({ token: "a".repeat(42) }).success).toBe(
    false,
  );
  expect(actions.verify.safeParse({ token: "a".repeat(43) }).success).toBe(
    true,
  );
});
test("navigation accepts only local routes and rejects credential redirects", () => {
  for (const target of [
    "//foreign.invalid",
    "/en/../account",
    "/en/%2f%2fforeign.invalid",
    "https://foreign.invalid",
    "/ar/verify-email",
    "/ar/login",
    "/en/cart#test",
    "/ar/\\foreign",
    "/ar/cart?next=https://foreign.invalid",
  ])
    expect(safePath(target, "en")).toBe("/en/account");
  expect(safePath("/ar/product/pulse-h1-pro", "en")).toBe(
    "/ar/product/pulse-h1-pro",
  );
  expect(accountPath("account/orders/15")).toBe(true);
  expect(accountPath("account/orders/admin")).toBe(false);
});
test("secure host-only cookie tombstone and unique handles", () => {
  for (const token of [
    "Secure",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=0",
    "Path=/",
  ])
    expect(clear).toContain(token);
  expect(clear).not.toContain("Domain");
  expect(digest("a")).not.toEqual(digest("b"));
  expect(digest("a")).toHaveLength(64);
});
test("localized commerce copy and neutral errors", () => {
  for (const en of [true, false])
    for (const value of Object.values(messages(en)))
      expect(value?.trim()).toBeTruthy();
  expect(problem(429)).not.toBe(problem(403));
  expect(problem(401)).not.toBe(problem(503));
});
function example(): Session {
  return {
    credentials: {
      accessToken: randomUUID(),
      refreshToken: "t".repeat(43),
      expiresIn: 60,
      until: Date.now() - 1000,
    },
    revision: randomUUID(),
    lastOrder: null,
  };
}
test("rotate once before an expired group of reads and replace both credentials", async () => {
  const state = example();
  const previous = state.credentials;
  const replacement = {
    accessToken: randomUUID(),
    refreshToken: "r".repeat(43),
    expiresIn: 60,
  };
  const saved: boolean[] = [];
  const upstream = vi.fn(async (url: string, init: RequestInit) => {
    if (url.endsWith("/auth/refresh")) {
      expect(new Headers(init.headers).has("Authorization")).toBe(false);
      return Response.json({ data: replacement });
    }
    expect(
      new Headers(init.headers).get("Authorization") ===
        "Bearer " + replacement.accessToken,
    ).toBe(true);
    return Response.json({ data: { id: 55 } });
  });
  vi.stubGlobal("fetch", upstream);
  const answer = await authenticated(
    state,
    async () => {
      saved.push(!!state.credentials.refreshToken);
    },
    async () => {},
    async (api) => [await api("user"), await api("cart")],
  );
  expect(saved).toEqual([false, true]);
  expect(answer).toHaveLength(2);
  expect(state.credentials !== previous).toBe(true);
  expect(upstream).toHaveBeenCalledTimes(3);
});
test("ambiguous rotation invalidates the old family locally without retry", async () => {
  const state = example();
  const upstream = vi.fn(async () => {
    throw Error();
  });
  const erase = vi.fn(async () => {});
  vi.stubGlobal("fetch", upstream);
  await expect(
    authenticated(
      state,
      async () => {},
      erase,
      async (api) => api("user"),
    ),
  ).rejects.toMatchObject({ status: 401 });
  expect(erase).toHaveBeenCalledOnce();
  expect(upstream).toHaveBeenCalledOnce();
  expect(state.credentials.refreshToken).toBe("");
});
test.each([403, 404, 409, 429, 503])(
  "failed writes preserve status %i without retries or refresh",
  async (status) => {
    const state = example();
    state.credentials.until = Date.now() + 90000;
    const upstream = vi.fn(async () => new Response(null, { status }));
    vi.stubGlobal("fetch", upstream);
    await expect(
      authenticated(
        state,
        async () => {},
        async () => {},
        (api) => api("cart", "POST"),
      ),
    ).rejects.toBeInstanceOf(Failure);
    expect(upstream).toHaveBeenCalledTimes(1);
  },
);
test("401 received after refresh invalidates the session", async () => {
  const erase = vi.fn(async () => {});
  const state = example();
  vi.stubGlobal("fetch", async (path: string) =>
    path.endsWith("auth/refresh")
      ? Response.json({
          data: { ...state.credentials, refreshToken: "y".repeat(43) },
        })
      : new Response(null, { status: 401 }),
  );
  await expect(
    authenticated(
      state,
      async () => {},
      erase,
      (api) => api("user"),
    ),
  ).rejects.toMatchObject({ status: 401 });
  expect(erase).toHaveBeenCalledOnce();
});
