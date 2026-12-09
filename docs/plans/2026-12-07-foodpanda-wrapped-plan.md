# Foodpanda Wrapped Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** MV3 Chrome extension that fetches a Foodpanda Myanmar user's order history from inside the Foodpanda page, strips PII, and plays a bold animated Wrapped slide deck; plus a Next.js landing page.

**Architecture:** npm-workspaces monorepo. `packages/core` holds pure TypeScript logic (sanitize, stats, fetcher) with Vitest tests and no DOM/chrome deps. `apps/extension` (Vite + React + Tailwind v4 + Motion, built with `@crxjs/vite-plugin`) wires core into a content script, background worker, and `wrapped.html`. `apps/site` (Next.js App Router, static export) is the landing page. `packages/ui` holds shared design tokens, i18n strings, and slide components.

**Tech Stack:** Node 26, npm workspaces, TypeScript 5, Vite 8, Vitest 4, React 19, Tailwind 4, Motion 12, @crxjs/vite-plugin, Next.js 16, html-to-image.

**Spec:** `docs/specs/2026-12-07-foodpanda-wrapped-design.md`

---

## File Map

```
package.json                     workspaces root, scripts: test, build, dev:ext, dev:site
tsconfig.base.json               shared strict TS config
packages/core/
  package.json, tsconfig.json, vitest.config.ts
  src/types.ts                   RawOrder (partial API shape), Order, WrappedData
  src/sanitize.ts                sanitizeOrder(raw) -> Order | null; sanitizePage(json) -> {orders,totalCount}
  src/stats.ts                   filterByYear, availableYears, computeStats
  src/fetcher.ts                 fetchAllOrders({fetchPage, limit, delay, onProgress})
  src/format.ts                  formatMMK, hourLabel, weekdayName
  src/index.ts                   re-exports
  test/fixtures/sample-page.json PII-scrubbed real response (2–3 orders)
  test/*.test.ts
packages/ui/
  src/tokens.css                 Tailwind v4 @theme: colors, fonts, radii
  src/i18n/en.ts, my.ts, index.ts
  src/slides/*.tsx               slide components (shared by extension + site demo)
apps/extension/
  manifest.config.ts             MV3 manifest via crxjs defineManifest
  vite.config.ts
  src/content/main.tsx           floating button + progress overlay (shadow DOM)
  src/content/api.ts             fetchPage implementation (fetch + auth fallback)
  src/background/index.ts        action click -> message content; OPEN_WRAPPED -> tabs.create
  src/wrapped/index.html, main.tsx, App.tsx, Deck.tsx, share.ts, storage.ts
apps/site/                       Next.js landing page
```

---

## Phase 0 — Scaffold (starter)

### Task 0.1: Workspace root
- [ ] Create `package.json` with `"private": true`, `"workspaces": ["packages/*","apps/*"]`, scripts `test` (`npm run test -w @fw/core`), `dev:ext`, `build:ext`, `dev:site`, `build:site`.
- [ ] Create `tsconfig.base.json` (strict, `moduleResolution: "bundler"`, `target: ES2022`, `jsx: react-jsx`).
- [ ] `.gitignore` (node_modules, dist, .next, out, *.local, .env*).
- [ ] Commit: `chore: scaffold workspace root`.

### Task 0.2: `packages/core` skeleton with Vitest
- [ ] `packages/core/package.json` name `@fw/core`, `"type": "module"`, `"main": "src/index.ts"`, script `test: vitest run`.
- [ ] Smoke test `test/smoke.test.ts` → `expect(1).toBe(1)`; run `npm test`; PASS.
- [ ] Commit: `chore: add core package with vitest`.

### Task 0.3: `apps/extension` skeleton
- [ ] Vite + React + Tailwind v4 + crxjs. Manifest per spec §10. Placeholder content script that logs and injects a pink button; placeholder `wrapped.html` with "Hello Wrapped".
- [ ] `npm run build:ext` produces `apps/extension/dist` loadable via chrome://extensions → Load unpacked.
- [ ] Commit: `chore: scaffold MV3 extension`.

### Task 0.4: `apps/site` skeleton
- [ ] `create-next-app` (TS, Tailwind, App Router, no src dir) into `apps/site`; set `output: "export"`.
- [ ] `npm run build:site` succeeds.
- [ ] Commit: `chore: scaffold Next.js landing site`.

### Task 0.5: `packages/ui` skeleton
- [ ] `tokens.css` with `@theme` colors (`--color-panda: #D70F64`, accents), font vars; import in both apps.
- [ ] Commit: `chore: add shared ui package`.

---

## Phase 1 — Core logic (TDD, `packages/core`)

### Task 1.1: Types + fixture
- [x] `src/types.ts`:
```ts
export type Order = {
  code: string; orderedAt: string; total: number; subtotal: number;
  deliveryFee: number; serviceFee: number; riderTip: number; voucherAmount: number;
  expedition: string; canceled: boolean;
  vendor: { code: string; name: string; logo?: string; vertical?: string };
  items: { name: string; quantity: number; totalPrice: number }[];
};
export type WrappedData = { schemaVersion: 1; fetchedAt: string; country: "mm"; currency: "MMK"; orders: Order[] };
```
- [x] `test/fixtures/sample-page.json`: 3 orders from the real sample, with `delivery_address`, `order_address`, lat/lng replaced by fake values (sanitize test proves they're dropped). Include one with non-null `voucher`.

### Task 1.2: `sanitize.ts`
- [x] Write failing tests:
  - maps real fixture order → exact `Order` (KFC, 16950, items Nestea Lemon ×1 4600 …)
  - output JSON contains no `address`, `latitude`, `longitude`, `payment` keys/values
  - missing `order_code` → `null`; bad `ordered_at` → `null`
  - missing numbers → 0; missing `order_products` → `[]`
  - `sanitizePage` parses `total_count: "21"` → 21; missing `data.items` → `[]`
- [x] Run → FAIL. Implement with `num(v) = Number.isFinite(+v) ? +v : 0`, date regex `^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$`. Voucher amount: first finite of `voucher.value`, `voucher.amount`, `voucher.discount`, else 0.
- [x] Run → PASS. Commit `feat(core): sanitize order history`.

### Task 1.3: `stats.ts`
- [x] Failing tests with hand-built orders:
  - `availableYears` → distinct years desc
  - `filterByYear(orders, 2026)` and `"all"`; cancelled excluded
  - totals, avg (rounded), first/latest by `orderedAt`
  - top restaurants by count, tie → spend; limited to 5
  - top dishes by summed quantity, case/whitespace-insensitive merge, keeps first-seen display name
  - peak hour / weekday (parse wall clock manually; weekday via `new Date(Date.UTC(y,m-1,d)).getUTCDay()`), busiest month
  - persona buckets per spec §7 (22–4 wraps midnight)
  - fees: sum delivery/service/tip/voucher
  - empty input → zeros/nulls, no throw
- [x] Implement `computeStats(orders): Stats`. PASS. Commit `feat(core): wrapped stats`.

### Task 1.4: `fetcher.ts`
- [x] Signature:
```ts
type PageResult = { items: unknown[]; totalCount: number };
type FetchPage = (offset: number, limit: number) => Promise<PageResult>;
class FetchError extends Error { constructor(public kind: "AUTH_REQUIRED"|"RATE_LIMITED"|"SERVER"|"NETWORK", public status?: number) }
fetchAllOrders(opts: { fetchPage: FetchPage; limit?: number; delayMs?: () => number; sleep?: (ms:number)=>Promise<void>; maxPages?: number; maxRetries?: number; onProgress?: (p:{fetched:number,total:number,page:number})=>void }): Promise<Order[]>
```
- [x] Failing tests (fake `fetchPage`, `sleep` = no-op):
  - 45 orders / limit 20 → 3 calls, 45 orders
  - stops at `total_count` even if API keeps returning full pages
  - empty page stops; short page stops
  - duplicate page (offset clamp) stops, no dupes in output
  - 200 page cap
  - `RATE_LIMITED` retried up to 3 then throws with `partial` orders attached
  - `AUTH_REQUIRED` throws immediately
  - `onProgress` called per page
- [x] Implement. PASS. Commit `feat(core): paginated fetcher`.

### Task 1.5: `format.ts`
- [x] Tests + impl: `formatMMK(16950,"en")` → `"16,950 Ks"`; `"my"` → Burmese digits `"၁၆,၉၅၀ ကျပ်"`; hour labels (`15` → `"3 PM"`).
- [x] Commit `feat(core): formatting helpers`.

---

## Phase 2 — Extension plumbing

### Task 2.1: `content/api.ts` fetchPage
- [x] `fetch(url, {credentials:"include", headers:{accept:"application/json"}})`. Map 401/403 → `AUTH_REQUIRED`, 429 → `RATE_LIMITED`, 5xx → `SERVER`.
- [x] Auth fallback (pending header confirmation): on 401, read token from `document.cookie` `token=` or `localStorage` keys matching /token/i, retry with `Authorization: Bearer`. Isolate in `getAuthHeaders()`.
  - **Implemented:** the real request uses `Authorization: Bearer <JWT>` + `X-FP-API-KEY: volo` (cookies alone are not enough). `api.ts#findToken()` scans cookies + web storage for a non-expired JWT with `API_CUSTOMER` scope.
- [x] `language_id` from page `<html lang>` (en → 1, my → 3). Tokens without a finite `exp` are rejected.
- [ ] Manual verify on real account. Commit.

### Task 2.2: Content UI
- [x] Shadow-DOM mounted React: floating pill "Get my Wrapped" (bottom-right), overlay with progress bar + count, error states (login required, rate limited, network), success → `chrome.runtime.sendMessage({type:"OPEN_WRAPPED"})`.
- [x] Sanitize per page; save `WrappedData` to `chrome.storage.local` key `wrapped`.
- [x] Listen for `{type:"START"}` from background.

### Task 2.3: Background
- [x] `action.onClicked`: if active tab is foodpanda.com.mm → send START; else open `https://www.foodpanda.com.mm/` in new tab.
- [x] `OPEN_WRAPPED` → `chrome.tabs.create({url: chrome.runtime.getURL("src/wrapped/index.html")})`. (Note: `tabs.create` does not require `tabs` permission.)

---

## Phase 3 — Wrapped deck (design-heavy; use frontend design skill)

### Task 3.1: Deck engine
- [x] Story progress bar, tap left/right halves, ←/→, hold-to-pause, auto-advance 6s, Motion `AnimatePresence` transitions, count-up hook.
### Task 3.2 ✅: Slides 1–7 per spec §8 with per-slide gradient palettes.
### Task 3.3 ✅: Year picker, empty state. (EN/MY slide localization and Export/Import/Clear JSON were built then deliberately removed — slides are English-only; see Task 3.6. Re-fetching overwrites saved data; removing the extension deletes it.)
### Task 3.4 ✅: Fonts — bundle display font + Noto Sans Myanmar locally.
### Task 3.5 ✅: PNG export via `html-to-image` at 1080×1920 (progress/nav stripped); logos pre-fetched to data URLs, fallback initials.
### Task 3.6 ✅: Whole-deck animated video download — each slide plays its entrance animations off-screen (2.4s/slide) while the DOM is snapshotted onto a 720×1280 canvas. Primary capture is deterministic: `MotionGlobalConfig.useManualTiming` + `processFrame` step Motion's clock in fixed 33ms virtual increments (snapshot cost affects generation time, never smoothness); fonts embedded once via `fontEmbedCSS`, no grain blend layer. Earlier realtime versions (1080p→720p→540p) all lagged because snapshot rasterization blocks the main thread the animations run on. MediaRecorder fallback keeps realtime quantized capture; story progress bars redrawn per snapshot. Encoding: WebCodecs H.264 + `mp4-muxer` produces `.mp4`; falls back to `MediaRecorder` (MP4 where supported, else WebM) when WebCodecs/AVC is unavailable.

## Phase 4 — Landing site
### Task 4.1 ✅ (mostly): Hero with live demo deck (shared English slides with mock data; page copy itself is Myanmar), steps, privacy, FAQ/support, CTA, "unofficial" notice.
### Task 4.2: Static export + Vercel deploy. (Check `next.config.ts` output setting before deploying.)

## Phase 5 — Release
### Task 5.1: Icons, store screenshots, privacy policy page, Chrome Web Store listing.
