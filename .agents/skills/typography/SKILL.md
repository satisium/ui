---
name: typography
description: Always activate when authoring UI headings, body copy, labels, font scales, or embedding Markdown prose.
---

Before adding or editing any typography styling:

1. Read `design-system/type.config.ts`, lines 1-20 of `src/styles/type/type.generated.css`, and `src/styles/type/type.contract.json` for registered font slots, roles, and scope `paths`.
2. Use semantic UI HTML elements (`h1`–`h6`, `p`, `small`, `code`, `kbd`, form controls) first without size, leading, or tracking utilities.
3. For compact UI chrome or when visual hierarchy differs from document outline, apply a registered `data-type-role` listed in `type.contract.json` / the Manifest, keeping telemetry aligned with `tabular-nums` and normal case (never `uppercase` UI text).
4. Keep long-form Markdown/MDX prose separated inside `.typeset` (`src/styles/typeset.css`, compiled from `design-system/type.config.ts` via `pnpm typeset:build`). Never annotate raw Markdown prose with UI `data-type-role`. Wrap interactive UI widgets inside MDX with `data-type-resume` (handled automatically for block widgets and fenced code in `src/components/mdx-components.tsx`).
5. Never write raw `font-size`, `line-height`, `letter-spacing`, `font-mono`, `uppercase`, or Tailwind text-size/leading/tracking utilities. Color, alignment, wrapping, and truncation utilities are permitted.
6. Wrap untrusted user content in `data-type-ugc`, respect scope boundaries in `type.contract.json`, and use `// type-engine-ignore: <reason>` only for documented SVG wordmark geometry.
7. Run `pnpm typeset:check` and `node scripts/check-design-contract.mjs` after edits.
