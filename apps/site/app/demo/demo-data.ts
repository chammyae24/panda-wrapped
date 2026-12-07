import { computeStats, type Order } from "@fw/core";

// Made-up orders for the landing page demo. No real account, no real
// restaurant photos: the deck shows each restaurant's initials instead.
// Deterministic (seeded), so the server and the browser render the same deck.

const RESTAURANTS = [
  { name: "Shan Noodle House (Bahan)", dishes: ["Shan Noodles", "Tofu Nway", "Milk Tea"], weight: 14 },
  { name: "Golden Bowl Hotpot (Sanchaung)", dishes: ["Mala Hotpot", "Fried Rice", "Iced Lemon Tea"], weight: 9 },
  { name: "Rangoon Tea Corner", dishes: ["Milk Tea", "Paratha", "Tea Leaf Salad"], weight: 8 },
  { name: "Mohinga Street (Kamayut)", dishes: ["Mohinga", "Fritter Mix"], weight: 6 },
  { name: "Lucky Burger (Hledan)", dishes: ["Chicken Burger", "Fries"], weight: 4 },
  { name: "Mandalay Kitchen", dishes: ["Mandalay Mee Shay", "Nan Gyi Thoke"], weight: 3 },
] as const;

const PRICES: Record<string, number> = {
  "Shan Noodles": 4500, "Tofu Nway": 4000, "Milk Tea": 1800, "Mala Hotpot": 14500, "Fried Rice": 6500,
  "Iced Lemon Tea": 2500, Paratha: 1500, "Tea Leaf Salad": 3500, Mohinga: 3000, "Fritter Mix": 2000,
  "Chicken Burger": 7900, Fries: 3500, "Mandalay Mee Shay": 4800, "Nan Gyi Thoke": 4500,
};

// Hours weighted toward dinner, so the deck lands on "The Dinner Devotee".
const HOURS = [8, 12, 12, 13, 15, 18, 19, 19, 19, 20, 20, 21, 22, 23];

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

function buildOrders(): Order[] {
  const r = rng(2026);
  const pick = <T,>(xs: readonly T[]) => xs[Math.floor(r() * xs.length)]!;
  const pool = RESTAURANTS.flatMap((v) => Array<typeof v>(v.weight).fill(v));
  const orders: Order[] = [];
  for (let i = 0; i < 64; i++) {
    const v = pick(pool);
    const month = Math.min(11, Math.floor(r() * r() * 6 + r() * 9)); // busier late in the year
    const day = 1 + Math.floor(r() * 28);
    const hour = pick(HOURS);
    const items: { name: string; quantity: number }[] = [{ name: v.dishes[0], quantity: 1 + Math.floor(r() * 2) }];
    if (r() > 0.45) items.push({ name: pick(v.dishes.slice(1)), quantity: 1 });
    const lines = items.map((it) => ({ ...it, totalPrice: PRICES[it.name]! * it.quantity }));
    const subtotal = lines.reduce((s, l) => s + l.totalPrice, 0);
    const deliveryFee = pick([1500, 2000, 2500]);
    const serviceFee = 300;
    const riderTip = r() > 0.8 ? 1000 : 0;
    const savings = r() > 0.6 ? 1500 : 0;
    const pad = (n: number) => String(n).padStart(2, "0");
    orders.push({
      code: `demo-${i}`,
      orderedAt: `2026-${pad(month + 1)}-${pad(day)} ${pad(hour)}:${pad(Math.floor(r() * 60))}:00`,
      total: subtotal + deliveryFee + serviceFee + riderTip - savings,
      subtotal,
      deliveryFee,
      priorityFee: 0,
      serviceFee,
      containerFee: 0,
      riderTip,
      savings,
      expedition: "delivery",
      canceled: false,
      vendor: { code: v.name, name: v.name },
      items: lines,
    });
  }
  return orders;
}

export const DEMO_ORDERS = buildOrders();
export const DEMO_STATS = computeStats(DEMO_ORDERS, 2026);
