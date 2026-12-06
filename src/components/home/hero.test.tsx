import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { profile } from "@/content/profile";
import { ANY_METRIC } from "@/lib/metrics";
import { Hero } from "./Hero";

describe("Hero", () => {
  it("makes the name the page's only h1", () => {
    render(<Hero />);
    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent(profile.name);
  });

  it("stacks name, lead, status and links in that document order", () => {
    const { container } = render(<Hero />);
    const blocks = [...container.querySelectorAll("h1, p, ul")];
    expect(blocks.map((el) => el.tagName)).toEqual(["H1", "P", "UL", "UL"]);
    expect(blocks[0]).toHaveTextContent(profile.name);
    expect(blocks[1]).toHaveTextContent(profile.positioning);
    expect(blocks[2]).toHaveTextContent(profile.availability);
    expect(blocks[2]).toHaveTextContent(profile.location);
    expect(blocks[3]).toHaveTextContent(profile.email);
  });

  it("sets the lead paragraph at the prose measure", () => {
    render(<Hero />);
    expect(screen.getByText(profile.positioning)).toHaveClass(
      "prose-measure",
      "text-lead",
    );
  });

  it("groups the status facts and the contact links as lists", () => {
    render(<Hero />);
    expect(screen.getAllByRole("list")).toHaveLength(2);
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
  });

  it("links email, GitHub and LinkedIn, and nothing else", () => {
    render(<Hero />);
    const email = screen.getByRole("link", { name: profile.email });
    expect(email).toHaveAttribute("href", `mailto:${profile.email}`);
    expect(email).toHaveTextContent(profile.email);
    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      profile.github,
    );
    expect(screen.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
      "href",
      profile.linkedin,
    );
    expect(screen.getAllByRole("link")).toHaveLength(3);
  });

  it("offers no resume PDF, download or button, and no section anchors yet", () => {
    const { container } = render(<Hero />);
    expect(
      container.querySelector('a[href*=".pdf"], a[download], button'),
    ).toBeNull();
    // Selected work is a later ticket; the hero must not link an anchor that doesn't exist.
    expect(container.querySelector('a[href*="#"]')).toBeNull();
  });

  it("renders only profile copy, so no metrics reach it (docs/content.md rule 2)", () => {
    const { container } = render(<Hero />);
    // innerHTML, not textContent: a metric hidden in an aria-label or href counts too.
    expect(container.innerHTML).not.toMatch(ANY_METRIC);
  });

  it("leaves the main landmark to the root layout", () => {
    render(<Hero />);
    expect(screen.queryByRole("main")).toBeNull();
  });
});
