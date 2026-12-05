import { useId, type ReactNode } from "react";

type DiagramProps = {
  /** Short name read by screen readers, e.g. "Catalog ingestion pipeline". */
  title: string;
  /** What the diagram shows, in a sentence or two, for readers who can't see it. */
  description: string;
  /** Design size in SVG user units (1 unit = 1px at full width). */
  width: number;
  height: number;
  children: ReactNode;
};

/** Responsive, accessible SVG frame. Scales down to its container and never up past its design width. */
export function Diagram({
  title,
  description,
  width,
  height,
  children,
}: DiagramProps) {
  const id = useId();
  const titleId = `${id}-title`;
  const descId = `${id}-desc`;

  return (
    <svg
      role="img"
      aria-labelledby={titleId}
      aria-describedby={descId}
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      style={{ maxWidth: width, height: "auto", display: "block" }}
    >
      <title id={titleId}>{title}</title>
      <desc id={descId}>{description}</desc>
      {children}
    </svg>
  );
}
