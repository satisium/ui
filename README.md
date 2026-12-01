# Satisium UI

A high-end animated component library for React and Next.js. Built with Tailwind CSS v4, GSAP, Motion, Three.js, and Radix UI. Components are distributed via the shadcn CLI — install exactly what you need with zero runtime lock-in.

Current releases are published on [GitHub Releases](https://github.com/satisium/ui/releases) (`package.json` `1.1.0`). APIs may evolve across minor releases.

## Install a component

```bash
npx shadcn@latest add https://ui.satisium.com/r/<component-name>.json
```

The CLI copies the component source into your project, auto-installs missing dependencies, and leaves you in full control of the code.

Browse and preview all components at [ui.satisium.com](https://ui.satisium.com).

## Quick start

```bash
git clone https://github.com/satisium/ui.git
cd ui
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to explore the docs site.

## Tech stack

- Next.js 16 with App Router
- React 19
- Tailwind CSS v4
- GSAP and @gsap/react
- Motion
- Three.js and React Three Fiber
- Radix UI
- shadcn/ui
- Fumadocs
- Changesets
- pnpm

## Prerequisites

To use Satisium UI components in your project:

- Node.js 20 or higher
- Next.js 16 or later with App Router
- Tailwind CSS v4 configured
- shadcn/ui initialized (`npx shadcn@latest init`)

## Community & Support

Join the Satisium HQ Discord to get help, showcase your projects, and talk design engineering with the founder and the community.

[💬 Join the Satisium Discord](https://discord.gg/xQ5cPHmT7)

For bug reports and feature requests, please use [GitHub Issues](https://github.com/satisium/ui/issues). For security vulnerabilities, please follow [SECURITY.md](./SECURITY.md) — email **satisiumhq@gmail.com** or DM the Founder on Discord (do not open a public issue).

## Contributing

Contributions are welcome. Before opening a PR, please read:

- [CONTRIBUTING.md](./CONTRIBUTING.md) — setup instructions, the component pipeline, and PR checklist

### Contributor setup

```bash
git clone https://github.com/satisium/ui.git
cd ui
pnpm install
pnpm dev
```

## License

MIT — see [LICENSE](./LICENSE) for details.
