import { test, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Button } from "../app/components/Button";
import { price } from "../app/i18n";
import { categories } from "../app/api";
test("button defaults to non submitting", () => {
  render(<Button>Open</Button>);
  expect(screen.getByRole("button").getAttribute("type")).toBe("button");
});
test("Egyptian currency", () => expect(price(120, "en")).toContain("EGP"));
test("reject malformed category envelope", async () => {
  vi.stubGlobal("fetch", async () => Response.json({ data: [] }));
  await expect(categories()).rejects.toThrow();
  vi.unstubAllGlobals();
});
