---
trigger: model_decision
description: "Apply whenever styling components, editing CSS, choosing colors/typography, or building animations and layouts."
---

# Design Director — Quiet Precision

> [!NOTE]
> The compact non-negotiable rules live in `.agents/rules/design-kernel.md` (`trigger: always_on`) and are enforced deterministically by `.agents/hooks.json` (`PreToolUse` + `Stop`) and `scripts/check-design-contract.mjs`.

## 1. Config-First Authority

- `design-system/*.config.ts` is the **only** source of truth for visual tokens, typography, prose, motion, and surfaces.
- Never hardcode token values in prose, skills, or components, and never hand-edit compiled files under `src/styles/` or `styles/`.
- Always read the live Contract Manifest (first 20 lines of the compiled stylesheet) or `design-system/*.config.ts` before authoring UI.

## 2. System Routing Table (Follow These Paths)

| Domain           | Source Config                     | Compiled Manifest & Sidecar                                                             | Skill                                     | Verify Gate                                                      |
| :--------------- | :-------------------------------- | :-------------------------------------------------------------------------------------- | :---------------------------------------- | :--------------------------------------------------------------- |
| **Master**       | `design-system/*.config.ts`       | All `styles/*` or `src/styles/*` manifests                                              | `.agents/skills/design-contract/SKILL.md` | `node scripts/check-design-contract.mjs`                         |
| **Color**        | `design-system/color.config.ts`   | `color/color.generated.css`, `color.contract.json`                                      | `.agents/skills/color/SKILL.md`           | `node scripts/check-design-contract.mjs`                         |
| **Type & Prose** | `design-system/type.config.ts`    | `type/type.generated.css`, `type.contract.json`, `typeset.css`                          | `.agents/skills/typography/SKILL.md`      | `node scripts/check-design-contract.mjs`                         |
| **Motion**       | `design-system/motion.config.ts`  | `motion/motion.generated.css`, `motion.generated.ts`, `motion.contract.json`            | `.agents/skills/motion/SKILL.md`          | `node scripts/check-design-contract.mjs`                         |
| **Surface**      | `design-system/surface.config.ts` | `surface/surface.generated.css`, `surface.contract.json`                                | `.agents/skills/surface/SKILL.md`         | `node scripts/check-design-contract.mjs` + `pnpm verify:surface` |
| **Porting**      | —                                 | All 4 sockets                                                                           | `.agents/skills/ui-port/SKILL.md`         | `node scripts/check-design-contract.mjs` + `pnpm verify:surface` |

## 3. House Visual Language & Grammar

- **Minimalist & achromatic baseline:** keep interfaces quiet and monochrome; reserve brand accent tokens strictly for brand attribution and surgical focal highlights, never generic primary actions.
- **Inverted focal actions:** primary CTAs and active states use high-contrast monochrome inversion (`primary` / `primary-foreground`), never `bg-foreground text-background`.
- **Tonal stepping over borders:** separate surfaces using luminance steps (`background`, `muted`, `card`, `secondary`, `accent`) rather than border strokes. Never shift equal-luminance `bg-background` ↔ `bg-card` on hover.
- **Mode-aware elevation & layers:** avoid default box-shadows; use registered mode-aware elevation utilities only for floating layers (`tooltip`, `popover`, `dialog`, `sheet`, menus). Use `.surface-z-*` instead of raw `z-10..50`.
- **Concentric squircle geometry:** derive outer and inner corner radii from the surface anchor so nested shapes sit flush; reserve `rounded-full` strictly for true circles, dots, and spinners — never `<Button>`, `<Badge>`, `<Card>`, or button-styled `<Link>`.
- **Instrument typography:** keep UI copy compact, normal-case (never `uppercase` UI chrome), and hierarchy-driven by weight and muted contrast, with `tabular-nums` on telemetry and metrics.
- **MDX separation:** long-form Markdown renders inside `.typeset` prose; embedded interactive widgets restore UI typography via `data-type-resume`.
- **Modular workspace symmetry:** studio and docs shells share a multi-column gapped-block layout with top-left brand attribution and quiet bottom-right metadata.
- **Interruptible motion:** silence is default; prefer CSS utilities for state flips and `motion/react` for spatial/gesture choreography, honoring `<MotionConfig reducedMotion="user">` everywhere.
- **UI stack:** `@base-ui/react` (`render` prop, never `asChild`), `@/components/ui/select` (never raw `<select>`), and `@hugeicons/react`.

## 4. Monetization & Sponsorships

- Programmatic display ad networks (e.g., Google AdSense, Carbon) and third-party ad trackers are permanently banned.
- House and partner cross-promotion stays static, minimal, and env-gated.
