import { NextResponse, type NextRequest } from "next/server";
import { work } from "@/content/work";

/*
 * Real 404s for unknown case studies. With cacheComponents, /work/[slug] sends its shell before
 * the page can call notFound(), so an unknown slug would get the not-found UI with status 200.
 * Checking the slug here, before rendering, keeps the status honest. Keep this file tiny.
 */
const slugs = new Set(work.map((w) => w.slug));

export function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split("/")[2];
  if (slugs.has(slug)) return NextResponse.next();
  return NextResponse.rewrite(new URL("/_not-found", request.url), {
    status: 404,
  });
}

// Only /work/<slug>. Must never match Sentry's /monitoring tunnel (docs/architecture.md).
export const config = { matcher: "/work/:slug" };
