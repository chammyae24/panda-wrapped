import type { Order } from "./types.ts";

export type YearFilter = number | "all";

export type Ranked<T> = T & { rank: number };

export type Stats = {
  orderCount: number;
  totalSpent: number;
  averageOrder: number;
  firstOrder: Order | null;
  latestOrder: Order | null;
  biggestOrder: Order | null;
  topRestaurants: Ranked<{ name: string; code: string; logo?: string; image?: string; orders: number; spent: number }>[];
  restaurantCount: number;
  topDishes: Ranked<{ name: string; quantity: number; spent: number; restaurant: string }>[];
  dishCount: number;
  hours: number[]; // 24 buckets
  weekdays: number[]; // 7 buckets, 0 = Sunday
  months: number[]; // 12 buckets
  peakHour: number | null;
  peakWeekday: number | null;
  busiestMonth: number | null; // 0-11
  persona: Persona | null;
  fees: { delivery: number; priority: number; service: number; container: number; tips: number; savings: number };
};

export type Persona = "breakfast" | "lunch" | "afternoon" | "dinner" | "night";

export const yearOf = (o: Order) => Number(o.orderedAt.slice(0, 4));
const parts = (o: Order) => {
  const [d, t] = o.orderedAt.split(" ") as [string, string];
  const [y, m, day] = d.split("-").map(Number) as [number, number, number];
  const hour = Number(t.slice(0, 2));
  return { y, m, day, hour, weekday: new Date(Date.UTC(y, m - 1, day)).getUTCDay() };
};

export function availableYears(orders: Order[]): number[] {
  return [...new Set(orders.filter((o) => !o.canceled).map(yearOf))].sort((a, b) => b - a);
}

export function filterByYear(orders: Order[], year: YearFilter): Order[] {
  return orders.filter((o) => !o.canceled && (year === "all" || yearOf(o) === year));
}

export function personaForHour(hour: number): Persona {
  if (hour >= 5 && hour <= 10) return "breakfast";
  if (hour >= 11 && hour <= 14) return "lunch";
  if (hour >= 15 && hour <= 17) return "afternoon";
  if (hour >= 18 && hour <= 21) return "dinner";
  return "night";
}

const argmax = (xs: number[]): number | null => {
  let best = -1;
  let idx: number | null = null;
  xs.forEach((v, i) => {
    if (v > best && v > 0) {
      best = v;
      idx = i;
    }
  });
  return idx;
};

const dishKey = (name: string) => name.normalize("NFC").replace(/\s+/g, " ").trim().toLowerCase();

export function computeStats(input: Order[], year: YearFilter = "all"): Stats {
  const orders = filterByYear(input, year).sort((a, b) => a.orderedAt.localeCompare(b.orderedAt));
  const totalSpent = orders.reduce((s, o) => s + o.total, 0);

  const restaurants = new Map<string, { name: string; code: string; logo?: string; image?: string; orders: number; spent: number; last: string }>();
  const dishes = new Map<string, { name: string; quantity: number; spent: number; byVendor: Map<string, number> }>();
  const hours = Array<number>(24).fill(0);
  const weekdays = Array<number>(7).fill(0);
  const months = Array<number>(12).fill(0);
  const personas: Record<Persona, number> = { breakfast: 0, lunch: 0, afternoon: 0, dinner: 0, night: 0 };
  const fees = { delivery: 0, priority: 0, service: 0, container: 0, tips: 0, savings: 0 };

  for (const o of orders) {
    const key = o.vendor.name;
    const r = restaurants.get(key) ?? { name: o.vendor.name, code: o.vendor.code, logo: o.vendor.logo, image: o.vendor.image, orders: 0, spent: 0, last: "" };
    r.orders += 1;
    r.spent += o.total;
    r.last = o.orderedAt;
    restaurants.set(key, r);

    for (const it of o.items) {
      const k = dishKey(it.name);
      const d = dishes.get(k) ?? { name: it.name, quantity: 0, spent: 0, byVendor: new Map<string, number>() };
      d.quantity += it.quantity;
      d.spent += it.totalPrice;
      d.byVendor.set(o.vendor.name, (d.byVendor.get(o.vendor.name) ?? 0) + it.quantity);
      dishes.set(k, d);
    }

    const p = parts(o);
    hours[p.hour]! += 1;
    weekdays[p.weekday]! += 1;
    months[p.m - 1]! += 1;
    personas[personaForHour(p.hour)] += 1;

    fees.delivery += o.deliveryFee;
    fees.priority += o.priorityFee;
    fees.service += o.serviceFee;
    fees.container += o.containerFee;
    fees.tips += o.riderTip;
    fees.savings += o.savings;
  }

  const topRestaurants = [...restaurants.values()]
    .sort((a, b) => b.orders - a.orders || b.spent - a.spent || b.last.localeCompare(a.last))
    .slice(0, 5)
    .map(({ last: _last, ...r }, i) => ({ ...r, rank: i + 1 }));

  const topDishes = [...dishes.values()]
    .sort((a, b) => b.quantity - a.quantity || b.spent - a.spent)
    .slice(0, 5)
    .map(({ byVendor, ...d }, i) => ({
      ...d,
      restaurant: [...byVendor.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "",
      rank: i + 1,
    }));

  const personaOrder: Persona[] = ["breakfast", "lunch", "afternoon", "dinner", "night"];
  const personaIdx = argmax(personaOrder.map((p) => personas[p]));

  return {
    orderCount: orders.length,
    totalSpent,
    averageOrder: orders.length ? Math.round(totalSpent / orders.length) : 0,
    firstOrder: orders[0] ?? null,
    latestOrder: orders.at(-1) ?? null,
    biggestOrder: orders.reduce<Order | null>((b, o) => (!b || o.total > b.total ? o : b), null),
    topRestaurants,
    restaurantCount: restaurants.size,
    topDishes,
    dishCount: dishes.size,
    hours,
    weekdays,
    months,
    peakHour: argmax(hours),
    peakWeekday: argmax(weekdays),
    busiestMonth: argmax(months),
    persona: personaIdx === null ? null : personaOrder[personaIdx]!,
    fees: Object.fromEntries(Object.entries(fees).map(([k, v]) => [k, Math.round(v)])) as Stats["fees"],
  };
}
