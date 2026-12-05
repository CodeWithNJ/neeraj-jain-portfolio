import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { profile } from "@/content/profile";
import { work } from "@/content/work";
import { ANY_METRIC } from "./metrics";
import {
  absoluteUrl,
  allSeoEntries,
  articleJsonLd,
  caseStudySeo,
  jsonLdHtml,
  ogImagePath,
  pageMetadata,
  personJsonLd,
  publishedSeoEntries,
  staticPages,
} from "./seo";
import { SITE_URL } from "./site";

const entries = allSeoEntries();

describe("SEO route table", () => {
  it("covers /, /about, /resume and every case study", () => {
    expect(entries.map((e) => e.path)).toEqual([
      "/",
      "/about",
      "/resume",
      ...work.map((w) => `/work/${w.slug}`),
    ]);
  });

  it("uses the agreed titles", () => {
    expect(staticPages.home.title).toBe("Neeraj Jain — Backend Engineer");
    expect(staticPages.about.title).toBe("About — Neeraj Jain");
    expect(staticPages.resume.title).toBe(
      "Resume — Neeraj Jain, Backend Engineer",
    );
    for (const w of work) {
      expect(caseStudySeo(w).title).toBe(`${w.problemHeadline} — Neeraj Jain`);
    }
  });

  it("takes descriptions from content", () => {
    expect(staticPages.home.description).toBe(profile.positioning);
    for (const w of work) expect(caseStudySeo(w).description).toBe(w.summary);
  });

  it.each([staticPages.about, staticPages.resume])(
    "$path has its own 150–160 character description",
    ({ description }) => {
      expect(description.length).toBeGreaterThanOrEqual(150);
      expect(description.length).toBeLessThanOrEqual(160);
    },
  );

  it("gives every route a non-empty, unique title and description", () => {
    for (const key of ["title", "description"] as const) {
      const values = entries.map((e) => e[key].trim());
      expect(values.every((v) => v.length > 0)).toBe(true);
      expect(new Set(values).size).toBe(values.length);
    }
  });

  it("marks a static page live exactly when its page file exists", () => {
    for (const { path, live } of Object.values(staticPages)) {
      const dir = path === "/" ? "" : path.slice(1);
      expect(existsSync(join(process.cwd(), "src/app", dir, "page.tsx"))).toBe(
        live,
      );
    }
  });

  it("only publishes live pages and every case study", () => {
    expect(publishedSeoEntries().map((e) => e.path)).toEqual([
      "/",
      ...work.map((w) => `/work/${w.slug}`),
    ]);
  });
});

describe("page metadata", () => {
  it.each(entries)("$path has an absolute canonical under SITE_URL", (e) => {
    const canonical = String(pageMetadata(e).alternates?.canonical);
    expect(new URL(canonical).href).toBe(canonical);
    expect(canonical.startsWith(SITE_URL)).toBe(true);
    expect(canonical).toBe(absoluteUrl(e.path));
  });

  it.each(entries)("$path sets an absolute title and description", (e) => {
    const meta = pageMetadata(e);
    expect(meta.title).toEqual({ absolute: e.title });
    expect(meta.description).toBe(e.description);
  });

  it("uses Open Graph website for pages and article for case studies", () => {
    for (const e of entries) {
      const og = pageMetadata(e).openGraph as { type?: string };
      expect(og.type).toBe(e.path.startsWith("/work/") ? "article" : "website");
    }
  });

  it.each(entries)("$path has a large Twitter card with no handles", (e) => {
    const twitter = pageMetadata(e).twitter as Record<string, unknown>;
    expect(twitter.card).toBe("summary_large_image");
    expect(twitter).not.toHaveProperty("creator");
    expect(twitter).not.toHaveProperty("site");
  });

  it("points OG images at the relative /og route, resolved by metadataBase", () => {
    const path = ogImagePath({ title: "A title", eyebrow: "Case study" });
    expect(path).toBe("/og?title=A+title&eyebrow=Case+study");
    expect(ogImagePath({ title: "A title" })).toBe("/og?title=A+title");
  });
});

describe("OG image text", () => {
  // The 1200×630 layout fits three lines at the smaller size: about 110 characters.
  it.each(entries)("$path has a title that fits the image", ({ og }) => {
    expect(og.title.length).toBeLessThanOrEqual(110);
  });

  it.each(entries)("$path has no performance metric", ({ og }) => {
    expect(`${og.eyebrow ?? ""} ${og.title}`).not.toMatch(ANY_METRIC);
  });
});

describe("JSON-LD", () => {
  const person = personJsonLd();

  it("describes the Person from profile.ts, with no telephone", () => {
    expect(person).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Person",
      name: profile.name,
      jobTitle: "Backend Engineer",
      email: profile.email,
      url: absoluteUrl("/"),
      address: {
        "@type": "PostalAddress",
        addressLocality: "Gurugram",
        addressRegion: "Haryana",
        addressCountry: "IN",
      },
      sameAs: [profile.github, profile.linkedin],
    });
    expect(JSON.stringify(person)).not.toMatch(/telephone/i);
  });

  it("matches the address to profile.location", () => {
    const { addressLocality, addressRegion } = person.address;
    expect(profile.location).toBe(
      `${addressLocality}, ${addressRegion}, India`,
    );
  });

  it.each(work)("describes $slug as an Article with no invented date", (w) => {
    const article = articleJsonLd(w);
    expect(article).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Article",
      headline: w.problemHeadline,
      author: { "@type": "Person", "@id": person["@id"], name: profile.name },
    });
    // Google truncates Article headlines past 110 characters.
    expect(article.headline.length).toBeLessThanOrEqual(110);
    expect(article).not.toHaveProperty("datePublished");
    expect(article).not.toHaveProperty("dateModified");
  });

  it("escapes < so a value can never close the script tag", () => {
    expect(jsonLdHtml({ x: "</script><b>" })).toBe(
      '{"x":"\\u003c/script>\\u003cb>"}',
    );
  });
});
