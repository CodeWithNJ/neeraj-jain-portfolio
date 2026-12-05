import type { Metadata } from "next";
import { profile } from "@/content/profile";
import type { CaseStudy } from "@/content/schema";
import { work } from "@/content/work";
import { SITE_URL } from "./site";

/*
 * One table for every route's title, description and OG image text. Pages, the sitemap and the
 * /og route all read it, so they can't drift. OG text is limited to titles and headlines, which
 * the content tests keep free of metrics (docs/content.md, rule 2).
 */

export type OgText = { title: string; eyebrow?: string };

export type SeoEntry = {
  path: string;
  title: string;
  description: string;
  ogType: "website" | "article";
  og: OgText;
  /** False until the page exists: keeps unbuilt routes out of the sitemap. */
  live: boolean;
};

const JOB_TITLE = "Backend Engineer";

export const staticPages = {
  home: {
    path: "/",
    title: `${profile.name} — ${JOB_TITLE}`,
    description: profile.positioning,
    ogType: "website",
    og: { title: profile.name, eyebrow: JOB_TITLE },
    live: true,
  },
  about: {
    path: "/about",
    title: `About — ${profile.name}`,
    // Draft for Neeraj to review (PORT-8).
    description:
      "About Neeraj Jain, a backend engineer in Gurugram who designs APIs, relational data models in PostgreSQL and the services that keep them fast and reliable.",
    ogType: "website",
    og: { title: "About", eyebrow: profile.name },
    live: false,
  },
  resume: {
    path: "/resume",
    title: `Resume — ${profile.name}, ${JOB_TITLE}`,
    // Draft for Neeraj to review (PORT-8).
    description:
      "Resume of Neeraj Jain, backend engineer: production APIs and data pipelines in NestJS, FastAPI and PostgreSQL at MyOperator and Repill. Open to full-time roles.",
    ogType: "website",
    og: { title: "Resume", eyebrow: `${profile.name} · ${JOB_TITLE}` },
    live: false,
  },
} as const satisfies Record<string, SeoEntry>;

export function caseStudySeo(record: CaseStudy): SeoEntry {
  return {
    path: `/work/${record.slug}`,
    title: `${record.problemHeadline} — ${profile.name}`,
    description: record.summary,
    ogType: "article",
    og: { title: record.problemHeadline, eyebrow: "Case study" },
    live: true,
  };
}

export function allSeoEntries(): SeoEntry[] {
  return [...Object.values(staticPages), ...work.map(caseStudySeo)];
}

export function publishedSeoEntries(): SeoEntry[] {
  return allSeoEntries().filter((e) => e.live);
}

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).href;
}

/** Relative on purpose: metadataBase (root layout) resolves it against SITE_URL. */
export function ogImagePath({ title, eyebrow }: OgText): string {
  const params = new URLSearchParams({ title });
  if (eyebrow) params.set("eyebrow", eyebrow);
  return `/og?${params}`;
}

export function pageMetadata(entry: SeoEntry): Metadata {
  const url = absoluteUrl(entry.path);
  const image = {
    url: ogImagePath(entry.og),
    width: 1200,
    height: 630,
    alt: entry.title,
  };
  return {
    title: { absolute: entry.title },
    description: entry.description,
    alternates: { canonical: url },
    openGraph: {
      type: entry.ogType,
      url,
      siteName: profile.name,
      title: entry.title,
      description: entry.description,
      images: [image],
    },
    // No creator or site: there is no Twitter account to attribute.
    twitter: {
      card: "summary_large_image",
      title: entry.title,
      description: entry.description,
      images: [image],
    },
  };
}

const PERSON_ID = `${absoluteUrl("/")}#person`;

export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": PERSON_ID,
    name: profile.name,
    jobTitle: JOB_TITLE,
    url: absoluteUrl("/"),
    email: profile.email,
    // Structured form of profile.location; a test keeps the two in step. No telephone, ever.
    address: {
      "@type": "PostalAddress",
      addressLocality: "Gurugram",
      addressRegion: "Haryana",
      addressCountry: "IN",
    },
    sameAs: [profile.github, profile.linkedin],
  } as const;
}

/** No datePublished: work.ts has no publication dates, and we don't invent them. */
export function articleJsonLd(record: CaseStudy) {
  const seo = caseStudySeo(record);
  const url = absoluteUrl(seo.path);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: record.problemHeadline,
    description: record.summary,
    url,
    mainEntityOfPage: url,
    image: absoluteUrl(ogImagePath(seo.og)),
    author: {
      "@type": "Person",
      "@id": PERSON_ID,
      name: profile.name,
      url: absoluteUrl("/"),
    },
  } as const;
}

/** JSON for a <script type="application/ld+json">, with < escaped so no value can close the tag. */
export function jsonLdHtml(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
