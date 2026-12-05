import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { work } from "@/content/work";
import { useMDXComponents } from "@/mdx-components";
import { box } from "@/components/diagram";
import { mdxComponents } from ".";
import { Callout } from "./Callout";
import { Diagram } from "./Diagram";
import { Figure } from "./Figure";
import { ScopeRow } from "./ScopeRow";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Callout", () => {
  it("is a single hairline-bordered note", () => {
    render(<Callout>Mind the cache.</Callout>);
    const note = screen.getByRole("note");
    expect(note).toHaveTextContent("Mind the cache.");
    expect(note).toHaveClass("border", "border-border");
  });
});

describe("Figure", () => {
  it("reserves its aspect ratio and captions in mono at caption size", () => {
    render(
      <Figure ratio="16 / 9" caption="Ingestion flow">
        <p>content</p>
      </Figure>,
    );
    // Browsers name a figure from its figcaption; jsdom does not, so query it unnamed.
    const figure = screen.getByRole("figure");
    expect(screen.getByText("content").parentElement).toHaveStyle({
      aspectRatio: "16 / 9",
    });
    expect(within(figure).getByText("Ingestion flow")).toHaveClass(
      "font-mono",
      "text-caption",
    );
  });
});

describe("ScopeRow", () => {
  it.each(work)("shows 3–4 labelled facts for $slug", (record) => {
    render(<ScopeRow work={record} />);
    const scope = screen.getByRole("group", { name: "Scope" });
    const terms = within(scope).getAllByRole("term");
    expect(terms.length).toBeGreaterThanOrEqual(3);
    expect(terms.length).toBeLessThanOrEqual(4);
    expect(scope).toHaveTextContent(record.scope.duration);
    for (const tech of record.stack) expect(scope).toHaveTextContent(tech);
  });

  it.each(["~90% fewer updates", "under 500 ms", "p95 of 2s", "p99"])(
    "throws outside production on a performance claim: %s",
    (claim) => {
      const record = {
        ...work[0],
        scope: { ...work[0].scope, whatIOwned: [claim] },
      };
      vi.spyOn(console, "error").mockImplementation(() => {});
      expect(() => render(<ScopeRow work={record} />)).toThrow(
        /performance claim/,
      );
    },
  );

  it("does not run the check in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    const record = {
      ...work[0],
      scope: { ...work[0].scope, duration: "p95" },
    };
    expect(() => render(<ScopeRow work={record} />)).not.toThrow();
  });
});

describe("Diagram (MDX wrapper)", () => {
  it("renders the PORT-5 diagram primitives", () => {
    const { Node } = mdxComponents;
    const b = box(1, 1, 10, 4);
    render(
      <Diagram title="Flow" description="A to B" width={200} height={80}>
        <Node {...b} label="API" />
      </Diagram>,
    );
    expect(screen.getByRole("img", { name: "Flow" })).toBeInTheDocument();
    expect(screen.getByText("API")).toBeInTheDocument();
  });
});

describe("mdx-components registry", () => {
  it("fails clearly if a body renders <ScopeRow /> without the page binding it", () => {
    const Unbound = mdxComponents.ScopeRow;
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Unbound />)).toThrow(/bound by the case-study page/);
  });

  it("useMDXComponents returns the shared registry", () => {
    expect(useMDXComponents()).toBe(mdxComponents);
  });

  it("registers the shared components and the base elements", () => {
    expect(Object.keys(mdxComponents).sort()).toEqual(
      [
        "Callout",
        "Diagram",
        "Edge",
        "Figure",
        "Node",
        "ScopeRow",
        "a",
        "blockquote",
        "code",
        "em",
        "h2",
        "h3",
        "li",
        "ol",
        "p",
        "pre",
        "strong",
        "ul",
      ].sort(),
    );
  });
});
