# Satisium UI — Operations Runbook

## Architecture (Gear 1 Static Export)
- **Framework:** Next.js 16 (`output: "export"`), Fumadocs MDX, Tailwind CSS v4.
- **Hosting:** Cloudflare Pages serving the static `out/` directory.
- **Headers & CSP:** Generated at prebuild time by `scripts/gen-headers.mjs` from `lib/csp.mjs` into `public/_headers`. Preview branches (`CF_PAGES_BRANCH !== "main"`) automatically receive `X-Robots-Tag: noindex, nofollow`.

## Local Build & Verification
1. `pnpm install`
2. `node scripts/gen-headers.mjs`
3. `pnpm lint && pnpm typecheck && pnpm build`
4. Verify static output exists in `out/` (including `out/api/search`, `out/og.png`, `out/_headers`, and `out/r/*.json`).

## Cloudflare Pages Deployment
- **Build command:** `pnpm build` (runs `prebuild` -> `node scripts/gen-headers.mjs`, `node scripts/build-llms.mjs`, and `next build`).
- **Build output directory:** `out`
- **Node version:** `22` (`.nvmrc`)
- **Required environment variables (Production):**
  - `NEXT_PUBLIC_SITE_URL=https://ui.satisium.com`
  - `NEXT_PUBLIC_POSTHOG_KEY` / `NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com`
  - `NEXT_PUBLIC_GA_MEASUREMENT_ID`
  - `NEXT_PUBLIC_SPONSOR_ENABLED=false`

## Asset Workflow (`assets.satisium.com/ui/`)
- Preview videos/images: `https://assets.satisium.com/ui/previews/<component>...`
- In-demo media: `https://assets.satisium.com/ui/demos/...`
- After updating any demo or MDX asset URL, run:
  ```bash
  pnpm registry:public
  node scripts/build-llms.mjs
  ```
