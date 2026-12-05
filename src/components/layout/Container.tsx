import type { ReactNode } from "react";

const WIDTHS = {
  /** Long-form text: fits .prose-measure's 68ch. */
  prose: "max-w-reading",
  /** Work grid and capability columns. */
  wide: "max-w-wide",
} as const;

type ContainerProps = {
  width?: keyof typeof WIDTHS;
  className?: string;
  children: ReactNode;
};

/**
 * Centres content at one of two widths. box-content puts the gutters outside the max width,
 * so text never touches the viewport edge and the text column keeps its full measure.
 */
export function Container({
  width = "prose",
  className,
  children,
}: ContainerProps) {
  const classes = [WIDTHS[width], "mx-auto box-content px-6 sm:px-8 lg:px-12"];
  return (
    <div className={[...classes, className].filter(Boolean).join(" ")}>
      {children}
    </div>
  );
}
