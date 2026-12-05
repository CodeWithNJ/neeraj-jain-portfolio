import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { profile } from "@/content/profile";
import Home from "./page";

describe("Home page (placeholder)", () => {
  it("renders exactly one h1", () => {
    render(<Home />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      profile.name,
    );
  });

  it("leaves the main landmark to the root layout", () => {
    render(<Home />);
    expect(screen.queryByRole("main")).toBeNull();
  });
});
