import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";

function Launcher() {
  const [status, setStatus] = useState<"idle" | "running">("idle");

  useEffect(() => {
    const onMsg = (msg: { type?: string }) => {
      if (msg?.type === "START") start();
    };
    chrome.runtime.onMessage.addListener(onMsg);
    return () => chrome.runtime.onMessage.removeListener(onMsg);
  }, []);

  function start() {
    setStatus("running");
    // TODO(Phase 2): run fetchAllOrders from @fw/core, save to storage.
    chrome.runtime.sendMessage({ type: "OPEN_WRAPPED" });
    setStatus("idle");
  }

  return (
    <button
      onClick={start}
      disabled={status === "running"}
      style={{
        position: "fixed",
        right: 24,
        bottom: 24,
        zIndex: 2147483647,
        padding: "14px 22px",
        borderRadius: 999,
        border: "none",
        background: "#d70f64",
        color: "#fff",
        font: "700 15px system-ui, sans-serif",
        boxShadow: "0 10px 30px rgba(215,15,100,.45)",
        cursor: "pointer",
      }}
    >
      {status === "running" ? "Fetching…" : "Get my Wrapped ✨"}
    </button>
  );
}

const host = document.createElement("div");
host.id = "panda-wrapped-root";
document.documentElement.appendChild(host);
const shadow = host.attachShadow({ mode: "open" });
const mount = document.createElement("div");
shadow.appendChild(mount);
createRoot(mount).render(<Launcher />);
