import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { profile } from "@/content/profile";
import { work } from "@/content/work";
import Home from "./page";

describe("Home page", () => {
  it("renders exactly one h1", () => {
    render(<Home />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      profile.name,
    );
  });

  it("embeds Person JSON-LD with no telephone", () => {
    render(<Home />);
    const scripts = document.querySelectorAll(
      'script[type="application/ld+json"]',
    );
    expect(scripts).toHaveLength(1);
    const data = JSON.parse(scripts[0].textContent ?? "");
    expect(data).toMatchObject({ "@type": "Person", name: profile.name });
    expect(data).not.toHaveProperty("telephone");
  });

  it("renders the hero itself, not a bare heading", () => {
    render(<Home />);
    expect(screen.getByText(profile.positioning)).toBeInTheDocument();
    // Hero links first, then one per case study: this pins section order too.
    expect(
      screen.getAllByRole("link").map((a) => a.getAttribute("href")),
    ).toEqual([
      `mailto:${profile.email}`,
      profile.github,
      profile.linkedin,
      ...work.map((record) => `/work/${record.slug}`),
    ]);
  });

  it("gives the header's /#selected-work link something to land on", () => {
    const { container } = render(<Home />);
    expect(container.querySelector("#selected-work")).not.toBeNull();
    expect(
      screen.getByRole("region", { name: "Selected work" }),
    ).toBeInTheDocument();
  });

  it("keeps heading order h1 then h2 then h3", () => {
    const { container } = render(<Home />);
    expect(
      [...container.querySelectorAll("h1, h2, h3")].map((h) => h.tagName),
    ).toEqual(["H1", "H2", ...work.map(() => "H3")]);
  });

  it("leaves the main landmark to the root layout", () => {
    render(<Home />);
    expect(screen.queryByRole("main")).toBeNull();
  });
});
