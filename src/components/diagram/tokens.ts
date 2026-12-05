// Shared visual constants for every architecture diagram. Values are token references only.
// Geometry is in SVG user units, authored so 1 unit = 1 CSS px at the diagram's design width.

/** Every node position and size snaps to this grid. */
export const GRID = 8;

export const STROKE = {
  hairline: 1,
  emphasis: 1.5,
} as const;

export const NODE = {
  fill: "var(--color-surface-muted)",
  stroke: "var(--color-border-strong)",
  /** Emphasised nodes take the text colour as their outline. */
  strokeEmphasis: "var(--color-text-muted)",
  radius: 2, // --radius-sm
  height: 6 * GRID,
  paddingX: 2 * GRID,
} as const;

/**
 * Edges use --color-text-muted, not a border colour: arrows carry meaning, so they need
 * 3:1 against the surface (WCAG 1.4.11). Border tokens are ~1.5:1.
 */
export const EDGE = {
  stroke: "var(--color-text-muted)",
} as const;

export const LABEL = {
  fontFamily: "var(--font-mono)",
  fontSize: "var(--text-caption)",
  fill: "var(--color-text)",
  subFill: "var(--color-text-muted)",
  /** Vertical gap between a label and its sublabel. */
  lineGap: 2 * GRID,
} as const;

/**
 * Arrowhead definition. Drawn inline by <Edge> rather than as an SVG <marker>: marker ids
 * are document-global, so two diagrams on one page would collide, and Server Components
 * can't share a generated id through context.
 */
export const ARROW = {
  length: 8,
  halfWidth: 4,
} as const;
