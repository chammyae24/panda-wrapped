import { createRoot } from "react-dom/client";
import { useCallback, useEffect, useRef, useState } from "react";
import { FetchError, fetchAllOrders, type FetchErrorKind, type Order, type WrappedData } from "@fw/core";
import { fetchPage } from "./api.ts";

type State =
  | { phase: "idle" }
  | { phase: "running"; fetched: number; total: number }
  | { phase: "error"; kind: FetchErrorKind; partial: number }
  | { phase: "done"; count: number };

const ERRORS: Record<FetchErrorKind, string> = {
  AUTH_REQUIRED: "Please log in to Foodpanda, then try again.",
  RATE_LIMITED: "Foodpanda is asking us to slow down. Wait a minute and try again.",
  SERVER: "Foodpanda's servers had a problem. Try again in a bit.",
  NETWORK: "Couldn't reach Foodpanda. Check your connection and try again.",
};

const PINK = "#d70f64";

async function save(orders: Order[]) {
  const data: WrappedData = { schemaVersion: 1, fetchedAt: new Date().toISOString(), country: "mm", currency: "MMK", orders };
  await chrome.storage.local.set({ wrapped: data });
}

function Launcher() {
  const [state, setState] = useState<State>({ phase: "idle" });
  const running = useRef(false);

  const start = useCallback(async () => {
    if (running.current) return;
    running.current = true;
    setState({ phase: "running", fetched: 0, total: 0 });
    try {
      const orders = await fetchAllOrders({
        fetchPage,
        onProgress: ({ fetched, total }) => setState({ phase: "running", fetched, total }),
      });
      await save(orders);
      setState({ phase: "done", count: orders.length });
      chrome.runtime.sendMessage({ type: "OPEN_WRAPPED" });
    } catch (e) {
      const err = e instanceof FetchError ? e : new FetchError("NETWORK");
      // Keep partial results for transient failures so the user still gets a deck.
      if (err.kind !== "AUTH_REQUIRED" && err.partial.length > 0) await save(err.partial);
      setState({ phase: "error", kind: err.kind, partial: err.partial.length });
    } finally {
      running.current = false;
    }
  }, []);

  useEffect(() => {
    const onMsg = (msg: { type?: string }) => {
      if (msg?.type === "START") void start();
    };
    chrome.runtime.onMessage.addListener(onMsg);
    return () => chrome.runtime.onMessage.removeListener(onMsg);
  }, [start]);

  const close = () => setState({ phase: "idle" });

  return (
    <>
      <style>{CSS}</style>
      {state.phase === "idle" && (
        <button className="pill" onClick={start}>
          Get my Wrapped ✨
        </button>
      )}
      {state.phase !== "idle" && (
        <div className="backdrop" role="dialog" aria-modal="true" aria-label="Panda Wrapped">
          <div className="card">
            {state.phase === "running" && (
              <>
                <h2>Collecting your orders…</h2>
                <div className="bar">
                  <div
                    className={state.total ? "fill" : "fill indeterminate"}
                    style={state.total ? { width: `${Math.min(100, (state.fetched / state.total) * 100)}%` } : undefined}
                  />
                </div>
                <p>{state.total ? `Fetched ${state.fetched} / ${state.total} orders` : "Starting…"}</p>
                <small>Everything stays in your browser. Keep this tab open.</small>
              </>
            )}
            {state.phase === "done" && (
              <>
                <h2>All set! 🎉</h2>
                <p>{state.count} orders collected. Your Wrapped opened in a new tab.</p>
                <div className="row">
                  <button className="ghost" onClick={close}>Close</button>
                  <button className="primary" onClick={() => chrome.runtime.sendMessage({ type: "OPEN_WRAPPED" })}>
                    Open again
                  </button>
                </div>
              </>
            )}
            {state.phase === "error" && (
              <>
                <h2>Hmm, that didn't work</h2>
                <p>{ERRORS[state.kind]}</p>
                {state.partial > 0 && <small>We saved the {state.partial} orders fetched so far.</small>}
                <div className="row">
                  <button className="ghost" onClick={close}>Close</button>
                  {state.partial > 0 && (
                    <button className="ghost" onClick={() => chrome.runtime.sendMessage({ type: "OPEN_WRAPPED" })}>
                      View partial
                    </button>
                  )}
                  <button className="primary" onClick={start}>Try again</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}

const CSS = `
:host { all: initial; }
* { box-sizing: border-box; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
.pill {
  position: fixed; right: 24px; bottom: 24px; z-index: 2147483647;
  padding: 14px 22px; border-radius: 999px; border: none; cursor: pointer;
  background: ${PINK}; color: #fff; font-weight: 700; font-size: 15px;
  box-shadow: 0 10px 30px rgba(215,15,100,.45); transition: transform .15s;
}
.pill:hover { transform: translateY(-2px) scale(1.03); }
.backdrop {
  position: fixed; inset: 0; z-index: 2147483647; display: grid; place-items: center;
  background: rgba(20, 0, 10, .55); backdrop-filter: blur(4px);
}
.card {
  width: min(420px, calc(100vw - 32px)); padding: 28px; border-radius: 24px;
  background: #fff; color: #1d0b14; box-shadow: 0 30px 80px rgba(0,0,0,.35);
}
h2 { margin: 0 0 16px; font-size: 22px; }
p { margin: 12px 0 6px; font-size: 15px; }
small { display: block; color: #7a5a68; font-size: 12px; margin-top: 8px; }
.bar { height: 10px; border-radius: 999px; background: #fbe3ee; overflow: hidden; }
.fill { height: 100%; background: ${PINK}; border-radius: 999px; transition: width .3s; }
.indeterminate { width: 30%; animation: slide 1s ease-in-out infinite alternate; }
@keyframes slide { from { margin-left: 0 } to { margin-left: 70% } }
.row { display: flex; gap: 8px; justify-content: flex-end; margin-top: 20px; }
.row button { padding: 10px 16px; border-radius: 999px; font-weight: 600; font-size: 14px; cursor: pointer; }
.primary { background: ${PINK}; color: #fff; border: none; }
.ghost { background: transparent; color: ${PINK}; border: 1.5px solid ${PINK}; }
`;

const host = document.createElement("div");
host.id = "panda-wrapped-root";
document.documentElement.appendChild(host);
const shadow = host.attachShadow({ mode: "open" });
const mount = document.createElement("div");
shadow.appendChild(mount);
createRoot(mount).render(<Launcher />);
