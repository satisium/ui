---
name: design-contract
description: Always activate before building, editing, or reviewing UI styles, components, layouts, themes, typography, or animations.
---

Before editing any UI code in this repository:

1. Inspect the active design system by reading lines 1-20 (the Contract Manifest) of the compiled stylesheets and their companion `*.contract.json` sidecars under `src/styles/`:
   - `color/color.generated.css` & `color/color.contract.json`
   - `type/type.generated.css`, `type/type.contract.json`, & `typeset.css`
   - `motion/motion.generated.css` & `motion/motion.contract.json`
   - `surface/surface.generated.css` & `surface/surface.contract.json`
2. Treat `design-system/*.config.ts` as the single source of truth. Never hand-edit compiled `src/styles/*` outputs; edit `*.config.ts` and recompile (`pnpm design:build`, `pnpm surface:build`, `pnpm typeset:build`).
3. Follow `.agents/rules/design.md` and the domain skills (`color`, `typography`, `motion`, `surface`, `ui-port`). Never invent raw literals, arbitrary brackets, unregistered utilities, or manual dark-mode overrides.
4. Keep Markdown/MDX prose inside `.typeset` and wrap interactive UI islands inside prose with `data-type-resume`.
5. Respect scope boundaries declared in each `*.contract.json` (`data-color-scope`, `data-type-scope`, `data-motion-scope`) and never use scope-exclusive tokens outside their declared `paths`.
6. After editing, run `node scripts/check-design-contract.mjs`, `pnpm verify:surface`, `pnpm surface:check`, and `pnpm typeset:check`, resolving all errors before finishing.
