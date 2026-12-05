import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Public routes only. Never list /dev/*.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL }];
}
