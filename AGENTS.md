# AGENTS.md — Satisium UI

## Role
- **Product:** Satisium UI (`ui.satisium.com`) — Animated component library & shadcn-compatible registry (`public/r/*.json`).
- **Architecture:** Gear 1 Static Export (`output: "export"` in `next.config.mjs`) deployed to Cloudflare Pages (`out/`), Node.js 22 (`.nvmrc`), `pnpm@10.12.4`.

## Commands
- `pnpm install` — Install dependencies.
- `pnpm lint && pnpm typecheck && pnpm knip && pnpm test && pnpm build && pnpm doctor:invariants` — Full CI verification (Zero-Key Boot compatible).
- `node scripts/gen-headers.mjs` — Regenerate `public/_headers` from `lib/csp.mjs`.
- `pnpm registry:public` — Rebuild `public/r/*.json` registry files.
- `node scripts/build-llms.mjs` — Rebuild `public/llms.txt` and `public/llms-full.txt`.

## Repo Boundaries
- Never commit secrets or `.env.local`; keep Zero-Key Boot intact.
- All preview/demo media assets live on `https://assets.satisium.com/ui/` (`previews/` and `demos/`).
- Always wrap live component previews in `<PreviewErrorBoundary>`.
- Keep PostHog & GA4 Consent Mode v2 gated on explicit user consent and production environment checks.

## Org Git & Release Rule
- Branch off `main` (`feat/`, `fix/`, `chore/`, `docs/`, `refactor/`). Never commit or push directly to `main`.
- Use Conventional PR titles (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `!:`), squash-only merges (`PR_TITLE`, blank body), and automatic branch deletion.
- Releases use build-injected SemVer only: `deploy-pages.yml@v1` computes SemVer from merged PR titles and seals GitHub Releases after Cloudflare Direct Upload (never add manual release/changelog tools).

## AI Session & Issue-Linkage Protocol

- **PR Issue Linkage (CI-enforced):** Every PR body must include `Closes #N`, `Fixes #N`, or `Refs #N` (or apply the `no-issue` label for standalone maintenance).
- **Model / Effort Gate:** Before each new slice, recommend switching thinking effort (`Low` for git/docs/verification, `Medium` for bounded refactors, `High` for architecture/debugging).
- **Session Receipt:** After merging a slice, print a 5-line receipt: Merged PR, Key Changes, Verification, Next Step, and Recommended Effort.
