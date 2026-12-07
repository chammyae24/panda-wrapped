import type { Order, OrderItem } from "./types.ts";

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const obj = (v: unknown): Obj => (isObj(v) ? v : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const str = (v: unknown): string => (typeof v === "string" ? v.trim() : "");
const num = (v: unknown): number => {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  return Number.isFinite(n) ? n : 0;
};

const DATE_RE = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;
const DISCOUNT_KEYS = /discount|voucher/i;

function sumFees(fees: unknown[], match: (key: string) => boolean): number {
  let total = 0;
  for (const f of fees) {
    const o = obj(f);
    if (match(str(o.translation_key))) total += num(o.value);
  }
  return total;
}

/** Whitelist-only mapping from a raw order_history item. Returns null if unusable. */
export function sanitizeOrder(raw: unknown): Order | null {
  const r = obj(raw);
  const code = str(r.order_code);
  const orderedAt = str(obj(r.ordered_at).date);
  if (!code || !DATE_RE.test(orderedAt)) return null;

  const fees = arr(r.dynamic_fees);
  const vendor = obj(r.vendor);
  const flags = obj(r.status_flags);

  const feeDiscounts = -sumFees(fees, (k) => DISCOUNT_KEYS.test(k));
  const voucherValue = num(obj(r.voucher).value);
  const hasVoucherLine = fees.some((f) => /voucher/i.test(str(obj(f).translation_key)));
  const savings = Math.max(0, feeDiscounts + (hasVoucherLine ? 0 : voucherValue));

  const items: OrderItem[] = arr(r.order_products)
    .map((p) => {
      const o = obj(p);
      return { name: str(o.name), quantity: num(o.quantity) || 1, totalPrice: num(o.total_price) };
    })
    .filter((i) => i.name);

  const logo = str(vendor.logo);
  const image = str(vendor.hero_listing_image);
  const vertical = str(vendor.vertical);

  return {
    code,
    orderedAt,
    total: num(r.total_value),
    subtotal: num(r.subtotal),
    deliveryFee: num(r.delivery_fee) || sumFees(fees, (k) => k === "NEXTGEN_DELIVERY_FEE"),
    priorityFee: sumFees(fees, (k) => /PRIO_DELIVERY/i.test(k)),
    serviceFee: num(r.service_fee_total),
    containerFee: sumFees(fees, (k) => /CONTAINER/i.test(k)),
    riderTip: num(r.rider_tip),
    savings: Math.round(savings * 100) / 100,
    expedition: str(r.expedition_type) || "delivery",
    canceled: flags.is_canceled === true,
    vendor: {
      code: str(vendor.code),
      name: str(vendor.name) || "Unknown restaurant",
      ...(logo ? { logo } : {}),
      ...(image ? { image } : {}),
      ...(vertical ? { vertical } : {}),
    },
    items,
  };
}

/** Parse one order_history response body. */
export function sanitizePage(json: unknown): { orders: Order[]; rawCount: number; totalCount: number } {
  const data = obj(obj(json).data);
  const items = arr(data.items);
  const orders = items.map(sanitizeOrder).filter((o): o is Order => o !== null);
  return { orders, rawCount: items.length, totalCount: Math.trunc(num(data.total_count)) };
}
