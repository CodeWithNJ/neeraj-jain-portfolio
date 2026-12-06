import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { work } from "@/content/work";
import { ANY_METRIC } from "@/lib/metrics";
import { SelectedWork } from "./SelectedWork";

/** The resume-only figures (docs/content.md rule 2); none may reach a card. */
const RESUME_FIGURES = ["90%", "75%", "500ms", "2s"];

describe("SelectedWork", () => {
  it("is a labelled section the header's /#selected-work link can reach", () => {
    const { container } = render(<SelectedWork />);
    const section = container.querySelector("section#selected-work");
    expect(section).not.toBeNull();
    // An accessible name, so it is a real landmark rather than a generic div.
    expect(screen.getByRole("region", { name: "Selected work" })).toBe(section);
  });

  it("heads the section with an h2 and every card with an h3", () => {
    render(<SelectedWork />);
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(1);
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(
      work.length,
    );
    // Nothing in this section may claim the page's h1; the hero owns it.
    expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
  });

  it("renders one card per record, in work.ts file order", () => {
    render(<SelectedWork />);
    expect(
      screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent),
    ).toEqual(work.map((record) => record.problemHeadline));
  });

  it("makes each card's heading the single link to its case study", () => {
    render(<SelectedWork />);
    for (const record of work) {
      const link = screen.getByRole("link", { name: record.problemHeadline });
      expect(link).toHaveAttribute("href", `/work/${record.slug}`);
      // The link is the heading's content, not a wrapper around the whole card.
      expect(link.closest("h3")).not.toBeNull();
    }
    expect(screen.getAllByRole("link")).toHaveLength(work.length);
  });

  it("nests no interactive element inside another", () => {
    const { container } = render(<SelectedWork />);
    const interactive = "a[href], button, input, select, textarea, [tabindex]";
    const found = [...container.querySelectorAll<HTMLElement>(interactive)];
    expect(found).toHaveLength(work.length);
    for (const el of found) {
      expect(el.querySelector(interactive)).toBeNull();
      expect(el.tabIndex).toBeLessThanOrEqual(0);
    }
  });

  it("shows each record's summary, employer, role and stack", () => {
    render(<SelectedWork />);
    for (const record of work) {
      expect(screen.getByText(record.summary)).toBeInTheDocument();
      expect(screen.getAllByText(record.employer).length).toBeGreaterThan(0);
      expect(screen.getAllByText(record.role).length).toBeGreaterThan(0);
      expect(screen.getByText(record.stack.join(", "))).toBeInTheDocument();
    }
  });

  it("leaves the case study's scope facts to ScopeRow", () => {
    const { container } = render(<SelectedWork />);
    const text = container.textContent ?? "";
    for (const record of work) {
      expect(text).not.toContain(record.scope.duration);
      for (const owned of record.scope.whatIOwned) {
        expect(text).not.toContain(owned);
      }
    }
  });

  it("keeps the resume-only figures and any metric out of the cards", () => {
    const { container } = render(<SelectedWork />);
    // textContent, not innerHTML: a metric is visible copy, and innerHTML would
    // also scan Tailwind class names. "20,000+" is catalog scale, allowed anywhere.
    const text = container.textContent ?? "";
    for (const figure of RESUME_FIGURES) {
      expect(text).not.toContain(figure);
    }
    expect(text).not.toMatch(ANY_METRIC);
  });

  it("leaves the main landmark to the root layout", () => {
    render(<SelectedWork />);
    expect(screen.queryByRole("main")).toBeNull();
  });
});
