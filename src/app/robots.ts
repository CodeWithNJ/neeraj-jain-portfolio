import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // /dev/* is not built for production; disallowed anyway in case that ever changes.
    rules: { userAgent: "*", allow: "/", disallow: "/dev/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
