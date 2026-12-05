import type { ReactNode } from "react";

type FigureProps = {
  /** CSS aspect ratio, e.g. "16 / 9". Reserves the space before content loads (no layout shift). */
  ratio: `${number} / ${number}`;
  caption: string;
  children: ReactNode;
};

export function Figure({ ratio, caption, children }: FigureProps) {
  return (
    <figure className="my-8">
      <div style={{ aspectRatio: ratio }}>{children}</div>
      <figcaption className="mt-2 font-mono text-caption text-text-muted">
        {caption}
      </figcaption>
    </figure>
  );
}
