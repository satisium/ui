# Satisium UI — Operations Runbook

## Architecture (Gear 1 Static Export)
- **Framework:** Next.js 16 (`output: "export"`), Fumadocs MDX, Tailwind CSS v4.
- **Hosting:** Cloudflare Pages serving the static `out/` directory via GitHub Actions Wrangler v4 Direct Upload (`.github/workflows/deploy.yml` calling `satisium/.github/.github/workflows/deploy-pages.yml@v1`).
- **Headers & CSP:** Generated at prebuild time by `scripts/gen-headers.mjs` from `lib/csp.mjs` into `public/_headers`. The reusable workflow injects `CF_PAGES_BRANCH` and `NEXT_PUBLIC_CF_PAGES_BRANCH`, so non-`main` preview branches (`CF_PAGES_BRANCH !== "main"`) automatically receive `X-Robots-Tag: noindex, nofollow`.

## Local Build & Verification
1. `pnpm install`
2. `node scripts/gen-headers.mjs`
3. `pnpm lint && pnpm typecheck && pnpm test && pnpm build`
4. Verify static output exists in `out/` (including `out/api/search`, `out/og.png`, `out/_headers`, and `out/r/*.json`).

## Cloudflare Pages Deployment
- **Deployment method:** GitHub Actions Wrangler v4 Direct Upload (`satisium/.github/.github/workflows/deploy-pages.yml@v1`), reading public config from GitHub Repo Variables (`vars.*`) and Cloudflare credentials from Repo/Org Secrets.
- **Build command:** `pnpm build` (runs `prebuild` -> `node scripts/gen-headers.mjs`, `node scripts/build-llms.mjs`, and `next build`).
- **Build output directory:** `out`
- **Node version:** `22` (`.nvmrc`)
- The reusable workflow injects `CF_PAGES: "1"`, `CF_PAGES_BRANCH`, and `NEXT_PUBLIC_CF_PAGES_BRANCH` (and `next.config.mjs` forwards `CF_PAGES_BRANCH` into `NEXT_PUBLIC_CF_PAGES_BRANCH`) so non-`main` preview deployments suppress analytics and emit `X-Robots-Tag: noindex, nofollow`.

### Environment Variables (Production vs. Preview)

| Variable | Production (`main`) | Preview (non-`main`) | Notes |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_APP_ENV` | `production` | `preview` | Suppresses PostHog & GA4 outside production. |
| `NEXT_PUBLIC_SITE_URL` | `https://ui.satisium.com` | Preview URL (or `https://ui.satisium.com`) | Canonical URL for metadata & sitemaps. |
| `NEXT_PUBLIC_POSTHOG_KEY` | Set (project key) | Unset / ignored | Gated by consent & `isProductionEnv`. |
| `NEXT_PUBLIC_POSTHOG_HOST` | `https://us.i.posthog.com` | `https://us.i.posthog.com` | Direct Gear 1 PostHog endpoint. |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Set (`G-...`) | Unset / ignored | GA4 Consent Mode v2 (`denied` by default). |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Set (optional) | Unset | Google Search Console verification tag. |
| `NEXT_PUBLIC_BING_SITE_VERIFICATION` | Set (optional) | Unset | Bing Webmaster verification tag. |
| `GIT_TOKEN` | Set (optional) | Unset | Optional GitHub token for doc last-modified dates; skipped if unset. |
| `NEXT_PUBLIC_SPONSOR_ENABLED` | `false` | `false` | Enables sidebar sponsor slot when `"true"`. |

## Asset Workflow (`assets.satisium.com/ui/`)
- Preview videos/images: `https://assets.satisium.com/ui/previews/<component>...`
- In-demo media: `https://assets.satisium.com/ui/demos/...`
- After updating any demo or MDX asset URL, run:
  ```bash
  pnpm registry:public
  node scripts/build-llms.mjs
  ```
