import type { Box } from "./geometry";
import { LABEL, NODE, STROKE } from "./tokens";

type NodeProps = Box & {
  label: string;
  /** Optional second line, e.g. the technology ("PostgreSQL"). */
  sublabel?: string;
  /** Marks the component the case study is about. */
  emphasis?: boolean;
};

/** A box with a centred mono label. Pass a box from `box()` so edges share its geometry. */
export function Node({
  x,
  y,
  width,
  height,
  label,
  sublabel,
  emphasis = false,
}: NodeProps) {
  const cx = x + width / 2;
  const cy = y + height / 2;
  const labelY = sublabel ? cy - LABEL.lineGap / 2 : cy;

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        style={{
          rx: NODE.radius,
          fill: NODE.fill,
          stroke: emphasis ? NODE.strokeEmphasis : NODE.stroke,
          strokeWidth: emphasis ? STROKE.emphasis : STROKE.hairline,
        }}
      />
      <text
        x={cx}
        y={labelY}
        textAnchor="middle"
        dominantBaseline="central"
        style={{
          fontFamily: LABEL.fontFamily,
          fontSize: LABEL.fontSize,
          fill: LABEL.fill,
        }}
      >
        {label}
      </text>
      {sublabel ? (
        <text
          x={cx}
          y={labelY + LABEL.lineGap}
          textAnchor="middle"
          dominantBaseline="central"
          style={{
            fontFamily: LABEL.fontFamily,
            fontSize: LABEL.fontSize,
            fill: LABEL.subFill,
          }}
        >
          {sublabel}
        </text>
      ) : null}
    </g>
  );
}
