import { AnimatePresence, motion, MotionGlobalConfig, processFrame } from "motion/react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import type { SlideDef } from "@fw/slides";
export type { SlideDef };

const DURATION = 7000;

export type DeckProps = {
  slides: SlideDef[];
  header?: ReactNode;
  footer?: ReactNode;
  /** Show a "Download slide PNG" button under the deck (extension only). */
  exportable?: boolean;
  /** Filename prefix for PNG export, e.g. "panda-wrapped-2026". */
  exportName?: string;
  exportLabel?: string;
  exportFailedLabel?: string;
  videoLabel?: string;
  videoFailedLabel?: string;
};

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function Deck({ slides, header, footer, exportable = false, exportName = "panda-wrapped", exportLabel = "Download slide PNG", exportFailedLabel = "Export failed — try again", videoLabel = "Download video", videoFailedLabel = "Video failed — try again" }: DeckProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [exportFailed, setExportFailed] = useState(false);
  const [videoBusy, setVideoBusy] = useState<null | { phase: "preparing"; done: number; total: number } | { phase: "recording"; pct: number }>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [captureIndex, setCaptureIndex] = useState<number | null>(null);
  const slideRef = useRef<HTMLDivElement>(null);
  const captureRef = useRef<HTMLDivElement>(null);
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

  const exportPng = useCallback(async () => {
    const node = slideRef.current;
    const slide = slides[index];
    if (!node || !slide || exporting) return;
    setExporting(true);
    setExportFailed(false);
    setPaused(true);
    try {
      const { toPng } = await import("html-to-image");
      // Let entrance animations (bars, count-ups, fades) settle before capture.
      await new Promise((r) => setTimeout(r, 1100));
      const dataUrl = await toPng(node, {
        // Slide is 9:16; scale so the PNG is exactly 1080×1920.
        pixelRatio: 1080 / node.clientWidth,
        cacheBust: true,
        style: { margin: "0", borderRadius: "0", boxShadow: "none" },
        filter: (domNode) => {
          const cls = (domNode as HTMLElement).className;
          return !(typeof cls === "string" && (cls.includes("fw-progress") || cls.includes("fw-nav")));
        },
      });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `${exportName}-${slide.id}.png`;
      a.click();
    } catch {
      setExportFailed(true);
    } finally {
      setExporting(false);
      setPaused(false);
    }
  }, [exportName, exporting, index, slides]);

  /**
   * Download the whole deck as an animated MP4 video. Primary path steps
   * Motion's clock deterministically (useManualTiming + processFrame, 30fps
   * virtual steps) snapshotting a 720×1280 canvas — generation time varies,
   * output smoothness doesn't. Fallback path captures in realtime.
   * Preferred encoder: WebCodecs H.264 + mp4-muxer (.mp4). Fallback:
   * MediaRecorder (MP4 where supported, else WebM).
   */
  const exportVideo = useCallback(async () => {
    if (slides.length === 0 || videoBusy) return;
    setVideoFailed(false);
    setPaused(true);
    try {
      const { toCanvas, getFontEmbedCSS } = await import("html-to-image");
      // Embed fonts once and reuse for every snapshot (otherwise html-to-image
      // refetches/re-encodes them per frame — the single biggest snapshot cost).
      const fontEmbedCSS = await getFontEmbedCSS(slideRef.current ?? document.body).catch(() => undefined);
      const W = 720, H = 1280, SEG = 2200, STEP_US = 66_667; // realtime fallback: 15fps slots
      const VSTEP_MS = 1000 / 30, VSTEP_US = 33_333; // virtual-time capture: 30fps steps
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("no 2d context");

      const drawFrame = (snap: HTMLCanvasElement, tsUs: number) => {
        ctx.drawImage(snap, 0, 0, W, H);
        if (slides.length <= 1) return;
        const idx = Math.min(slides.length - 1, Math.floor(tsUs / (SEG * 1000)));
        const frac = Math.min(1, (tsUs % (SEG * 1000)) / (SEG * 1000));
        const pad = 44, y = 30, h = 8, gap = 12;
        const segW = (W - pad * 2 - gap * (slides.length - 1)) / slides.length;
        slides.forEach((_, i) => {
          const x = pad + i * (segW + gap);
          const f = i < idx ? 1 : i > idx ? 0 : frac;
          ctx.fillStyle = "rgba(255,255,255,0.35)";
          ctx.beginPath(); ctx.roundRect(x, y, segW, h, h / 2); ctx.fill();
          if (f > 0) {
            ctx.fillStyle = "#ffffff";
            ctx.beginPath(); ctx.roundRect(x, y, Math.max(h, segW * f), h, h / 2); ctx.fill();
          }
        });
      };

      const playAndSnap = async (
        onSnap: (snap: HTMLCanvasElement, tsUs: number, intervalUs: number) => Promise<void>,
        mode: "virtual" | "realtime",
      ) => {
        const snapW = mode === "virtual" ? 720 : 480;
        const snapNode = async () => {
          const node = captureRef.current;
          if (!node) throw new Error("capture node missing");
          return toCanvas(node, { pixelRatio: snapW / node.clientWidth, cacheBust: false, fontEmbedCSS, style: { margin: "0", borderRadius: "0", boxShadow: "none" } });
        };
        if (mode === "virtual") MotionGlobalConfig.useManualTiming = true;
        try {
          if (mode === "virtual") {
            // Deterministic stepping: Motion's clock only advances via our
            // processFrame calls, so snapshot cost affects generation time,
            // never smoothness. Each slide starts at its segment base time.
            const framesPerSeg = Math.round(SEG / VSTEP_MS);
            for (let i = 0; i < slides.length; i++) {
              setVideoBusy({ phase: "preparing", done: i, total: slides.length });
              processFrame(i * SEG);
              setCaptureIndex(i);
              await sleep(30); // let React mount the slide at virtual t=base
              for (let k = 0; k < framesPerSeg; k++) {
                processFrame(i * SEG + k * VSTEP_MS);
                await sleep(0); // flush React state (e.g. count-up text) for this tick
                await onSnap(await snapNode(), (i * framesPerSeg + k) * VSTEP_US, VSTEP_US);
                if (k % 15 === 0) setVideoBusy({ phase: "recording", pct: Math.round(((i * framesPerSeg + k) / (slides.length * framesPerSeg)) * 100) });
              }
              setVideoBusy({ phase: "recording", pct: Math.round(((i + 1) / slides.length) * 100) });
            }
          } else {
            // Realtime fallback (MediaRecorder): quantized slots, duplicates dropped.
            let lastSlot = -1;
            for (let i = 0; i < slides.length; i++) {
              setVideoBusy({ phase: "preparing", done: i, total: slides.length });
              setCaptureIndex(i);
              await sleep(60);
              const segStart = performance.now();
              while (performance.now() - segStart < SEG) {
                const snap = await snapNode();
                const slot = Math.floor((i * SEG + (performance.now() - segStart)) / (STEP_US / 1000));
                if (slot <= lastSlot) continue;
                lastSlot = slot;
                await onSnap(snap, slot * STEP_US, STEP_US);
              }
              setVideoBusy({ phase: "recording", pct: Math.round(((i + 1) / slides.length) * 100) });
            }
          }
        } finally {
          if (mode === "virtual") MotionGlobalConfig.useManualTiming = false;
        }
      };

      const recordWebCodecs = async (): Promise<{ blob: Blob; ext: string } | null> => {
        if (typeof VideoEncoder === "undefined" || typeof VideoFrame === "undefined") return null;
        let config: VideoEncoderConfig | null = null;
        for (const codec of ["avc1.640033", "avc1.64002a", "avc1.4d002a", "avc1.42001f"]) {
          // No latencyMode:"realtime" — it may drop frames under load. Quality
          // mode + a deep encode queue lets capture run at snapshot speed.
          for (const extra of [{ hardwareAcceleration: "prefer-hardware" as const }, {}]) {
            try {
              const want = { codec, width: W, height: H, bitrate: 6_000_000, framerate: 30, ...extra };
              const s = await VideoEncoder.isConfigSupported(want);
              if (s.supported) { config = { ...(s.config ?? want), avc: { format: "annexb" } }; break; }
            } catch { /* try next */ }
          }
          if (config) break;
        }
        if (!config) return null;

        const { Muxer, ArrayBufferTarget } = await import("mp4-muxer");
        const target = new ArrayBufferTarget();
        const muxer = new Muxer({ target, video: { codec: "avc", width: W, height: H }, fastStart: "in-memory", firstTimestampBehavior: "offset" });
        let encErr: unknown = null;
        const encoder = new VideoEncoder({
          output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
          error: (e) => { encErr = e; },
        });
        encoder.configure(config);
        let frameCount = 0;
        try {
          await playAndSnap(async (snap, tsUs, intervalUs) => {
            if (encErr) throw encErr;
            drawFrame(snap, tsUs);
            const frame = new VideoFrame(canvas, { timestamp: tsUs, duration: intervalUs });
            encoder.encode(frame, { keyFrame: frameCount % 90 === 0 });
            frameCount++;
            frame.close();
            while (encoder.encodeQueueSize > 24) await sleep(30);
          }, "virtual");
          await encoder.flush();
        } catch (e) {
          try { encoder.close(); } catch { /* already closed */ }
          throw e;
        }
        encoder.close();
        if (encErr) throw encErr;
        muxer.finalize();
        return { blob: new Blob([target.buffer], { type: "video/mp4" }), ext: "mp4" };
      };

      const recordMediaRecorder = async (): Promise<{ blob: Blob; ext: string }> => {
        if (typeof canvas.captureStream !== "function" || typeof MediaRecorder === "undefined") throw new Error("canvas recording unsupported");
        const mime = ["video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find((m) => MediaRecorder.isTypeSupported(m));
        if (!mime) throw new Error("no supported video mime type");
        ctx.fillStyle = "#d70f64";
        ctx.fillRect(0, 0, W, H);
        const recorder = new MediaRecorder(canvas.captureStream(15), { mimeType: mime, videoBitsPerSecond: 4_000_000 });
        const chunks: Blob[] = [];
        const stopped = new Promise<void>((r) => { recorder.onstop = () => r(); });
        recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
        recorder.start(200);
        try {
          await playAndSnap(async (snap, tsUs) => drawFrame(snap, tsUs), "realtime");
        } finally {
          recorder.stop();
        }
        await stopped;
        return { blob: new Blob(chunks, { type: mime }), ext: mime.includes("mp4") ? "mp4" : "webm" };
      };

      let result: { blob: Blob; ext: string } | null = null;
      try {
        result = await recordWebCodecs();
      } catch {
        result = null; // fall through to MediaRecorder with a fresh capture pass
      }
      if (!result) result = await recordMediaRecorder();

      const url = URL.createObjectURL(result.blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${exportName}.${result.ext}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch {
      setVideoFailed(true);
    } finally {
      setCaptureIndex(null);
      setVideoBusy(null);
      setPaused(false);
    }
  }, [exportName, slides, videoBusy]);
  const slide = slides[index]!;
  const captureSlide = captureIndex !== null ? slides[captureIndex] : undefined;
  const progress = isLast ? 1 : Math.min(1, elapsed / DURATION);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-5 px-4 py-6">
      {header}
      <div
        ref={slideRef}
        className={`grain relative isolate aspect-[9/16] w-full max-w-[26.25rem] select-none overflow-hidden rounded-[2rem] shadow-[0_40px_120px_-30px_rgba(215,15,100,0.55)] transition-colors duration-700 ${slide.bg} ${slide.fg}`}
        onPointerDown={() => setPaused(true)}
        onPointerUp={() => setPaused(false)}
        onPointerLeave={() => setPaused(false)}
      >
        <div className="fw-progress absolute inset-x-4 top-4 z-20 flex gap-1.5">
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

        <button aria-label="Previous slide" className="fw-nav absolute inset-y-0 left-0 z-30 w-1/3 cursor-w-resize" onClick={() => go(-1)} />
        <button aria-label="Next slide" className="fw-nav absolute inset-y-0 right-0 z-30 w-2/3 cursor-e-resize" onClick={() => go(1)} />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <p className="text-xs text-cream/50">
          {import.meta.env.MODE === "personal-preview" && "20-order sample · "}Slide {index + 1} of {slides.length} · tap or ← → · hold to pause
        </p>
        {exportable && (
          <button
            onClick={() => void exportPng()}
            disabled={exporting || !!videoBusy}
            className="rounded-full bg-cream/10 px-3 py-1.5 text-xs font-bold text-cream transition hover:bg-cream/20 active:scale-95 disabled:opacity-50"
          >
            {exportFailed ? exportFailedLabel : exporting ? "…" : exportLabel}
          </button>
        )}
        {exportable && (
          <button
            onClick={() => void exportVideo()}
            disabled={exporting || !!videoBusy}
            className="rounded-full bg-lime px-3 py-1.5 text-xs font-bold text-ink transition hover:brightness-95 active:scale-95 disabled:opacity-50"
          >
            {videoFailed
              ? videoFailedLabel
              : videoBusy?.phase === "preparing"
                ? `Recording slide ${videoBusy.done + 1}/${videoBusy.total}…`
                : videoBusy?.phase === "recording"
                  ? `Recording ${videoBusy.pct}%`
                  : videoLabel}
          </button>
        )}
      </div>
      {footer}
      {captureSlide && (
        <div aria-hidden className="pointer-events-none fixed left-[-10000px] top-0">
          {/* No .grain here: its full-slide blend mode makes every snapshot rasterization expensive. */}
          <div key={captureIndex} ref={captureRef} className={`relative isolate aspect-[9/16] w-[420px] overflow-hidden ${captureSlide.bg} ${captureSlide.fg}`}>
            <div className="absolute inset-0 flex flex-col px-7 pb-8 pt-14">{captureSlide.render()}</div>
          </div>
        </div>
      )}
    </div>
  );
}
