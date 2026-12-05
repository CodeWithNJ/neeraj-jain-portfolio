import { describe, expect, it } from "vitest";
import { contrastRatio, parseThemeTokens, tokensIn } from "./design-tokens";

describe("contrastRatio", () => {
  it("matches the WCAG reference values", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#ffffff", "#ffffff")).toBe(1);
    // #767676 on white is the well-known 4.54:1 AA threshold grey.
    expect(contrastRatio("#767676", "#ffffff")).toBeCloseTo(4.54, 2);
  });

  it("is symmetric", () => {
    expect(contrastRatio("#1d4e6e", "#fbfaf7")).toBe(
      contrastRatio("#fbfaf7", "#1d4e6e"),
    );
  });

  it("rejects values that are not #rrggbb", () => {
    expect(() => contrastRatio("red", "#ffffff")).toThrow();
  });
});

describe("parseThemeTokens", () => {
  const css = `@theme {
  --color-*: initial;
  --color-a: #111111;
  --text-h1: 2rem;
  --text-h1--line-height: 1.1;
}
@theme static inline {
  --font-sans: var(--x), sans-serif;
}
:root { --not-a-token: 1px; }`;

  it("reads @theme blocks with any options, skipping resets", () => {
    expect(parseThemeTokens(css).map((t) => t.name)).toEqual([
      "--color-a",
      "--text-h1",
      "--text-h1--line-height",
      "--font-sans",
    ]);
  });

  it("filters a namespace without modifiers", () => {
    expect(tokensIn(parseThemeTokens(css), "--text-")).toEqual([
      { name: "--text-h1", value: "2rem" },
    ]);
  });
});
