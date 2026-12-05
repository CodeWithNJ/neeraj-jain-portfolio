import type { ReactNode } from "react";

/**
 * A caveat or note inside a case study. One variant only. role="note" rather than <aside>:
 * an aside inside <main> would be a complementary landmark, which axe flags.
 */
export function Callout({ children }: { children: ReactNode }) {
  return (
    <div role="note" className="my-8 rounded-md border border-border p-4">
      {children}
    </div>
  );
}
