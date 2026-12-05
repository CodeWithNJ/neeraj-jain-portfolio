import { GRID, NODE } from "./tokens";

export type Point = { x: number; y: number };
export type Box = { x: number; y: number; width: number; height: number };
export type Side = "top" | "right" | "bottom" | "left";

/**
 * Declare a node's box once and reuse it for both <Node> and the <Edge>s that connect to it.
 * Inputs are in grid units, so every diagram shares the same rhythm.
 */
export function box(
  col: number,
  row: number,
  cols: number,
  rows?: number,
): Box {
  return {
    x: col * GRID,
    y: row * GRID,
    width: cols * GRID,
    height: rows === undefined ? NODE.height : rows * GRID,
  };
}

/** Midpoint of one side of a box: where edges attach. */
export function anchor(b: Box, side: Side): Point {
  switch (side) {
    case "top":
      return { x: b.x + b.width / 2, y: b.y };
    case "right":
      return { x: b.x + b.width, y: b.y + b.height / 2 };
    case "bottom":
      return { x: b.x + b.width / 2, y: b.y + b.height };
    case "left":
      return { x: b.x, y: b.y + b.height / 2 };
  }
}

/**
 * Points along an edge. "straight" joins the ends directly; "elbow" turns once at the
 * horizontal midpoint, so lines stay orthogonal.
 */
export function route(
  from: Point,
  to: Point,
  kind: "straight" | "elbow",
): Point[] {
  if (kind === "straight" || from.x === to.x || from.y === to.y) {
    return [from, to];
  }
  const midX = (from.x + to.x) / 2;
  return [from, { x: midX, y: from.y }, { x: midX, y: to.y }, to];
}

/** Triangle pointing along the last segment, with its tip at `tip`. */
export function arrowhead(
  prev: Point,
  tip: Point,
  length: number,
  halfWidth: number,
): Point[] {
  const dx = tip.x - prev.x;
  const dy = tip.y - prev.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const base = { x: tip.x - ux * length, y: tip.y - uy * length };
  return [
    tip,
    { x: base.x - uy * halfWidth, y: base.y + ux * halfWidth },
    { x: base.x + uy * halfWidth, y: base.y - ux * halfWidth },
  ];
}

export const toPath = (points: Point[]) =>
  points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`).join(" ");
