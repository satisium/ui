---
trigger: always_on
description: "Compact non-negotiable UI grammar kernel loaded every turn."
---

# Satisium UI Grammar Kernel

- Read the 5 skills (`design-contract`, `color`, `typography`, `motion`, `surface`) under `.agents/skills/` **before** editing any `*.tsx`, `*.jsx`, or `*.css` file (enforced by `PreToolUse` hook).
- Never hand-edit compiled `*.generated.*` or `*.contract.json` files; edit `design-system/*.config.ts` and recompile.
- **Primitives:** `@base-ui/react` (`render` prop, never `asChild`) and `@hugeicons/react`. Never use raw `<select>` in app UI; use `@/components/ui/select`.
- **Colors:** Semantic tokens only (`bg-background`, `bg-card`, `bg-muted`, `bg-secondary`, `bg-primary`). Primary CTAs/active tabs use `bg-primary text-primary-foreground` (never `bg-foreground text-background`). Never nest equal-luminance `bg-background` ↔ `bg-card` on hover; step via `muted` or `secondary`.
- **Brand accent:** Reserve `brand` tokens strictly for brand marks/logos — never generic links or controls.
- **Surfaces & layers:** Never apply `rounded-full` on `<Button>`, `<Badge>`, `<Card>`, or button-styled `<Link>` (true circles/dots/spinners only). Never use raw `z-10..50` outside `components/ui/**`; use `.surface-z-*`. Avoid arbitrary layout/sizing brackets (`h-[...]`, `max-w-[...]`) without `// surface-engine-ignore: <reason>`.
- **Typography:** Normal-case UI chrome (no `uppercase`), `tabular-nums` on metrics/telemetry, bare semantic tags or `data-type-role`. Quarantine Markdown in `.typeset` (`data-type-resume` for embedded widgets).
- **Motion:** Silence is default; compositor properties only; wrap apps using `motion` in `<MotionConfig reducedMotion="user">`.
- **Verify:** Run `node scripts/check-design-contract.mjs --changed` (enforced by `Stop` hook on dirty UI files).
