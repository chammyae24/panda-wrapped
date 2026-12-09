import { motion } from "motion/react";
import { formatMMK, formatNumber, hourLabel, type Persona, type Stats, type YearFilter } from "@fw/core";
import type { ReactNode } from "react";
import { useCountUp } from "./useCountUp.ts";

export type SlideDef = { id: string; bg: string; fg: string; render: () => ReactNode };
export type SlideOptions = {
  /** Show vendor photos; off for demo data with no real images. */
  images?: boolean;
  /** Map of image URL -> data URL, for canvas/PNG/video export (CORS-tainted images). */
  imageMap?: Record<string, string>;
};

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTHS_SHORT = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

const PERSONAS: Record<Persona, { title: string; line: string; emoji: string }> = {
  breakfast: { title: "The Early Bird", line: "Your day doesn't start until the rider arrives.", emoji: "🌅" },
  lunch: { title: "The Lunch Regular", line: "Noon hits, the app opens. Every time.", emoji: "🥢" },
  afternoon: { title: "The Afternoon Snacker", line: "3 PM slump? You have a cure, and it's delivered.", emoji: "🍦" },
  dinner: { title: "The Dinner Devotee", line: "Cooking is optional when Foodpanda exists.", emoji: "🍲" },
  night: { title: "The Night Owl", line: "Kitchens close. Your cravings don't.", emoji: "🌙" },
};

const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] as const },
});

function Kicker({ children }: { children: ReactNode }) {
  return (
    <motion.p {...rise(0)} className="text-[11px] font-bold uppercase tracking-[0.28em] opacity-70">
      {children}
    </motion.p>
  );
}

function Count({ value, format = formatNumber }: { value: number; format?: (n: number) => string }) {
  const v = useCountUp(value);
  return <span className="tabular">{format(v)}</span>;
}

function VendorAvatar({ name, image, className = "" }: { name: string; image?: string; className?: string }) {
  const initials = name.replace(/\(.*?\)/g, "").trim().split(/\s+/).slice(0, 2).map((w) => [...w][0]).join("");
  return (
    <div className={`relative shrink-0 overflow-hidden bg-current/15 ${className}`}>
      <span className="vendor-initials absolute inset-0 grid place-items-center font-display font-extrabold">{initials}</span>
      {image && (
        <img
          src={image}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          onError={(e) => (e.currentTarget.style.display = "none")}
        />
      )}
    </div>
  );
}

const shortName = (n: string) => n.replace(/\s*\(.*\)\s*$/, "");
const branch = (n: string) => n.match(/\((.*)\)\s*$/)?.[1];

export function buildSlides(s: Stats, year: YearFilter, opts: SlideOptions = {}): SlideDef[] {
  const img = (src?: string) => {
    if (opts.images === false || !src) return undefined;
    return opts.imageMap?.[src] ?? src;
  };
  const yearLabel = year === "all" ? "All time" : String(year);
  const top = s.topRestaurants[0];
  const dish = s.topDishes[0];
  const persona = s.persona ? PERSONAS[s.persona] : null;
  const maxHour = Math.max(...s.hours, 1);
  const maxMonth = Math.max(...s.months, 1);
  const feesPaid = s.fees.delivery + s.fees.priority + s.fees.service + s.fees.container;
  const biggestDate = s.biggestOrder
    ? `${Number(s.biggestOrder.orderedAt.slice(8, 10))} ${MONTHS[Number(s.biggestOrder.orderedAt.slice(5, 7)) - 1]}`
    : "";

  const slides: SlideDef[] = [
    {
      id: "intro",
      bg: "bg-panda",
      fg: "text-cream",
      render: () => (
        <>
          <Kicker>Panda Wrapped</Kicker>
          <div className="mt-auto">
            <motion.p
              initial={{ opacity: 0, scale: 0.6, rotate: -8 }}
              animate={{ opacity: 1, scale: 1, rotate: -4 }}
              transition={{ type: "spring", stiffness: 140, damping: 12, delay: 0.15 }}
              className="inline-block rounded-full bg-lime px-4 py-1.5 text-sm font-extrabold text-ink"
            >
              {yearLabel}
            </motion.p>
            <motion.h1 {...rise(0.25)} className="mt-5 font-display text-[4.6rem] font-extrabold leading-[0.85] tracking-[-0.04em]">
              Your year
              <br />
              in food.
            </motion.h1>
            <motion.p {...rise(0.5)} className="mt-6 max-w-[16rem] text-lg leading-snug opacity-85">
              Every craving, every late lunch, every “just one more”. Let's unwrap it.
            </motion.p>
          </div>
          <motion.div
            aria-hidden
            className="absolute -z-10 -right-24 -top-10 h-72 w-72 rounded-full bg-grape/70 blur-[2px]"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 60, damping: 14 }}
          />
          <motion.div
            aria-hidden
            className="absolute -z-10 -right-6 top-40 h-24 w-24 rounded-full bg-sun"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 80, damping: 10, delay: 0.2 }}
          />
        </>
      ),
    },
    {
      id: "orders",
      bg: "bg-lime",
      fg: "text-ink",
      render: () => (
        <>
          <Kicker>You ordered</Kicker>
          <div className="my-auto">
            <motion.p {...rise(0.1)} className="font-display text-[10rem] font-extrabold leading-[0.8] tracking-[-0.06em]">
              <Count value={s.orderCount} />
            </motion.p>
            <motion.p {...rise(0.3)} className="mt-3 text-3xl font-extrabold tracking-tight">
              times in {yearLabel === "All time" ? "total" : yearLabel}.
            </motion.p>
            <motion.p {...rise(0.5)} className="mt-4 text-lg leading-snug opacity-75">
              From <b>{formatNumber(s.restaurantCount)}</b> different restaurants and <b>{formatNumber(s.dishCount)}</b> different dishes.
            </motion.p>
          </div>
          <motion.div {...rise(0.7)} className="flex items-end gap-1.5" aria-label="Orders per month">
            {s.months.map((m, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                <motion.div
                  className={`w-full rounded-t-md ${i === s.busiestMonth ? "bg-panda" : "bg-ink/80"}`}
                  initial={{ height: 0 }}
                  animate={{ height: Math.max(3, (m / maxMonth) * 64) }}
                  transition={{ duration: 0.7, delay: 0.8 + i * 0.04, ease: [0.16, 1, 0.3, 1] }}
                />
                <span className="text-[10px] font-bold opacity-60">{MONTHS_SHORT[i]}</span>
              </div>
            ))}
          </motion.div>
          {s.busiestMonth !== null && (
            <motion.p {...rise(0.9)} className="mt-3 text-sm font-semibold opacity-80">
              {MONTHS[s.busiestMonth]} was your busiest month · {s.months[s.busiestMonth]} orders
            </motion.p>
          )}
        </>
      ),
    },
    {
      id: "spent",
      bg: "bg-grape",
      fg: "text-cream",
      render: () => (
        <>
          <Kicker>Total spent</Kicker>
          <div className="my-auto">
            <motion.p {...rise(0.1)} className="font-display text-[4.4rem] font-extrabold leading-[0.85] tracking-[-0.05em]">
              <Count value={s.totalSpent} />
            </motion.p>
            <motion.p {...rise(0.25)} className="mt-1 text-2xl font-extrabold text-sun">Kyats</motion.p>
            <motion.div {...rise(0.45)} className="mt-10 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-cream/10 p-4">
                <p className="text-xs font-bold uppercase tracking-wider opacity-60">Avg order</p>
                <p className="mt-1 text-xl font-extrabold tabular">{formatMMK(s.averageOrder)}</p>
              </div>
              <div className="rounded-2xl bg-cream/10 p-4">
                <p className="text-xs font-bold uppercase tracking-wider opacity-60">Biggest</p>
                <p className="mt-1 text-xl font-extrabold tabular">{formatMMK(s.biggestOrder?.total ?? 0)}</p>
              </div>
            </motion.div>
            {s.biggestOrder && (
              <motion.p {...rise(0.6)} className="mt-4 text-sm leading-snug opacity-75">
                Your biggest order was from {shortName(s.biggestOrder.vendor.name)} on {biggestDate}.
              </motion.p>
            )}
          </div>
        </>
      ),
    },
  ];

  if (top) {
    slides.push({
      id: "top-restaurant",
      bg: "bg-sun",
      fg: "text-ink",
      render: () => (
        <>
          <Kicker>Your #1 restaurant</Kicker>
          <motion.div
            initial={{ opacity: 0, scale: 0.8, rotate: 6 }}
            animate={{ opacity: 1, scale: 1, rotate: 3 }}
            transition={{ type: "spring", stiffness: 120, damping: 12, delay: 0.15 }}
            className="mt-8"
          >
            <VendorAvatar name={top.name} image={img(top.image ?? top.logo)} className="vendor-cover aspect-[4/3] w-full rounded-3xl shadow-2xl" />
          </motion.div>
          <div className="mt-auto">
            <motion.h2 {...rise(0.35)} className="font-display text-[3.4rem] font-extrabold leading-[0.88] tracking-[-0.04em]">
              {shortName(top.name)}
            </motion.h2>
            {branch(top.name) && (
              <motion.p {...rise(0.45)} className="mt-1 text-lg font-bold opacity-60">
                {branch(top.name)}
              </motion.p>
            )}
            <motion.p {...rise(0.6)} className="mt-5 text-xl font-semibold leading-snug">
              <b className="text-panda">{top.orders} orders</b> and {formatMMK(top.spent)} spent. They should know your name by now.
            </motion.p>
          </div>
        </>
      ),
    });

    slides.push({
      id: "top-restaurants",
      bg: "bg-ink",
      fg: "text-cream",
      render: () => (
        <>
          <Kicker>Top restaurants</Kicker>
          <motion.h2 {...rise(0.1)} className="mt-3 font-display text-5xl font-extrabold leading-[0.9] tracking-[-0.04em]">
            Your <span className="text-panda">regulars</span>
          </motion.h2>
          <ol className="mt-auto space-y-3">
            {s.topRestaurants.map((r, i) => (
              <motion.li
                key={r.name}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.25 + i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center gap-3"
              >
                <span className={`w-6 font-display text-2xl font-extrabold tabular ${i === 0 ? "text-lime" : "opacity-40"}`}>{r.rank}</span>
                <VendorAvatar name={r.name} image={img(r.image ?? r.logo)} className="h-12 w-12 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-lg font-extrabold leading-tight">{shortName(r.name)}</p>
                  <p className="truncate text-xs opacity-60">
                    {r.orders} {r.orders === 1 ? "order" : "orders"} · {formatMMK(r.spent)}
                  </p>
                </div>
              </motion.li>
            ))}
          </ol>
        </>
      ),
    });
  }

  if (dish) {
    slides.push({
      id: "dishes",
      bg: "bg-sky",
      fg: "text-ink",
      render: () => (
        <>
          <Kicker>Your most-ordered dish</Kicker>
          <div className="mt-8">
            <motion.h2 {...rise(0.15)} className="font-display text-[3.2rem] font-extrabold leading-tight tracking-[-0.04em]">
              {dish.name}
            </motion.h2>
            <motion.p {...rise(0.3)} className="mt-3 text-lg font-semibold">
              ×{dish.quantity} from {shortName(dish.restaurant)}
            </motion.p>
          </div>
          <ol className="mt-auto space-y-2">
            {s.topDishes.slice(1).map((d, i) => (
              <motion.li
                key={d.name}
                {...rise(0.5 + i * 0.08)}
                className="flex items-baseline gap-3 border-t border-ink/15 pt-2"
              >
                <span className="w-5 text-sm font-extrabold opacity-50 tabular">{d.rank}</span>
                <span className="min-w-0 flex-1 truncate text-lg font-bold">{d.name}</span>
                <span className="text-sm font-extrabold tabular">×{d.quantity}</span>
              </motion.li>
            ))}
          </ol>
        </>
      ),
    });
  }

  if (persona && s.peakHour !== null) {
    slides.push({
      id: "when",
      bg: "bg-panda-dark",
      fg: "text-cream",
      render: () => (
        <>
          <Kicker>When you order</Kicker>
          <motion.p
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 150, damping: 10, delay: 0.1 }}
            className="mt-6 text-6xl"
          >
            {persona.emoji}
          </motion.p>
          <motion.h2 {...rise(0.25)} className="mt-3 font-display text-[3.1rem] font-extrabold leading-[0.88] tracking-[-0.04em]">
            {persona.title}
          </motion.h2>
          <motion.p {...rise(0.4)} className="mt-3 text-lg leading-snug opacity-85">
            {persona.line}
          </motion.p>

          <motion.div {...rise(0.55)} className="mt-auto">
            <div className="flex h-24 items-end gap-[3px]" aria-label="Orders by hour of day">
              {s.hours.map((h, i) => (
                <motion.div
                  key={i}
                  className={`flex-1 rounded-t-[3px] ${i === s.peakHour ? "bg-lime" : "bg-cream/35"}`}
                  initial={{ height: 0 }}
                  animate={{ height: h ? `${(h / maxHour) * 100}%` : 2 }}
                  transition={{ duration: 0.6, delay: 0.7 + i * 0.02, ease: [0.16, 1, 0.3, 1] }}
                />
              ))}
            </div>
            <div className="mt-1.5 flex justify-between text-[10px] font-bold opacity-60">
              <span>12 AM</span>
              <span>6 AM</span>
              <span>12 PM</span>
              <span>6 PM</span>
              <span>11 PM</span>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-cream/10 p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider opacity-60">Peak hour</p>
                <p className="mt-0.5 text-2xl font-extrabold">{hourLabel(s.peakHour ?? 0)}</p>
              </div>
              <div className="rounded-2xl bg-cream/10 p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider opacity-60">Favourite day</p>
                <p className="mt-0.5 text-2xl font-extrabold">{s.peakWeekday !== null ? WEEKDAYS[s.peakWeekday] : "—"}</p>
              </div>
            </div>
          </motion.div>
        </>
      ),
    });
  }

  slides.push({
    id: "fees",
    bg: "bg-cream",
    fg: "text-ink",
    render: () => (
      <>
        <Kicker>The fine print</Kicker>
        <motion.h2 {...rise(0.1)} className="mt-3 font-display text-[2.9rem] font-extrabold leading-[0.9] tracking-[-0.04em]">
          Deals saved you <span className="text-panda">{formatMMK(s.fees.savings)}</span>
        </motion.h2>
        <div className="mt-auto space-y-0">
          {(
            [
              ["Delivery fees", s.fees.delivery],
              ["Priority delivery", s.fees.priority],
              ["Container charges", s.fees.container],
              ["Service fees", s.fees.service],
              ["Rider tips", s.fees.tips],
            ] as const
          )
            .filter(([, v]) => v > 0)
            .map(([label, v], i) => (
              <motion.div key={label} {...rise(0.3 + i * 0.08)} className="flex items-baseline justify-between border-t border-ink/15 py-2.5">
                <span className="font-semibold opacity-70">{label}</span>
                <span className="text-lg font-extrabold tabular">{formatMMK(v)}</span>
              </motion.div>
            ))}
          <motion.div {...rise(0.8)} className="flex items-baseline justify-between border-t-2 border-ink pt-3">
            <span className="font-extrabold">Extras paid</span>
            <span className="text-2xl font-extrabold tabular">{formatMMK(feesPaid + s.fees.tips)}</span>
          </motion.div>
          {s.fees.tips > 0 && (
            <motion.p {...rise(0.95)} className="mt-3 text-sm opacity-70">
              You tipped your riders {formatMMK(s.fees.tips)}. Legend. 🛵
            </motion.p>
          )}
        </div>
      </>
    ),
  });

  slides.push({
    id: "summary",
    bg: "bg-panda",
    fg: "text-cream",
    render: () => (
      <>
        <div className="flex items-center justify-between">
          <Kicker>Panda Wrapped {yearLabel}</Kicker>
          <span className="rounded-full bg-lime px-2.5 py-0.5 text-[11px] font-extrabold text-ink">{persona?.title.replace("The ", "")}</span>
        </div>
        <motion.h2 {...rise(0.1)} className="mt-6 font-display text-[3.4rem] font-extrabold leading-[0.85] tracking-[-0.04em]">
          My year
          <br />
          in food.
        </motion.h2>
        <motion.div {...rise(0.3)} className="mt-auto grid grid-cols-2 gap-x-4 gap-y-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider opacity-70">Orders</p>
            <p className="font-display text-4xl font-extrabold tabular">{formatNumber(s.orderCount)}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider opacity-70">Spent</p>
            <p className="font-display text-4xl font-extrabold tabular">{formatNumber(Math.round(s.totalSpent / 1000))}k</p>
          </div>
          <div className="col-span-2 rounded-2xl bg-ink/25 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider opacity-70">Top restaurants</p>
            <ol className="mt-1.5 space-y-0.5">
              {s.topRestaurants.slice(0, 3).map((r) => (
                <li key={r.name} className="truncate text-lg font-extrabold">
                  <span className="mr-2 opacity-50 tabular">{r.rank}</span>
                  {shortName(r.name)}
                </li>
              ))}
            </ol>
          </div>
          <div className="col-span-2 rounded-2xl bg-ink/25 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider opacity-70">Top dish</p>
            <p className="mt-0.5 text-lg font-extrabold leading-tight">{dish?.name ?? "—"}</p>
          </div>
        </motion.div>
        <motion.p {...rise(0.6)} className="mt-5 text-center text-[11px] font-bold uppercase tracking-[0.25em] opacity-70">
          pandawrapped · unofficial
        </motion.p>
      </>
    ),
  });

  return slides;
}
