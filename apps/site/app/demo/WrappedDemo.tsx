"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo } from "react";
import { buildSlides, type SlideDef } from "@fw/slides";
// Import the kit's modules directly: the barrel also pulls in phone.css, which this demo doesn't use.
import { Stage } from "../../stageshow-kit/stage";
import type { Act } from "../../stageshow-kit/act";
import { Bar, Text, Window } from "../../stageshow-kit/window";
import { Count, States } from "../../stageshow-kit/motion";
import { Meter } from "../../stageshow-kit/parts/Meter";
import { Row } from "../../stageshow-kit/parts/Row";
import { DEMO_STATS } from "./demo-data";
import "./demo.css";

// The landing page hero. Story: the Foodpanda orders page with the
// extension's pink button; a click collects the orders (the same card the
// extension draws); the Wrapped deck comes forward and plays its real slides,
// rendered by the same components the extension uses, from made-up orders.
//
// Real strings: Orders, two orders, the button, the progress card. The deck
// is the payoff, so it is real throughout; the rest of the page is filler.

type S = {
  pill: boolean;
  modal: boolean;
  done: boolean;
  fetched: number;
  deck: boolean;
  run: number;
  slide: number;
};

const TOTAL = 64;
const SHOW = ["intro", "orders", "top-restaurant", "when", "summary"];
// How long each slide plays, in ms. The deck's own bars run on the same clock.
const HOLD = [2300, 2900, 2500, 2700, 2600];

const START: S = { pill: true, modal: false, done: false, fetched: 0, deck: false, run: 0, slide: 0 };
const POSTER: S = { pill: false, modal: false, done: true, fetched: TOTAL, deck: true, run: 0, slide: SHOW.length - 1 };
const REST = { wide: { x: 250, y: 470 }, compact: { x: 120, y: 440 } };

const ORDERS = [
  { name: "Shan Noodle House", when: "Delivered · 12 Nov", total: "8,300 Ks" },
  { name: "Golden Bowl Hotpot", when: "Delivered · 9 Nov", total: "17,300 Ks" },
];
const FILLER = [
  [112, 70, 44],
  [138, 62, 40],
  [96, 74, 46],
  [124, 58, 42],
];

async function script(a: Act<S>) {
  await a.wait(900);
  a.mark("click");
  await a.move({ at: "pill", x: 0.82, y: 0.6 });
  await a.wait(200);
  await a.click();
  await a.set({ pill: false, modal: true, fetched: 0, done: false });
  await a.move("rest");
  for (const n of [16, 32, 48, TOTAL]) {
    await a.wait(420);
    a.put({ fetched: n });
  }
  await a.wait(650);
  await a.set({ done: true });
  await a.wait(800);
  a.mark("deck");
  await a.set((s) => ({ modal: false, deck: true, slide: 0, run: s.run + 1 }));
  for (let i = 0; i < SHOW.length; i++) {
    await a.wait(HOLD[i]!);
    if (i < SHOW.length - 1) a.put({ slide: i + 1 });
  }
  // The tab closes: the deck goes back, the page comes forward with its button
  a.mark("close");
  await a.set({ deck: false, pill: true });
  await a.wait(700);
  await a.snap({ slide: 0, fetched: 0, done: false, run: 0 });
  await a.wait(500);
}

function DemoDeck({ slides, index, playing }: { slides: SlideDef[]; index: number; playing: boolean }) {
  const slide = slides[index]!;
  return (
    <div className={`fw-deck grain ${slide.bg} ${slide.fg}`} data-crop>
      <div className="fw-deck__bars">
        {slides.map((s, i) => (
          <div key={s.id} className="fw-deck__bar">
            <div
              key={i === index ? `on-${index}` : "off"}
              className="fw-deck__fill"
              data-state={i < index || (i === index && (!playing || i === slides.length - 1)) ? "done" : i === index ? "playing" : "todo"}
              style={{ animationDuration: `${HOLD[i]}ms` }}
            />
          </div>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={slide.id}
          className="fw-deck__slide"
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        >
          {slide.render()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function WrappedDemo() {
  const slides = useMemo(
    () => buildSlides(DEMO_STATS, 2026, { images: false }).filter((s) => SHOW.includes(s.id)),
    [],
  );

  return (
    <Stage<S>
      width={680}
      height={560}
      compact={{ below: 680, width: 358, height: 600 }}
      initial={START}
      poster={POSTER}
      script={script}
      accent="#d70f64"
      cursor={{ at: REST }}
      className="fw-demo"
    >
      {(s, _rect, layout) => (
        <>
          <Window url="foodpanda.com.mm/orders" urlShape="pill" className="fw-win" receded={s.deck}>
            <div className="fw-page">
              <div className="fw-main">
                <div className="fw-head">
                  <Text className="fw-title">Orders</Text>
                  <Bar w={72} h={24} r={12} tone={1} />
                </div>
                <div className="fw-list">
                  {ORDERS.map((o) => (
                    <Row
                      key={o.name}
                      pad={0}
                      className="fw-row"
                      lead={<Bar w={36} h={36} r={9} tone={2} />}
                      title={<Text className="fw-name">{o.name}</Text>}
                      subtitle={<Text className="fw-sub">{o.when}</Text>}
                      meta={<Text className="fw-total">{o.total}</Text>}
                    />
                  ))}
                  {FILLER.map(([t, st, m], i) => (
                    <Row
                      key={i}
                      pad={0}
                      className="fw-row"
                      lead={<Bar w={36} h={36} r={9} tone={1} />}
                      title={<Bar w={t} h={8} r={4} tone={3} />}
                      subtitle={<Bar w={st} h={6} r={3} tone={2} />}
                      meta={<Bar w={m} h={7} r={3.5} tone={2} />}
                    />
                  ))}
                </div>
              </div>
              {layout === "wide" && (
                <aside className="fw-aside">
                  <Bar w="100%" h={132} r={12} tone={1} />
                  <Bar w={120} h={8} r={4} tone={3} />
                  <Bar w={168} h={6} r={3} tone={2} />
                </aside>
              )}

              <div className="fw-backdrop" data-show={s.modal || undefined} />
              <div className="fw-card" data-show={s.modal || undefined}>
                <States
                  align="start"
                  value={s.done ? "done" : "running"}
                  states={{
                    running: <span className="fw-card__title">Collecting your orders…</span>,
                    done: <span className="fw-card__title">All set! 🎉</span>,
                  }}
                />
                <Meter value={s.fetched / TOTAL} />
                <div className="fw-card__foot">
                  <span className="fw-card__line">
                    Fetched <span className="fw-card__slot"><Count value={s.fetched} /></span> / {TOTAL} orders
                  </span>
                  <span className="fw-card__small">Everything stays in your browser.</span>
                </div>
              </div>
            </div>
          </Window>

          <span
            className="fw-pill"
            data-target="pill"
            data-cursor="pointer"
            data-show={s.pill || undefined}
          >
            Get my Wrapped ✨
          </span>

          <div className="fw-deckwrap" data-show={s.deck || undefined}>
            <div className="fw-deckscale">
              <DemoDeck key={s.run} slides={slides} index={s.slide} playing={s.deck} />
            </div>
          </div>

          <span data-target="rest" style={{ position: "absolute", left: REST[layout].x, top: REST[layout].y }} />
        </>
      )}
    </Stage>
  );
}
