import { useEffect, useMemo, useState } from "react";
import { availableYears, computeStats, type WrappedData, type YearFilter } from "@fw/core";
import { Deck } from "./Deck";
import { buildSlides } from "@fw/slides";
import { fetchImageDataUrls, loadWrappedData } from "./data";

export default function App() {
  const [data, setData] = useState<WrappedData | null | undefined>(undefined);
  const [year, setYear] = useState<YearFilter | null>(null);
  const [imageMap, setImageMap] = useState<Record<string, string>>({});

  useEffect(() => {
    void loadWrappedData().then(setData);
  }, []);

  useEffect(() => {
    if (!data) return;
    let cancelled = false;
    void fetchImageDataUrls(data.orders).then((m) => {
      if (!cancelled) setImageMap(m);
    });
    return () => {
      cancelled = true;
    };
  }, [data]);

  const years = useMemo(() => (data ? availableYears(data.orders) : []), [data]);
  const activeYear: YearFilter = year ?? years[0] ?? "all";
  const slides = useMemo(
    () => (data ? buildSlides(computeStats(data.orders, activeYear), activeYear, { imageMap }) : []),
    [data, activeYear, imageMap],
  );

  if (data === undefined) return null;
  if (!data || data.orders.length === 0) {
    return (
      <main className="grid min-h-dvh place-items-center px-6 text-center">
        <div>
          <h1 className="font-display text-5xl font-extrabold">No orders yet</h1>
          <p className="mt-3 opacity-70">Open foodpanda.com.mm and click “Get my Wrapped”.</p>
        </div>
      </main>
    );
  }

  const header = (
    <nav className="flex flex-wrap justify-center gap-2" aria-label="Choose year">
      {[...years, "all" as const].map((y) => (
        <button
          key={y}
          onClick={() => setYear(y)}
          className={`rounded-full px-4 py-1.5 text-sm font-bold transition active:scale-95 ${
            y === activeYear ? "bg-cream text-ink" : "bg-cream/10 text-cream hover:bg-cream/20"
          }`}
        >
          {y === "all" ? "All time" : y}
        </button>
      ))}
    </nav>
  );

  return <Deck key={activeYear} slides={slides} header={header} exportable exportName={`panda-wrapped-${activeYear}`} />;
}
