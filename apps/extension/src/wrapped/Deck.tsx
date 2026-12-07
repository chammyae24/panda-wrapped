import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState, type ReactNode } from "react";

import type { SlideDef } from "@fw/slides";
export type { SlideDef };

const DURATION = 7000;

export function Deck({ slides, header }: { slides: SlideDef[]; header?: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const isLast = index === slides.length - 1;

  const go = useCallback(
    (d: number) => {
      setIndex((i) => Math.min(slides.length - 1, Math.max(0, i + d)));
      setElapsed(0);
    },
    [slides.length],
  );

  // Reset when the deck changes (e.g. year switch).
  useEffect(() => {
    setIndex(0);
    setElapsed(0);
  }, [slides]);

  // Story timer.
  useEffect(() => {
    if (paused || isLast) return;
    let raf = 0;
    let prev = performance.now();
    const tick = (t: number) => {
      const delta = t - prev;
      setElapsed((e) => e + delta);
      prev = t;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paused, isLast, index]);

  useEffect(() => {
    if (elapsed >= DURATION) go(1);
  }, [elapsed, go]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === " " && e.target instanceof HTMLButtonElement) return;
      if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); go(1); }
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const slide = slides[index]!;
  const progress = isLast ? 1 : Math.min(1, elapsed / DURATION);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-5 px-4 py-6">
      {header}
      <div
        className={`grain relative isolate aspect-[9/16] w-full max-w-[26.25rem] select-none overflow-hidden rounded-[2rem] shadow-[0_40px_120px_-30px_rgba(215,15,100,0.55)] transition-colors duration-700 ${slide.bg} ${slide.fg}`}
        onPointerDown={() => setPaused(true)}
        onPointerUp={() => setPaused(false)}
        onPointerLeave={() => setPaused(false)}
      >
        <div className="absolute inset-x-4 top-4 z-20 flex gap-1.5">
          {slides.map((s, i) => (
            <div key={s.id} className="h-1 flex-1 overflow-hidden rounded-full bg-current/20">
              <div
                className="h-full rounded-full bg-current"
                style={{ width: i < index ? "100%" : i === index ? `${progress * 100}%` : "0%" }}
              />
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            className="absolute inset-0 z-10 flex flex-col px-7 pb-8 pt-14"
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            {slide.render()}
          </motion.div>
        </AnimatePresence>

        <button aria-label="Previous slide" className="absolute inset-y-0 left-0 z-30 w-1/3 cursor-w-resize" onClick={() => go(-1)} />
        <button aria-label="Next slide" className="absolute inset-y-0 right-0 z-30 w-2/3 cursor-e-resize" onClick={() => go(1)} />
      </div>
      <p className="text-xs text-cream/50">
        {import.meta.env.MODE === "personal-preview" && "20-order sample · "}Slide {index + 1} of {slides.length} · tap or ← → · hold to pause
      </p>
    </div>
  );
}
