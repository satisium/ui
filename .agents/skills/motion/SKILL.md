---
name: motion
description: Always activate when adding transitions, hover/press interactions, popovers, drawers, modals, sliding blocks, or scroll/hero animations.
---

Before adding or editing any motion or animation:

1. Read `design-system/motion.config.ts`, lines 1-20 of `src/styles/motion/motion.generated.css`, and `src/styles/motion/motion.contract.json` for registered utilities, adapters, and scope `paths`.
2. Silence is default: never animate static layouts, headings, or containers without clear functional purpose.
3. Use registered CSS utilities and `data-motion-adapter` attributes from `motion.generated.css` for hover, press, and anchored overlay state shifts. Note: centered dialogs without a directional side attribute should animate pure opacity + scale rather than directional surface offsets.
4. For sliding blocks, `layoutId` indicators, `<AnimatePresence>`, and interruptible gestures, import physics/curves/transitions from `src/styles/motion/motion.generated.ts` or `@/lib/motion` with root `<MotionConfig reducedMotion="user">`.
5. Respect preview isolation: keep preview subjects inside `<HabitatStage/>` (`src/components/studio/habitats/**`) and preset data (`src/core/presets/**`) independent of app-chrome motion rules, while studio chrome around them follows the Motion contract.
6. Never write `transition-all`, `transition: all`, raw duration/ease/delay utilities, layout-thrashing CSS transitions, inline magic spring objects, or instantaneous zero-duration `!important` resets. Ensure any bespoke GSAP animation honors `prefers-reduced-motion` via `gsap.matchMedia()`.
7. Respect scope boundaries in `motion.contract.json` and run `node scripts/check-design-contract.mjs` after edits.
