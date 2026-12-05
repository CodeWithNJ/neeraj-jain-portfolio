import Link from "next/link";
import { Suspense } from "react";
import { profile } from "@/content/profile";
import { Container } from "./Container";
import { NavLinks, NavList } from "./NavLinks";

/** Static (not sticky) header: name left, three links right, one hairline below. */
export function SiteHeader() {
  return (
    <header className="border-b border-border">
      <Container
        width="wide"
        className="flex flex-wrap items-baseline justify-between gap-x-4 py-4"
      >
        <Link
          href="/"
          className="py-2 font-serif text-lead font-semibold text-text no-underline hover:text-accent-hover"
        >
          {profile.name}
        </Link>
        <nav aria-label="Main">
          {/* usePathname suspends on routes with unknown dynamic params under cacheComponents;
              the fallback is the same links, so nothing shifts. */}
          <Suspense fallback={<NavList items={profile.nav} pathname={null} />}>
            <NavLinks items={profile.nav} />
          </Suspense>
        </nav>
      </Container>
    </header>
  );
}
