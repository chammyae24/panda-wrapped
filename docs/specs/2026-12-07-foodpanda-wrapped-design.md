# Foodpanda Wrapped — Design Spec

Date: 2026-12-07
Status: Draft (awaiting user review)

## 1. Goal

A privacy-first "Spotify Wrapped" for Foodpanda Myanmar. A Chrome/Edge MV3 extension
fetches the logged-in user's order history from Foodpanda's own API, strips personal
data, and plays a bold, animated, shareable slide deck — entirely in the browser.
A Next.js landing page explains the product and links to the Chrome Web Store.

Users never open DevTools or the console.

## 2. User flow

1. User lands on the website → sees 3 steps → installs extension.
2. User logs in at `foodpanda.com.mm` (desktop browser).
3. User clicks **"Get my Wrapped"** — floating button injected on Foodpanda pages, or the
   toolbar icon.
4. In-page overlay shows progress: `Fetched 40 / 213 orders…`.
5. When done, the extension opens `wrapped.html` in a new tab → slide deck plays.
6. User can switch year, toggle EN/MY, download slides as PNG, export/clear data.

## 3. Repo layout (pnpm workspace)

```
packages/
  core/          pure TS: types, sanitize, stats, fetcher (no DOM/chrome APIs) + Vitest
  ui/            shared React components, Tailwind preset, design tokens, i18n strings
apps/
  extension/     Vite + React + Tailwind + Motion, MV3
    manifest.json
    src/content/       floating button, progress overlay (shadow DOM), runs fetcher
    src/background/    toolbar click → message content script; open wrapped.html
    src/wrapped/       slide deck app (wrapped.html)
  site/          Next.js (App Router) + Tailwind + Motion, deployed to Vercel
docs/specs/
```

Note: Next.js is used only for `apps/site`. The extension uses Vite because Next's
`_next/` output directory and inline scripts conflict with MV3 rules.

## 4. Data source (verified from real sample)

Endpoint (called from the content script on the Foodpanda origin):

```
GET https://mm.fd-api.com/api/v5/orders/order_history
    ?include=order_products,order_details&offset={N}&limit=20&language_id={id}&item_replacement=true
```

Response shape:

| Need            | Path                                              | Notes                                  |
|-----------------|---------------------------------------------------|----------------------------------------|
| Order list      | `data.items[]`                                    |                                        |
| Total           | `data.total_count`                                | **string** (`"21"`) — parse to int     |
| Unique ID       | `order_code` (e.g. `t1fr-2649-fw9g`)              | `order_id` is always `0` — don't use   |
| Timestamp       | `ordered_at.date` (`"2026-12-06 15:38:24"`)       | Local Asia/Yangon; parse as wall clock |
| Total paid      | `total_value` (int, MMK)                          |                                        |
| Breakdown       | `subtotal`, `delivery_fee`, `service_fee_total`, `rider_tip` | ints                       |
| Voucher         | `voucher` (null or object)                        | Exact shape unknown — handle defensively |
| Restaurant      | `vendor.code`, `vendor.name`, `vendor.logo`, `vendor.vertical` |                           |
| Items           | `order_products[].name`, `.quantity`, `.total_price` |                                     |
| Cancelled       | `status_flags.is_canceled`                        | Excluded from stats                    |
| Type            | `expedition_type` (`delivery` / pickup)           |                                        |

### Authentication — OPEN ITEM
Request headers from a real call are still needed. Plan: content script calls
`fetch(url, { credentials: "include" })` from the Foodpanda page origin. If that returns
401/403, fall back to reading a bearer token the page stores (cookie `token` or
localStorage) and send `Authorization: Bearer …`, plus any required custom headers
(e.g. `x-fp-api-key`, `perseus-*`) once confirmed. The fetcher takes headers as an
injected dependency so this is isolated to one function.

## 5. Fetcher (`packages/core/fetcher.ts`)

- Inputs: `fetchPage(offset, limit)` (injected), `limit = 20`, `onProgress`.
- Loop `offset += limit`. Stop when any of:
  - `seen.size >= total_count`
  - page empty, or `items.length < limit`
  - page contains zero new `order_code`s (offset clamping guard)
  - hard cap of 200 pages
- Delay 400–700 ms (jittered) between pages.
- 429 / 5xx: exponential backoff, max 3 retries, then fail with partial results kept.
- 401 / 403: stop with `AUTH_REQUIRED` error → overlay says "Please log in to Foodpanda
  and try again."
- Returns raw items; sanitize runs immediately after each page.

## 6. Sanitize (`packages/core/sanitize.ts`)

Whitelist only. Output record:

```ts
type Order = {
  code: string;
  orderedAt: string;          // "YYYY-MM-DD HH:mm:ss" local wall clock
  total: number;
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  riderTip: number;
  voucherAmount: number;      // 0 if unknown
  expedition: string;
  canceled: boolean;
  vendor: { code: string; name: string; logo?: string; vertical?: string };
  items: { name: string; quantity: number; totalPrice: number }[];
};
```

Never stored: addresses, coordinates, delivery instructions, payment details, rider info,
status history. Missing/invalid fields default safely (0, "", []); orders without a
`code` or parseable `orderedAt` are dropped.

Storage: `chrome.storage.local` as
`{ schemaVersion: 1, fetchedAt, country: "mm", currency: "MMK", orders: Order[] }`.

## 7. Stats (`packages/core/stats.ts`)

Pure functions over `Order[]` filtered by year (`number | "all"`), excluding cancelled:

- **Core:** total orders, total spend, average order value, first & latest order.
- **Top restaurants:** top 5 by order count (tie-break spend), with spend + logo.
- **Top dishes:** top 5 by summed quantity (name normalized: trim, case-insensitive key).
- **When:** peak hour (0–23), peak weekday, busiest month, persona:
  - Breakfast Club (5–10), Lunch Regular (11–14), Afternoon Snacker (15–17),
    Dinner Devotee (18–21), Night Owl (22–4) — by the bucket with most orders.
- **Fees & savings:** total delivery fees, service fees, rider tips, voucher savings.
- **Available years:** derived from data, descending, plus "All time".

## 8. Wrapped UI (`apps/extension/src/wrapped`)

Visual style: **Bold Wrapped-style** — saturated gradients anchored on Foodpanda pink
(`#D70F64`) with contrasting accent palettes per slide, huge display numerals, playful
geometric shapes, fast punchy transitions (Motion), number count-ups.

Slides:
1. Intro — "Your {year} on Foodpanda"
2. Core stats — orders, total spent, average order
3. Top restaurant reveal → top 5 list with logos
4. Top dishes — top 5
5. When you order — peak hour, weekday, busiest month, persona
6. Fees & savings
7. Summary card (shareable)

Controls: tap/click halves, ←/→ keys, story-style progress bar, pause on hold, year
picker, EN/MY toggle (persisted), Download PNG (1080×1920) per slide, Export JSON,
Clear my data. Empty state if no orders in selected year.

Fonts: a bold display face with Latin + Burmese coverage (e.g. Padauk / Noto Sans
Myanmar for MY text) bundled locally — no external font CDN from the extension.

PNG export: render the slide DOM to canvas (`html-to-image`). Vendor logos from
`images.deliveryhero.io` may taint the canvas; fetch them via the extension (host
permission) as data URLs, falling back to colored initials.

Currency format: `16,950 Ks` (EN) / Burmese numerals optional in MY mode.

## 9. Landing site (`apps/site`)

Next.js + Tailwind + Motion, same tokens/components from `packages/ui`. Sections:
hero with animated slide preview, 3-step how-it-works, privacy promise, FAQ
(desktop only, which data is read, how to delete), Chrome Web Store CTA. EN/MY.
Static export to Vercel. No analytics that touch order data.

## 10. Manifest & permissions

- `permissions`: `["storage"]`
- `host_permissions`: `https://*.foodpanda.com.mm/*`, `https://mm.fd-api.com/*`,
  `https://images.deliveryhero.io/*`, `https://foodpanda.dhmedia.io/*` (logos)
- `content_scripts`: on `https://www.foodpanda.com.mm/*`
- `action` (toolbar), `background.service_worker`
- No `webRequest`, no `tabs`, no remote code.

## 11. Privacy guarantees

- Order data is only ever sent between the user's browser and Foodpanda's own API.
- Sanitized data lives in `chrome.storage.local`; "Clear my data" wipes it.
- Shared PNGs contain no address, phone, or order codes.

## 12. Testing

- Vitest in `packages/core`: sanitize (fixture derived from the user's real sample with
  PII scrubbed), stats (crafted fixtures incl. missing/null fields, cancelled orders,
  year boundaries), fetcher (mocked `fetchPage`: normal, short page, empty page,
  duplicate-page clamp, total_count stop, 429 retry, 401 abort, page cap).
- Manual: load unpacked extension, run against real account.

## 13. Risks

- **Auth headers** unconfirmed (see §4).
- **API changes** — Foodpanda may change the response format without notice; sanitize is
  defensive and `schemaVersion` enables migration.
- **Branding/trademark** — "Foodpanda" name and pink color in an unofficial product may
  draw a Web Store rejection or takedown; consider a name like "Panda Wrapped (unofficial)"
  and a clear "not affiliated" notice.
- **Region** — v1 is Myanmar only (`mm.fd-api.com`, MMK). Other regions later.

## 14. Out of scope (v1)

Mobile app users, other Foodpanda countries, server-side anything, share links,
Firefox/Safari.
