import type { ReactNode } from "react";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/**
 * Landmarks in visual order, which is also tab order: skip link, header, main, footer.
 * The shell never renders an h1; each page owns exactly one.
 */
export function SiteShell({
  year,
  children,
}: {
  year: number;
  children: ReactNode;
}) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:rounded-sm focus:bg-surface-raised focus:px-3 focus:py-2 focus:text-meta"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter year={year} />
    </>
  );
}
