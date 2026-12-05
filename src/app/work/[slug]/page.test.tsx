import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { work } from "@/content/work";
import Page, { generateStaticParams } from "./page";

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

  it("binds <ScopeRow /> in a body to that page's record", async () => {
    const record = work[0];
    await renderPage(record.slug);
    const scope = screen.getByRole("group", { name: "Scope" });
    expect(within(scope).getByText(record.scope.duration)).toBeInTheDocument();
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
