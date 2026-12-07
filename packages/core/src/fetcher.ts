import { sanitizeOrder } from "./sanitize.ts";
import type { Order } from "./types.ts";

export type PageResult = { items: unknown[]; totalCount: number };
export type FetchPage = (offset: number, limit: number) => Promise<PageResult>;
export type FetchErrorKind = "AUTH_REQUIRED" | "RATE_LIMITED" | "SERVER" | "NETWORK";
export type FetchProgress = { fetched: number; total: number; page: number };

export class FetchError extends Error {
  /** Orders fetched before the failure, so callers can still show something. */
  partial: Order[] = [];
  constructor(
    public kind: FetchErrorKind,
    public status?: number,
  ) {
    super(`order history fetch failed: ${kind}${status ? ` (${status})` : ""}`);
    this.name = "FetchError";
  }
}

export type FetchAllOptions = {
  fetchPage: FetchPage;
  limit?: number;
  /** Pause between pages. Default: 400–700 ms, jittered. */
  delayMs?: () => number;
  sleep?: (ms: number) => Promise<void>;
  maxPages?: number;
  maxRetries?: number;
  /** Base for exponential backoff on retryable errors. */
  backoffMs?: number;
  onProgress?: (p: FetchProgress) => void;
};

const defaultDelay = () => 400 + Math.floor(Math.random() * 300);
const defaultSleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const rawCode = (v: unknown): string => {
  const c = (v as { order_code?: unknown } | null)?.order_code;
  return typeof c === "string" ? c.trim() : "";
};

export async function fetchAllOrders(opts: FetchAllOptions): Promise<Order[]> {
  const {
    fetchPage,
    limit = 20,
    delayMs = defaultDelay,
    sleep = defaultSleep,
    maxPages = 200,
    maxRetries = 3,
    backoffMs = 1000,
    onProgress,
  } = opts;

  const seen = new Set<string>();
  const orders: Order[] = [];

  const fetchWithRetry = async (offset: number): Promise<PageResult> => {
    for (let attempt = 0; ; attempt++) {
      try {
        return await fetchPage(offset, limit);
      } catch (e) {
        const err = e instanceof FetchError ? e : new FetchError("NETWORK");
        if (err.kind === "AUTH_REQUIRED" || attempt >= maxRetries) {
          err.partial = orders;
          throw err;
        }
        await sleep(backoffMs * 2 ** attempt);
      }
    }
  };

  for (let page = 0; page < maxPages; page++) {
    if (page > 0) await sleep(delayMs());
    const { items, totalCount } = await fetchWithRetry(page * limit);

    let fresh = 0;
    for (const raw of items) {
      const code = rawCode(raw);
      if (!code || seen.has(code)) continue;
      seen.add(code);
      fresh++;
      const order = sanitizeOrder(raw);
      if (order) orders.push(order);
    }

    onProgress?.({ fetched: seen.size, total: Math.max(totalCount, seen.size), page: page + 1 });

    if (items.length === 0 || fresh === 0 || items.length < limit) break;
    if (totalCount > 0 && seen.size >= totalCount) break;
  }

  return orders;
}
