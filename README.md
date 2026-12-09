# Panda Wrapped (unofficial)

Spotify-Wrapped-style recap of your Foodpanda Myanmar orders. A Chrome/Edge MV3 extension
fetches your order history from inside foodpanda.com.mm, strips personal data, and plays an
animated slide deck — all locally in your browser.

- Spec: `docs/specs/2026-12-07-foodpanda-wrapped-design.md`
- Plan: `docs/plans/2026-12-07-foodpanda-wrapped-plan.md`

## Layout

npm-workspaces monorepo (not pnpm):

| Path              | What                                                   |
|-------------------|--------------------------------------------------------|
| `packages/core`   | Pure TS: sanitize, stats, fetcher, format (Vitest)     |
| `packages/ui`     | Shared Tailwind v4 design tokens (`tokens.css`)        |
| `packages/slides` | Shared Wrapped slide deck (English) + count-up hook    |
| `apps/extension`  | MV3 extension (Vite + React + Tailwind + Motion)       |
| `apps/site`       | Landing page (Next.js, Myanmar-primary copy + demo)    |

## Commands

```bash
npm install
npm test             # core unit tests
npm run build:ext    # -> apps/extension/dist  (chrome://extensions → Load unpacked)
npm run dev:ext      # rebuild wrapped/background on change
npm run dev:site     # landing page at http://localhost:3000
npm run build:site
npm run typecheck    # core + extension (site has no typecheck script)
npm run package:ext  # build + zip into apps/extension/release (gitignored)
```
