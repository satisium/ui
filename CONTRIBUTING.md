# Contributing to Satisium UI

Thank you for contributing to Satisium UI (`ui.satisium.com`).

## Local Setup

```bash
git clone https://github.com/satisium/ui.git
cd ui
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to explore the docs and live component previews.

## Verification

Run the full CI suite before opening a PR (Zero-Key Boot compatible):

```bash
pnpm lint && pnpm typecheck && pnpm knip && pnpm test && pnpm build && pnpm doctor:invariants
```

- `node scripts/gen-headers.mjs` — Regenerate `public/_headers` from `lib/csp.mjs`.
- `pnpm registry:public` — Rebuild `public/r/*.json` registry files.
- `node scripts/build-llms.mjs` — Rebuild `public/llms.txt` and `public/llms-full.txt`.

## Organization PR & Release Rules

Branching, Conventional PR titles, squash merges, and automated SemVer releases follow the org guide:

- [Satisium Organization Contributing Guide](https://github.com/satisium/.github/blob/main/CONTRIBUTING.md)
