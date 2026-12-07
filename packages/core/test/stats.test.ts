import { describe, expect, it } from "vitest";
import { availableYears, computeStats, filterByYear, personaForHour } from "../src/stats.ts";
import type { Order } from "../src/types.ts";

let seq = 0;
function order(p: Partial<Omit<Order, "vendor">> & { at: string; vendor?: string }): Order {
  const { at, vendor = "Shop A", ...rest } = p;
  return {
    code: `o${++seq}`,
    orderedAt: at,
    total: 1000,
    subtotal: 1000,
    deliveryFee: 0,
    priorityFee: 0,
    serviceFee: 0,
    containerFee: 0,
    riderTip: 0,
    savings: 0,
    expedition: "delivery",
    canceled: false,
    vendor: { code: vendor.toLowerCase(), name: vendor },
    items: [],
    ...rest,
  };
}

describe("years", () => {
  const orders = [
    order({ at: "2024-05-01 12:00:00" }),
    order({ at: "2026-01-01 12:00:00" }),
    order({ at: "2025-03-01 12:00:00" }),
    order({ at: "2026-02-01 12:00:00" }),
    order({ at: "2023-02-01 12:00:00", canceled: true }),
  ];

  it("lists distinct non-cancelled years descending", () => {
    expect(availableYears(orders)).toEqual([2026, 2025, 2024]);
  });

  it("filters by year and excludes cancelled", () => {
    expect(filterByYear(orders, 2026)).toHaveLength(2);
    expect(filterByYear(orders, "all")).toHaveLength(4);
    expect(filterByYear(orders, 2023)).toHaveLength(0);
  });
});

describe("computeStats", () => {
  it("computes totals, average and first/latest/biggest", () => {
    const s = computeStats([
      order({ at: "2026-03-01 12:00:00", total: 1000 }),
      order({ at: "2026-01-01 12:00:00", total: 2001, code: "first" }),
      order({ at: "2026-06-01 12:00:00", total: 5000, code: "latest" }),
      order({ at: "2026-07-01 12:00:00", total: 99999, canceled: true }),
    ]);
    expect(s.orderCount).toBe(3);
    expect(s.totalSpent).toBe(8001);
    expect(s.averageOrder).toBe(2667);
    expect(s.firstOrder?.code).toBe("first");
    expect(s.latestOrder?.code).toBe("latest");
    expect(s.biggestOrder?.code).toBe("latest");
  });

  it("respects the year argument", () => {
    const s = computeStats(
      [order({ at: "2025-03-01 12:00:00" }), order({ at: "2026-03-01 12:00:00" })],
      2025,
    );
    expect(s.orderCount).toBe(1);
  });

  it("ranks restaurants by count, then spend, top 5 only", () => {
    const orders = [
      ...["A", "A", "A"].map((v) => order({ at: "2026-01-01 12:00:00", vendor: v, total: 100 })),
      ...["B", "B"].map((v) => order({ at: "2026-01-01 12:00:00", vendor: v, total: 100 })),
      ...["C", "C"].map((v) => order({ at: "2026-01-01 12:00:00", vendor: v, total: 500 })),
      ...["D", "E", "F"].map((v) => order({ at: "2026-01-01 12:00:00", vendor: v })),
    ];
    const s = computeStats(orders);
    expect(s.topRestaurants.map((r) => [r.name, r.rank])).toEqual([
      ["A", 1], ["C", 2], ["B", 3], ["D", 4], ["E", 5],
    ]);
    expect(s.topRestaurants[1]).toMatchObject({ orders: 2, spent: 1000 });
    expect(s.restaurantCount).toBe(6);
  });

  it("merges dishes case/whitespace-insensitively, keeping first-seen name", () => {
    const s = computeStats([
      order({ at: "2026-01-01 12:00:00", vendor: "X", items: [{ name: "Milk  Tea", quantity: 1, totalPrice: 100 }] }),
      order({ at: "2026-01-02 12:00:00", vendor: "Y", items: [{ name: "milk tea ", quantity: 3, totalPrice: 300 }] }),
      order({ at: "2026-01-03 12:00:00", vendor: "X", items: [{ name: "Noodles", quantity: 2, totalPrice: 900 }] }),
    ]);
    expect(s.topDishes[0]).toEqual({ name: "Milk  Tea", quantity: 4, spent: 400, restaurant: "Y", rank: 1 });
    expect(s.topDishes[1]?.name).toBe("Noodles");
    expect(s.dishCount).toBe(2);
  });

  it("finds peak hour, weekday, busiest month and persona from wall clock", () => {
    const s = computeStats([
      // 2026-12-06 is a Sunday
      order({ at: "2026-12-06 23:10:00" }),
      order({ at: "2026-12-06 02:00:00" }),
      order({ at: "2026-12-07 23:59:59" }),
      order({ at: "2026-03-04 12:00:00" }),
    ]);
    expect(s.peakHour).toBe(23);
    expect(s.peakWeekday).toBe(0);
    expect(s.busiestMonth).toBe(11);
    expect(s.persona).toBe("night");
    expect(s.hours[2]).toBe(1);
  });

  it("buckets personas per spec, with night wrapping midnight", () => {
    expect([5, 10, 11, 14, 15, 17, 18, 21, 22, 0, 4].map(personaForHour)).toEqual([
      "breakfast", "breakfast", "lunch", "lunch", "afternoon", "afternoon",
      "dinner", "dinner", "night", "night", "night",
    ]);
  });

  it("sums fees and savings", () => {
    const s = computeStats([
      order({ at: "2026-01-01 12:00:00", deliveryFee: 500, serviceFee: 95.24, riderTip: 200, savings: 3300, priorityFee: 500 }),
      order({ at: "2026-01-02 12:00:00", deliveryFee: 1000, serviceFee: 100, containerFee: 300 }),
    ]);
    expect(s.fees).toEqual({ delivery: 1500, priority: 500, service: 195, container: 300, tips: 200, savings: 3300 });
  });

  it("returns zeros and nulls for empty input", () => {
    const s = computeStats([]);
    expect(s).toMatchObject({
      orderCount: 0, totalSpent: 0, averageOrder: 0,
      firstOrder: null, latestOrder: null, biggestOrder: null,
      topRestaurants: [], topDishes: [],
      peakHour: null, peakWeekday: null, busiestMonth: null, persona: null,
    });
  });

  it("does not mutate the input order", () => {
    const input = [order({ at: "2026-02-01 12:00:00" }), order({ at: "2026-01-01 12:00:00" })];
    const codes = input.map((o) => o.code);
    computeStats(input);
    expect(input.map((o) => o.code)).toEqual(codes);
  });
});
