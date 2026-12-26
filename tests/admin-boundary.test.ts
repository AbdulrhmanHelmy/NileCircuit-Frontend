import { expect, vi, test, afterEach } from "vitest";
const upstream = vi.hoisted(() => vi.fn());
vi.mock("../app/commerce/vault.server", async (original) => ({
  ...(await original<typeof import("../app/commerce/vault.server")>()),
  exclusive: (_req: Request, run: (s: object) => unknown) => run({}),
}));
vi.mock("../app/commerce/bridge.server", async (original) => ({
  ...(await original<typeof import("../app/commerce/bridge.server")>()),
  authenticated: (
    _state: unknown,
    _save: unknown,
    _remove: unknown,
    run: (api: typeof upstream) => unknown,
  ) => run(upstream),
}));
import { workspace } from "../app/admin/access.server";
const origin = "https://shop.example";
const person = { role: "ADMIN", verified: true, active: true };
const headers = { Origin: origin, "X-NC-Action": "1" };
const post = (op: string, input: unknown) => {
  const body = JSON.stringify({ op, input });
  return workspace(
    new Request(origin + "/admin-action", {
      method: "POST",
      headers: {
        ...headers,
        "Content-Type": "application/json",
        "Content-Length": String(body.length),
      },
      body,
    }),
    true,
  );
};
afterEach(() => {
  vi.unstubAllEnvs();
  upstream.mockReset();
});
test.each([
  { ...person, role: "CUSTOMER" },
  { ...person, role: "USER" },
  { ...person, active: false },
  { ...person, verified: false },
  { role: "ADMIN" },
])("inactive, unverified or non-admin identity cannot act", async (who) => {
  vi.stubEnv("SITE_ORIGIN", origin);
  upstream.mockResolvedValue(who);
  expect(
    (await workspace(new Request(origin + "/ar/admin/orders"))).status,
  ).toBe(403);
  expect((await post("deleteProduct", { id: 4 })).status).toBe(403);
  expect(upstream.mock.calls).toEqual([["user"], ["user"]]);
});
test("hosted money and unapproved image changes stop before submission", async () => {
  vi.stubEnv("SITE_ORIGIN", origin);
  vi.stubEnv("NC_LAB", "0");
  vi.stubEnv("NC_CLOUD_WRITES", "");
  upstream.mockResolvedValue(person);
  for (const [op, input] of [
    ["collect", { id: 4 }],
    ["returnOrder", { id: 4, cashRefundConfirmed: true }],
    ["removeImage", { id: 3, imageId: 8 }],
  ] as const)
    expect((await post(op, input)).status).toBe(403);
  expect(upstream.mock.calls).toEqual([["user"], ["user"], ["user"]]);
});
test("approved upload uses the fixed Spring multipart field and returns no remote data", async () => {
  vi.stubEnv("SITE_ORIGIN", origin);
  vi.stubEnv("NC_LAB", "0");
  vi.stubEnv("NC_CLOUD_WRITES", "approved");
  const form = new FormData();
  form.append("id", "33");
  form.append(
    "image",
    new File(["local mock"], "mock.jpeg", { type: "image/jpeg" }),
  );
  const req = new Request(origin + "/admin-action", {
    method: "POST",
    headers: {
      ...headers,
      "content-type": "multipart/form-data; boundary=lab",
      "content-length": "300",
    },
  });
  vi.spyOn(req, "formData").mockResolvedValue(form);

  upstream
    .mockResolvedValueOnce(person)
    .mockResolvedValueOnce({ url: "private mock" });
  const res = await workspace(req, true);
  expect(res.status).toBe(200);
  expect(upstream).toHaveBeenLastCalledWith(
    "product/admin/img/33",
    "POST",
    expect.any(FormData),
  );
  expect(await res.json()).toEqual({ ok: true });
});
test("customer page reduces response to authorized fields", async () => {
  upstream.mockResolvedValueOnce(person).mockResolvedValueOnce({
    items: [
      {
        id: 4,
        role: "USER",
        balance: 30,
        username: "Sample",
        active: true,
        verified: true,
        email: "sample@example.invalid",
        extra: "unrelated",
      },
    ],
  });
  const result = await workspace(new Request(origin + "/ar/admin/customers"));
  expect((await result.json()).list.items[0]).toEqual({
    id: 4,
    username: "Sample",
    email: "sample@example.invalid",
    verified: true,
    active: true,
  });
});
