# Design system

Quiet editorial: type, space and a single hairline rule do all the work. No gradients, shadows, glassmorphism or decorative borders. Review every token live at `/dev/tokens`. It exists only under `next dev`, so it's absent from production and from Vercel previews.

## Where things live

- **Tokens:** `src/app/globals.css`, in a Tailwind 4 `@theme` block. Tailwind's default colours, type scale, spacing, radii, shadows and blurs are reset, so only these tokens generate utilities. The block is `@theme static`, so every token is emitted as a CSS variable even when no class uses it.
- **Fonts:** `src/app/fonts.ts` (`next/font/google`, self-hosted, `display: "swap"`, latin subset). Exposed as `--font-serif` (Source Serif 4), `--font-sans` (Inter) and `--font-mono` (IBM Plex Mono). `next/font` generates metric-adjusted fallback faces (`size-adjust`, ascent and descent overrides), so the swap causes no layout shift.
- **Diagram primitives:** `src/components/diagram/` (`Diagram`, `Node`, `Edge`, `box`, `anchor`).
- **Contrast maths and token parsing:** `src/lib/design-tokens.ts`.

## Rules (enforced by `src/app/globals.test.ts`)

- No raw colour values (hex, `rgb()`, `hsl()`, `oklch()` …) outside `globals.css`. Use the semantic utilities, e.g. `bg-surface`, `text-text-muted`, `border-border`, or `var(--color-*)` in SVG and inline styles.
- Every text colour (`text`, `text-muted`, `text-subtle`, `accent`, `accent-hover`) clears WCAG AA (4.5:1) on every surface (`surface`, `surface-raised`, `surface-muted`).
- Weights 400 and 600 only (`font-normal`, `font-semibold`).
- No shadows, gradients or blur, in classes, inline styles or CSS.
- Spacing steps 0, 1, 2, 3, 4, 6, 8, 10, 12, 16, 20, 24, 32 (×4px). Other steps such as `p-5` don't exist, and a test fails on any class that uses one, because Tailwind would silently emit nothing.
- Radii: `rounded-sm` (2px) and `rounded-md` (4px). Nothing larger.
- Layout widths: `max-w-reading` (720px, holds `prose-measure`) and `max-w-wide` (1100px). Use them through `<Container width="prose" | "wide">`, which adds the gutters: 24px on mobile, 32px from `sm`, 48px from `lg`. There's no 20px spacing step.
- `--color-accent` is for links and focus rings only.

## Utilities

- `prose-measure`: 68ch max width plus body size and line height. Use it on every long-form block.
- `eyebrow`: mono, uppercase, letter-spaced caption in `text-subtle`, for section labels.
- Focus: a global `:focus-visible` ring (2px accent, 2px offset). Never remove outlines.

## Diagrams

- Author on an 8px grid: `box(col, row, cols, rows?)` takes grid units. Declare each box once, then pass it to `<Node {...b}>` and to `anchor(b, side)` for edges.
- Edges attach at side midpoints and are `straight` or `elbow` (one orthogonal turn).
- Nodes use a `surface-muted` fill and a `border-strong` hairline, or a `text-muted` outline at 1.5px with `emphasis`. Edges and arrowheads use `text-muted`, which gives arrows that carry meaning 3:1 contrast. Labels are mono at `--text-caption`. The default node outline is about 1.6:1 against the page, below WCAG 1.4.11's 3:1. That's acceptable only because each node's text label identifies it, so never rely on the box alone to convey meaning.
- Arrowheads are drawn inline by `<Edge>`, not as `<marker>`s. Marker ids are global to the document, so two diagrams on one page would clash.
- `<Diagram title description width height>` sets the viewBox, `role="img"` and an accessible title and description, and scales down to fit its container.

## Dark theme (later)

Add a block that overrides the same `--color-*` custom properties, under a selector or a `prefers-color-scheme` media query. Components only reference token names, so they don't change.
