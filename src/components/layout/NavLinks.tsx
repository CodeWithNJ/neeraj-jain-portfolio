"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Profile } from "@/content/schema";

/** A nav item is current on its own path or below it. Fragment links (e.g. "/#selected-work") never are. */
export function isCurrent(pathname: string, href: string): boolean {
  if (href.includes("#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** The only client part of the header: it needs the pathname to mark the current route. */
export function NavLinks({ items }: { items: Profile["nav"] }) {
  const pathname = usePathname();
  return (
    <ul className="flex gap-4 text-meta sm:gap-6 sm:text-body">
      {items.map(({ label, href }) => (
        <li key={href}>
          <Link
            href={href}
            aria-current={isCurrent(pathname, href) ? "page" : undefined}
            className="inline-block py-2 text-text no-underline decoration-accent hover:text-accent aria-[current=page]:underline"
          >
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
