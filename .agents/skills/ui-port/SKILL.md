---
name: ui-port
description: Always activate when pasting or adapting external UI components (shadcn/ui, Base UI, Magic UI, Origin UI, Aceternity UI) into this repository.
---

When porting external UI components into this repository (built on `@base-ui/react` `render` prop + `@hugeicons/react`):

1. Read `.agents/rules/design.md` and inspect the active Manifests (lines 1-20 of each `src/styles/*/*.generated.css` and `src/styles/typeset.css`).
2. **Color:** replace raw color literals, default Tailwind palettes, opaque `white`/`black`, slash-opacity modifiers, and `dark:*` overrides with semantic tokens from `color.generated.css` (stepping nested surfaces via `muted`/`secondary` when `card` matches `background`).
3. **Typography:** replace raw sizing, leading, tracking, `font-mono`, and `uppercase` utilities with semantic HTML tags or registered `data-type-role` tokens from `type.generated.css` (preserving `tabular-nums` on numeric readouts).
4. **Motion:** replace `transition-all`, raw timing/easing utilities, layout CSS transitions, and magic spring literals with `.motion-*` classes, `data-motion-adapter`, or imports from `motion.generated.ts` / `@/lib/motion`.
5. **Surface:** replace arbitrary radius/shadow/spacing/z-index brackets, disabled `shadow-*`, `backdrop-blur-*`, `dark:drop-shadow-none`, unannotated borders, and pill `rounded-full` buttons with derived `rounded-*` squircles, `.surface-drop-*`, `.surface-glass-*`, `.surface-z-*`, and tonal stepping.
6. Run `node scripts/check-design-contract.mjs` and `pnpm verify:surface` in a loop until all errors are resolved.
