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

  it("leads with the positioning, then availability and location", () => {
    render(<Hero />);
    expect(screen.getByText(profile.positioning)).toBeInTheDocument();
    expect(screen.getByText(profile.availability)).toBeInTheDocument();
    expect(screen.getByText(profile.location)).toBeInTheDocument();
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
      container.querySelector('a[href$=".pdf"], a[download], button'),
    ).toBeNull();
    // Selected work is a later ticket; the hero must not link an anchor that doesn't exist.
    expect(container.querySelector('a[href*="#"]')).toBeNull();
  });

  it("keeps metrics out of the hero: they live on /resume (docs/content.md rule 2)", () => {
    const { container } = render(<Hero />);
    expect(container.textContent ?? "").not.toMatch(ANY_METRIC);
  });

  it("leaves the main landmark to the root layout", () => {
    render(<Hero />);
    expect(screen.queryByRole("main")).toBeNull();
  });
});
