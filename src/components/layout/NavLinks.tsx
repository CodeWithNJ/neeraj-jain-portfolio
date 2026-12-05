"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Profile } from "@/content/schema";
import { isCurrent } from "@/lib/nav";

type NavItems = Profile["nav"];

/** The links themselves. `pathname: null` marks nothing (the Suspense fallback). */
export function NavList({
  items,
  pathname,
}: {
  items: NavItems;
  pathname: string | null;
}) {
  return (
    <ul className="flex gap-4 text-meta sm:gap-6 sm:text-body">
      {items.map(({ label, href }) => (
        <li key={href}>
          <Link
            href={href}
            aria-current={
              pathname !== null && isCurrent(pathname, href)
                ? "page"
                : undefined
            }
            className="inline-block py-2 text-text no-underline decoration-accent hover:text-accent-hover aria-[current=page]:underline"
          >
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The only client part of the header: it needs the pathname to mark the current route. */
export function NavLinks({ items }: { items: NavItems }) {
  return <NavList items={items} pathname={usePathname()} />;
}
