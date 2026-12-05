import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { work } from "@/content/work";
import { SITE_URL } from "@/lib/site";
import robots from "./robots";
import sitemap from "./sitemap";

const BUILD_TIME = "2026-12-05T10:00:00.000Z";

describe("robots.txt and sitemap", () => {
  beforeEach(() => vi.stubEnv("BUILD_TIME", BUILD_TIME));
  afterEach(() => vi.unstubAllEnvs());

  const paths = () => sitemap().map(({ url }) => new URL(url).pathname);

  it("allows all crawlers, disallows /dev/ and points to the sitemap", () => {
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/", disallow: "/dev/" },
      sitemap: `${SITE_URL}/sitemap.xml`,
    });
  });

  it.each(["/", ...work.map((w) => `/work/${w.slug}`)])(
    "lists %s exactly once",
    (path) => {
      expect(paths().filter((p) => p === path)).toHaveLength(1);
    },
  );

  it("lists no /dev/ route", () => {
    expect(paths().filter((p) => p.startsWith("/dev"))).toEqual([]);
  });

  it("uses absolute URLs under SITE_URL, each with lastModified", () => {
    for (const entry of sitemap()) {
      expect(entry.url.startsWith(SITE_URL)).toBe(true);
      expect(entry.lastModified).toEqual(new Date(BUILD_TIME));
    }
  });
});
