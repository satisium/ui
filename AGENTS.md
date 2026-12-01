# Satisium UI — Agent Instructions

## Overview
- **Product:** Satisium UI (`ui.satisium.com`) — Animated component library & shadcn-compatible registry (`public/r/*.json`).
- **Architecture:** Gear 1 Static Export (`output: "export"` in `next.config.mjs`) deployed to Cloudflare Pages (`out/`).
- **Package Manager:** `pnpm` (Node.js 22 via `.nvmrc`).

## Key Commands
- `pnpm install` — Install dependencies.
- `pnpm lint && pnpm typecheck && pnpm knip && pnpm test && pnpm build && pnpm doctor:invariants` — Full CI verification (Zero-Key Boot compatible).
- `node scripts/gen-headers.mjs` — Regenerate `public/_headers` from `lib/csp.mjs`.
- `pnpm registry:public` — Rebuild `public/r/*.json` registry files.
- `node scripts/build-llms.mjs` — Rebuild `public/llms.txt` and `public/llms-full.txt`.

## Guardrails
- Never commit secrets or `.env.local`.
- All preview/demo media assets live on `https://assets.satisium.com/ui/` (`previews/` and `demos/`).
- Always wrap live component previews in `<PreviewErrorBoundary>`.
- Analytics (PostHog & GA4 Consent Mode v2) must remain gated on explicit user consent and production environment checks.

## Git & Release Protocol

- **Branches:** `<type>/<kebab-case-slug>` (`feat/`, `fix/`, `chore/`, `docs/`, `refactor/`). Never commit or push directly to `main`.
- **PR Titles:** Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `!:`), validated by CI.
- **Merges:** Squash-only merges (`PR_TITLE`, blank commit body) with automatic branch deletion.
- **Releases:** Atomic build-injected SemVer via `satisium/.github` `deploy-pages.yml@v1` (`NEXT_PUBLIC_APP_VERSION` injected before `pnpm build`; GitHub Release sealed only after Cloudflare Direct Upload succeeds).
