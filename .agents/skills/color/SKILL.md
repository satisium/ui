---
name: color
description: Always activate when styling backgrounds, text colors, borders, themes, dark/multi-mode panels, or inverted surfaces.
---

Before adding or editing any color styling:

1. Read `design-system/color.config.ts`, lines 1-20 of `src/styles/color/color.generated.css`, and `src/styles/color/color.contract.json` for registered tokens, modes, and scope `paths`.
2. Use semantic tokens (`var(--...)` or mapped utilities) exclusively. Check `color.config.ts` when nesting surfaces so adjacent levels maintain tonal contrast across every mode (never nest equal-luminance tokens such as `card` on `background` in modes where they match; step via `muted` or `secondary`).
3. Never write raw color literals (`#hex`, `rgb()`, `hsl()`, `oklch()`), default Tailwind color palettes, arbitrary color brackets, bare opaque `white`/`black`, Tailwind slash-opacity modifiers (use semantic overlay/scrim/muted tokens instead), or manual `dark:*` color overrides.
4. Use `data-color-mode="invert"` (or a registered mode from the Manifest) for local polarity shifts instead of duplicating dark-mode classes.
5. Reserve brand accent tokens strictly for brand attribution and declared focal marks; use inverted primary tokens (`primary` / `primary-foreground`) for focal UI actions.
6. Respect scope boundaries declared in `color.contract.json`. Use `// color-engine-ignore: <reason>` strictly for verified third-party brand marks.
7. Run `node scripts/check-design-contract.mjs` and `pnpm test` after edits.
