import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { work } from "@/content/work";
import Page, { generateMetadata, generateStaticParams } from "./page";

const renderPage = async (slug: string) =>
  render(await Page({ params: Promise.resolve({ slug }) }));

describe("/work/[slug]", () => {
  it("prerenders exactly the work.ts slugs", async () => {
    expect(await generateStaticParams()).toEqual(
      work.map(({ slug }) => ({ slug })),
    );
  });

  it.each(work)(
    "renders $slug: the problem headline as the only h1, then the MDX body",
    async (record) => {
      await renderPage(record.slug);
      const h1s = screen.getAllByRole("heading", { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0]).toHaveTextContent(record.problemHeadline);
      expect(document.querySelectorAll("p").length).toBeGreaterThanOrEqual(2);
    },
  );

  // Each placeholder body names its own slug in an h2, so a wrong slug-to-file mapping fails.
  it.each(work)("loads the $slug body and no other", async ({ slug }) => {
    await renderPage(slug);
    const h2 = screen.getByRole("heading", { level: 2 });
    expect(h2).toHaveTextContent(slug);
    for (const other of work.filter((w) => w.slug !== slug)) {
      expect(h2).not.toHaveTextContent(other.slug);
    }
  });

  it.each(work)(
    "binds <ScopeRow /> in the $slug body to that record",
    async (record) => {
      await renderPage(record.slug);
      const scope = screen.getByRole("group", { name: "Scope" });
      expect(scope).toHaveTextContent(record.scope.whatIOwned[0]);
      for (const other of work.filter((w) => w !== record)) {
        expect(scope).not.toHaveTextContent(other.scope.whatIOwned[0]);
      }
    },
  );

  it.each(work)("embeds Article JSON-LD for $slug", async (record) => {
    await renderPage(record.slug);
    const scripts = document.querySelectorAll(
      'script[type="application/ld+json"]',
    );
    expect(scripts).toHaveLength(1);
    expect(JSON.parse(scripts[0].textContent ?? "")).toMatchObject({
      "@type": "Article",
      headline: record.problemHeadline,
    });
  });

  it.each(work)("titles the $slug page with its headline", async (record) => {
    const meta = await generateMetadata({
      params: Promise.resolve({ slug: record.slug }),
    });
    expect(meta.title).toEqual({
      absolute: `${record.problemHeadline} — Neeraj Jain`,
    });
    expect(meta.description).toBe(record.summary);
  });

  it("uses every shared component across the placeholder bodies", async () => {
    const seen = new Set<string>();
    for (const { slug } of work) {
      const { unmount } = await renderPage(slug);
      if (screen.queryAllByRole("note").length) seen.add("Callout");
      if (screen.queryAllByRole("figure").length) seen.add("Figure");
      if (screen.queryAllByRole("group", { name: "Scope" }).length)
        seen.add("ScopeRow");
      if (document.querySelector('svg[role="img"]')) seen.add("Diagram");
      unmount();
    }
    expect([...seen].sort()).toEqual([
      "Callout",
      "Diagram",
      "Figure",
      "ScopeRow",
    ]);
  });

  it("404s on an unknown slug", async () => {
    await expect(renderPage("no-such-case-study")).rejects.toMatchObject({
      digest: "NEXT_HTTP_ERROR_FALLBACK;404",
    });
  });
});
