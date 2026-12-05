import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { profile } from "@/content/profile";
import { Container } from "./Container";
import { NavLinks, NavList } from "./NavLinks";
import { SiteFooter } from "./SiteFooter";
import { SiteShell } from "./SiteShell";

const pathname = vi.hoisted(() => ({ current: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname.current }));

beforeEach(() => {
  pathname.current = "/";
});

const INTERACTIVE = "a[href], button, input, select, textarea, [tabindex]";

describe("Container", () => {
  it("centres content with gutters at either width", () => {
    render(
      <>
        <Container>prose</Container>
        <Container width="wide">wide</Container>
      </>,
    );
    expect(screen.getByText("prose")).toHaveClass(
      "max-w-reading",
      "mx-auto",
      "px-6",
    );
    expect(screen.getByText("wide")).toHaveClass(
      "max-w-wide",
      "mx-auto",
      "px-6",
    );
  });
});

describe("NavLinks", () => {
  it("marks only the current route with aria-current", () => {
    pathname.current = "/about";
    render(<NavLinks items={profile.nav} />);
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    for (const name of ["Work", "Resume"]) {
      expect(screen.getByRole("link", { name })).not.toHaveAttribute(
        "aria-current",
      );
    }
  });

  it("marks nothing on the home page, including the Work fragment link", () => {
    render(<NavLinks items={profile.nav} />);
    expect(document.querySelector("[aria-current]")).toBeNull();
  });

  it("renders the same links with nothing marked as the Suspense fallback", () => {
    render(<NavList items={profile.nav} pathname={null} />);
    expect(screen.getAllByRole("link").map((a) => a.textContent)).toEqual(
      profile.nav.map((n) => n.label),
    );
    expect(document.querySelector("[aria-current]")).toBeNull();
  });

  it("keeps validated content (and zod) out of the client bundle", () => {
    const source = readFileSync(join(__dirname, "NavLinks.tsx"), "utf8");
    const contentImports = source.match(/^import(?! type).*@\/content\//gm);
    expect(contentImports).toBeNull();
  });
});

describe("SiteFooter", () => {
  it("shows the email as visible text inside a mailto link", () => {
    render(<SiteFooter year={2026} />);
    const email = screen.getByRole("link", { name: profile.email });
    expect(email).toHaveAttribute("href", `mailto:${profile.email}`);
    expect(email).toHaveTextContent(profile.email);
  });

  it("links GitHub (labelled with the handle), LinkedIn and both resumes", () => {
    render(<SiteFooter year={2026} />);
    expect(screen.getByRole("link", { name: /CodeWithNJ/ })).toHaveAttribute(
      "href",
      profile.github,
    );
    expect(screen.getByRole("link", { name: /LinkedIn/ })).toHaveAttribute(
      "href",
      profile.linkedin,
    );
    for (const resume of profile.resumes) {
      expect(screen.getByRole("link", { name: resume.label })).toHaveAttribute(
        "href",
        resume.href,
      );
    }
  });

  it("prints the year it is given, and no forms or buttons", () => {
    const { container } = render(<SiteFooter year={2031} />);
    expect(screen.getByText(`© 2031 ${profile.name}`)).toBeInTheDocument();
    expect(container.querySelector("form, button, input")).toBeNull();
  });
});

describe("SiteShell", () => {
  const renderShell = () =>
    render(
      <SiteShell year={2026}>
        <p>page</p>
      </SiteShell>,
    );

  it("has one header, main#main and footer, and no h1", () => {
    renderShell();
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
  });

  it("tabs through skip link, name, nav, then footer, in DOM order", () => {
    const { container } = renderShell();
    const order = [...container.querySelectorAll<HTMLElement>(INTERACTIVE)];
    expect(order.some((el) => el.tabIndex > 0)).toBe(false);
    expect(order.map((el) => el.textContent)).toEqual([
      "Skip to content",
      profile.name,
      ...profile.nav.map((n) => n.label),
      profile.email,
      "CodeWithNJ on GitHub",
      "LinkedIn",
      ...profile.resumes.map((r) => r.label),
    ]);
    expect(order[0]).toHaveAttribute("href", "#main");
    expect(order[1]).toHaveAttribute("href", "/");
  });

  it("nests no interactive element inside another", () => {
    const { container } = renderShell();
    for (const el of container.querySelectorAll(INTERACTIVE)) {
      expect(el.querySelector(INTERACTIVE)).toBeNull();
    }
  });

  it("has a static header with a single hairline", () => {
    renderShell();
    const header = screen.getByRole("banner");
    expect(header).toHaveClass("border-b", "border-border");
    expect(header.className).not.toMatch(/\b(sticky|fixed)\b/);
  });
});
