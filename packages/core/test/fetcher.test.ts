import { describe, expect, it, vi } from "vitest";
import { FetchError, fetchAllOrders, type PageResult } from "../src/fetcher.ts";

const rawOrder = (i: number) => ({
  order_code: `c${i}`,
  ordered_at: { date: "2026-01-01 12:00:00" },
  total_value: 1000,
});

/** Fake API that serves `total` orders, `limit` at a time. */
function fakeApi(total: number, opts: { reportedTotal?: number; clampOffset?: boolean } = {}) {
  const all = Array.from({ length: total }, (_, i) => rawOrder(i));
  return vi.fn(async (offset: number, limit: number): Promise<PageResult> => {
    const start = opts.clampOffset ? Math.min(offset, Math.max(0, total - limit)) : offset;
    return { items: all.slice(start, start + limit), totalCount: opts.reportedTotal ?? total };
  });
}

const noSleep = async () => {};

describe("fetchAllOrders", () => {
  it("pages through all orders", async () => {
    const fetchPage = fakeApi(45);
    const orders = await fetchAllOrders({ fetchPage, sleep: noSleep });
    expect(orders).toHaveLength(45);
    expect(fetchPage.mock.calls.map((c) => c[0])).toEqual([0, 20, 40]);
  });

  it("stops at total_count even if the API keeps returning full pages", async () => {
    const all = Array.from({ length: 100 }, (_, i) => rawOrder(i));
    const fetchPage = vi.fn(async (offset: number, limit: number) => ({
      items: all.slice(offset, offset + limit),
      totalCount: 40,
    }));
    const orders = await fetchAllOrders({ fetchPage, sleep: noSleep });
    expect(orders).toHaveLength(40);
    expect(fetchPage).toHaveBeenCalledTimes(2);
  });

  it("stops on an empty page", async () => {
    const fetchPage = fakeApi(40, { reportedTotal: 999 });
    const orders = await fetchAllOrders({ fetchPage, sleep: noSleep });
    expect(orders).toHaveLength(40);
    expect(fetchPage).toHaveBeenCalledTimes(3);
  });

  it("stops on a short page", async () => {
    const fetchPage = fakeApi(25, { reportedTotal: 999 });
    await fetchAllOrders({ fetchPage, sleep: noSleep });
    expect(fetchPage).toHaveBeenCalledTimes(2);
  });

  it("stops when a page has no new orders (offset clamping) and never duplicates", async () => {
    const fetchPage = fakeApi(30, { reportedTotal: 999, clampOffset: true });
    const orders = await fetchAllOrders({ fetchPage, sleep: noSleep, limit: 15 });
    expect(new Set(orders.map((o) => o.code)).size).toBe(orders.length);
    expect(orders).toHaveLength(30);
    expect(fetchPage).toHaveBeenCalledTimes(3);
  });

  it("caps the number of pages", async () => {
    let n = 0;
    const fetchPage = vi.fn(async (_o: number, limit: number) => ({
      items: Array.from({ length: limit }, () => rawOrder(n++)),
      totalCount: 1e9,
    }));
    await fetchAllOrders({ fetchPage, sleep: noSleep, maxPages: 7 });
    expect(fetchPage).toHaveBeenCalledTimes(7);
  });

  it("defaults to a 200 page cap", async () => {
    let n = 0;
    const fetchPage = vi.fn(async (_o: number, limit: number) => ({
      items: Array.from({ length: limit }, () => rawOrder(n++)),
      totalCount: 1e9,
    }));
    await fetchAllOrders({ fetchPage, sleep: noSleep });
    expect(fetchPage).toHaveBeenCalledTimes(200);
  });

  it("retries rate limits and server errors with backoff, then succeeds", async () => {
    const api = fakeApi(10);
    let failures = 0;
    const fetchPage = vi.fn(async (o: number, l: number) => {
      if (failures++ < 2) throw new FetchError(failures === 1 ? "RATE_LIMITED" : "SERVER", 429);
      return api(o, l);
    });
    const sleep = vi.fn(async (_ms: number) => {});
    const orders = await fetchAllOrders({ fetchPage, sleep, delayMs: () => 0 });
    expect(orders).toHaveLength(10);
    const backoffs = sleep.mock.calls.map((c) => c[0]).filter((ms) => ms > 0);
    expect(backoffs).toHaveLength(2);
    expect(backoffs[1]).toBeGreaterThan(backoffs[0]!);
  });

  it("gives up after max retries and attaches partial orders", async () => {
    const api = fakeApi(60);
    const fetchPage = vi.fn(async (o: number, l: number) => {
      if (o >= 20) throw new FetchError("RATE_LIMITED", 429);
      return api(o, l);
    });
    const err = await fetchAllOrders({ fetchPage, sleep: noSleep }).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(FetchError);
    expect((err as FetchError).kind).toBe("RATE_LIMITED");
    expect((err as FetchError).partial).toHaveLength(20);
    expect(fetchPage).toHaveBeenCalledTimes(1 + 4); // first page + initial try + 3 retries
  });

  it("throws AUTH_REQUIRED immediately without retrying", async () => {
    const fetchPage = vi.fn(async () => {
      throw new FetchError("AUTH_REQUIRED", 401);
    });
    await expect(fetchAllOrders({ fetchPage, sleep: noSleep })).rejects.toMatchObject({ kind: "AUTH_REQUIRED" });
    expect(fetchPage).toHaveBeenCalledTimes(1);
  });

  it("wraps unknown errors as NETWORK after retries", async () => {
    const fetchPage = vi.fn(async () => {
      throw new TypeError("Failed to fetch");
    });
    await expect(fetchAllOrders({ fetchPage, sleep: noSleep })).rejects.toMatchObject({ kind: "NETWORK", partial: [] });
    expect(fetchPage).toHaveBeenCalledTimes(4);
  });

  it("reports progress per page", async () => {
    const onProgress = vi.fn();
    await fetchAllOrders({ fetchPage: fakeApi(45), sleep: noSleep, onProgress });
    expect(onProgress.mock.calls.map((c) => c[0])).toEqual([
      { fetched: 20, total: 45, page: 1 },
      { fetched: 40, total: 45, page: 2 },
      { fetched: 45, total: 45, page: 3 },
    ]);
  });

  it("waits a jittered delay between pages but not before the first", async () => {
    const sleep = vi.fn(async (_ms: number) => {});
    await fetchAllOrders({ fetchPage: fakeApi(45), sleep, delayMs: () => 512 });
    expect(sleep.mock.calls.map((c) => c[0])).toEqual([512, 512]);
  });

  it("sanitizes orders as it goes", async () => {
    const fetchPage = async () => ({
      items: [rawOrder(1), { order_code: "", ordered_at: { date: "bad" } }, { ...rawOrder(2), delivery_address: { x: 1 } }],
      totalCount: 3,
    });
    const orders = await fetchAllOrders({ fetchPage, sleep: noSleep });
    expect(orders.map((o) => o.code)).toEqual(["c1", "c2"]);
    expect(JSON.stringify(orders)).not.toContain("address");
  });
});
