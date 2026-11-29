# Satisium UI — Agent Instructions

## Overview
- **Product:** Satisium UI (`ui.satisium.com`) — Animated component library & shadcn-compatible registry (`public/r/*.json`).
- **Architecture:** Gear 1 Static Export (`output: "export"` in `next.config.mjs`) deployed to Cloudflare Pages (`out/`).
- **Package Manager:** `pnpm` (Node.js 22 via `.nvmrc`).

## Key Commands
- `pnpm install` — Install dependencies.
- `node scripts/gen-headers.mjs` — Regenerate `public/_headers` from `lib/csp.mjs`.
- `pnpm registry:public` — Rebuild `public/r/*.json` registry files.
- `node scripts/build-llms.mjs` — Rebuild `public/llms.txt` and `public/llms-full.txt`.
- `pnpm lint && pnpm typecheck && pnpm build` — Full local verification (Zero-Key Boot compatible).

## Guardrails
- Never commit secrets or `.env.local`.
- All preview/demo media assets live on `https://assets.satisium.com/ui/` (`previews/` and `demos/`).
- Always wrap live component previews in `<PreviewErrorBoundary>`.
- Analytics (PostHog & GA4 Consent Mode v2) must remain gated on explicit user consent and production environment checks.
