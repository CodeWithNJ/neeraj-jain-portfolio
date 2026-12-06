import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { work } from "@/content/work";
import { ANY_METRIC } from "@/lib/metrics";
import { SelectedWork } from "./SelectedWork";

/** The resume-only figures (docs/content.md rule 2); none may reach a card. */
const RESUME_FIGURES = ["90%", "75%", "500ms", "2s"];

/** The <li> a record's heading sits in, so meta can be asserted per card. */
const cardFor = (headline: string) =>
  screen
    .getByRole("heading", { level: 3, name: headline })
    .closest("li") as HTMLElement;

/** Each card's employer, in rendered order: its meta list's first item. */
const employersInOrder = () =>
  work.map(
    (record) =>
      cardFor(record.problemHeadline).querySelectorAll("li")[0]?.textContent,
  );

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

  it("leads with the Repill records and puts MyOperator last", () => {
    render(<SelectedWork />);
    const employers = employersInOrder();
    // Deliberate positioning (docs/content.md): Repill is the centrepiece. File order happens
    // to equal slug order, so the headline assertion above would survive a sort by slug;
    // this is the one that fails if the records are ever re-sorted by employer or period.
    expect(employers.at(-1)).toBe("MyOperator");
    expect(employers.indexOf("MyOperator")).toBeGreaterThan(
      employers.lastIndexOf("Repill"),
    );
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

  it("marks links by more than colour, and nests no link in another", () => {
    const { container } = render(<SelectedWork />);
    // Colour alone must not be what marks a link (WCAG 1.4.1), as mdx/elements.tsx states.
    for (const link of container.querySelectorAll("a")) {
      expect(link).toHaveClass("underline");
    }
    expect(container.querySelector("a a")).toBeNull();
    expect(
      container.querySelector('[tabindex]:not([tabindex="-1"])'),
    ).toBeNull();
  });

  it("shows each record's own summary, employer, role and stack", () => {
    render(<SelectedWork />);
    for (const record of work) {
      // Scoped to the card, so rendering one record's meta three times would fail.
      const text = cardFor(record.problemHeadline).textContent ?? "";
      expect(text).toContain(record.summary);
      expect(text).toContain(record.employer);
      expect(text).toContain(record.role);
      expect(text).toContain(record.stack.join(", "));
    }
  });

  it("leaves the case study's scope facts to ScopeRow", () => {
    const { container } = render(<SelectedWork />);
    // Structural, so a reworded scope field can't quietly start leaking: ScopeRow renders a
    // <dl> inside role="group" aria-label="Scope" (see mdx/ScopeRow.tsx).
    expect(container.querySelector('dl, [role="group"]')).toBeNull();
    const text = container.textContent ?? "";
    for (const record of work) {
      expect(text).not.toContain(record.scope.duration);
      if (record.scope.catalogSize) {
        expect(text).not.toContain(record.scope.catalogSize);
      }
      for (const owned of record.scope.whatIOwned) {
        expect(text).not.toContain(owned);
      }
    }
  });

  it("keeps the resume-only figures and any metric out of the cards", () => {
    const { container } = render(<SelectedWork />);
    // textContent, not innerHTML: a metric is visible copy, and innerHTML would also scan
    // Tailwind class names. "20,000+" is catalog scale, which rule 2 allows anywhere.
    const text = container.textContent ?? "";
    for (const figure of RESUME_FIGURES) {
      expect(text).not.toContain(figure);
    }
    expect(text).not.toMatch(ANY_METRIC);
    // textContent can't see attributes, so check the ones that carry copy.
    for (const el of container.querySelectorAll("[aria-label], [title], img")) {
      const attrs = ["aria-label", "title", "alt"]
        .map((a) => el.getAttribute(a) ?? "")
        .join(" ");
      expect(attrs).not.toMatch(ANY_METRIC);
    }
  });

  it("leaves the main landmark to the root layout", () => {
    render(<SelectedWork />);
    expect(screen.queryByRole("main")).toBeNull();
  });
});
