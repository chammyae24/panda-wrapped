import { describe, expect, it } from "vitest";
import { sanitizeOrder, sanitizePage } from "../src/sanitize.ts";
import sample from "./fixtures/sample-page.json" with { type: "json" };

const raw = (sample as { data: { items: Record<string, unknown>[] } }).data.items;

describe("sanitizeOrder", () => {
  it("maps a real order to the exact whitelist shape", () => {
    expect(sanitizeOrder(raw[0])).toEqual({
      code: "t1fr-2649-fw9g",
      orderedAt: "2026-12-06 15:38:24",
      total: 16950,
      subtotal: 16300,
      deliveryFee: 500,
      priorityFee: 0,
      serviceFee: 150,
      containerFee: 0,
      riderTip: 0,
      savings: 0,
      expedition: "delivery",
      canceled: false,
      vendor: {
        code: "t1fr",
        name: "KFC (Junction Square)",
        logo: "https://images.deliveryhero.io/image/fd-mm/mm-logos/cj7io-logo.jpg",
        image: "https://foodpanda.dhmedia.io/image/fd-mm/LH/t1fr-listing.jpg",
        vertical: "restaurants",
      },
      items: [
        { name: "Nestea Lemon", quantity: 1, totalPrice: 4600 },
        { name: "5pc XL Hot Wings", quantity: 1, totalPrice: 11700 },
      ],
    });
  });

  it("counts a voucher once and picks up the priority fee", () => {
    const o = sanitizeOrder(raw[1])!;
    expect(o.savings).toBe(3300);
    expect(o.priorityFee).toBe(500);
  });

  it("counts breakdown discounts as savings", () => {
    expect(sanitizeOrder(raw[2])!.savings).toBe(3650);
  });

  it("uses voucher.value when no voucher fee line exists", () => {
    const o = sanitizeOrder({ ...raw[0], voucher: { value: 1200 }, dynamic_fees: [] })!;
    expect(o.savings).toBe(1200);
  });

  it("never leaks address, coordinates, payment or rider data", () => {
    const json = JSON.stringify(sanitizePage(sample).orders);
    for (const bad of ["address", "latitude", "longitude", "payment", "Rider", "status_history", "FAKE", "+959", "16.0000"]) {
      expect(json).not.toContain(bad);
    }
  });

  it("drops orders without a code or a parseable date", () => {
    expect(sanitizeOrder({ ...raw[0], order_code: undefined })).toBeNull();
    expect(sanitizeOrder({ ...raw[0], order_code: "  " })).toBeNull();
    expect(sanitizeOrder({ ...raw[0], ordered_at: { date: "2026-12-06T15:38:24Z" } })).toBeNull();
    expect(sanitizeOrder({ ...raw[0], ordered_at: null })).toBeNull();
    expect(sanitizeOrder(null)).toBeNull();
    expect(sanitizeOrder("nope")).toBeNull();
  });

  it("defaults missing fields safely", () => {
    const o = sanitizeOrder({ order_code: "x", ordered_at: { date: "2025-01-02 03:04:05" } })!;
    expect(o).toMatchObject({
      total: 0, subtotal: 0, deliveryFee: 0, serviceFee: 0, riderTip: 0, savings: 0,
      expedition: "delivery", canceled: false, items: [],
      vendor: { code: "", name: "Unknown restaurant" },
    });
    expect(o.vendor).not.toHaveProperty("logo");
  });

  it("parses numeric strings, ignores junk numbers, drops nameless items", () => {
    const o = sanitizeOrder({
      order_code: "x",
      ordered_at: { date: "2025-01-02 03:04:05" },
      total_value: "1500",
      subtotal: "abc",
      order_products: [{ name: "Tea", quantity: "2", total_price: "800" }, { name: "", quantity: 1 }, null],
      status_flags: { is_canceled: true },
    })!;
    expect(o.total).toBe(1500);
    expect(o.subtotal).toBe(0);
    expect(o.canceled).toBe(true);
    expect(o.items).toEqual([{ name: "Tea", quantity: 2, totalPrice: 800 }]);
  });
});

describe("sanitizePage", () => {
  it("parses string total_count and all items", () => {
    const page = sanitizePage(sample);
    expect(page.totalCount).toBe(21);
    expect(page.rawCount).toBe(3);
    expect(page.orders.map((o) => o.code)).toEqual(["t1fr-2649-fw9g", "t1jv-2601-9aj4", "e53m-2640-n0fi"]);
  });

  it("handles missing data gracefully", () => {
    expect(sanitizePage({})).toEqual({ orders: [], rawCount: 0, totalCount: 0 });
    expect(sanitizePage(null)).toEqual({ orders: [], rawCount: 0, totalCount: 0 });
    expect(sanitizePage({ data: { items: "x" } }).orders).toEqual([]);
  });
});
