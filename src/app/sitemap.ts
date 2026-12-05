import type { MetadataRoute } from "next";
import { parseBuildTime } from "@/lib/build-time";
import { absoluteUrl, publishedSeoEntries } from "@/lib/seo";

// Public routes only, from the SEO table in src/lib/seo.ts. /dev/* is never in that table.
// lastModified is the build time: content has no per-page edit dates, and we don't invent them.
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = parseBuildTime(process.env.BUILD_TIME);
  return publishedSeoEntries().map(({ path }) => ({
    url: absoluteUrl(path),
    lastModified,
  }));
}
