import { arrowhead, route, toPath, type Point } from "./geometry";
import { ARROW, EDGE, LABEL, STROKE } from "./tokens";

type EdgeProps = {
  /** Usually `anchor(someBox, "right")`. */
  from: Point;
  to: Point;
  kind?: "straight" | "elbow";
  /** Short label at the midpoint of the edge, e.g. "bulk upsert". */
  label?: string;
  emphasis?: boolean;
};

/** A directed connector with an arrowhead at `to`. */
export function Edge({
  from,
  to,
  kind = "straight",
  label,
  emphasis = false,
}: EdgeProps) {
  const points = route(from, to, kind);
  const strokeWidth = emphasis ? STROKE.emphasis : STROKE.hairline;
  const head = arrowhead(
    points[points.length - 2],
    to,
    ARROW.length,
    ARROW.halfWidth,
  );
  // Stop the line at the arrow's base so its end doesn't poke through the tip.
  const tail = head[1];
  const base = {
    x: (tail.x + head[2].x) / 2,
    y: (tail.y + head[2].y) / 2,
  };
  const line = [...points.slice(0, -1), base];

  const mid = midpoint(points);

  return (
    <g>
      <path
        d={toPath(line)}
        style={{ fill: "none", stroke: EDGE.stroke, strokeWidth }}
      />
      <path
        d={`${toPath(head)} Z`}
        style={{ fill: EDGE.stroke, stroke: "none" }}
      />
      {label ? (
        <text
          x={mid.x}
          y={mid.y - LABEL.lineGap / 2}
          textAnchor="middle"
          style={{
            fontFamily: LABEL.fontFamily,
            fontSize: LABEL.fontSize,
            fill: LABEL.subFill,
          }}
        >
          {label}
        </text>
      ) : null}
    </g>
  );
}

/** Midpoint by path length, so labels sit on the middle of an elbow too. */
function midpoint(points: Point[]): Point {
  const segments = points.slice(1).map((p, i) => {
    const a = points[i];
    return { a, b: p, len: Math.hypot(p.x - a.x, p.y - a.y) };
  });
  let remaining = segments.reduce((sum, s) => sum + s.len, 0) / 2;
  for (const { a, b, len } of segments) {
    if (remaining <= len) {
      const t = len === 0 ? 0 : remaining / len;
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    }
    remaining -= len;
  }
  return points[points.length - 1];
}
