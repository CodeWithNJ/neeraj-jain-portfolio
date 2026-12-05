import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import {
  AA_NORMAL_TEXT,
  SURFACE_TOKENS,
  TEXT_TOKENS,
  contrastRatio,
  parseThemeTokens,
  tokensIn,
} from "@/lib/design-tokens";

const root = process.cwd();
const css = readFileSync(join(root, "src/app/globals.css"), "utf8");
const tokens = parseThemeTokens(css);
const colour = (name: string) =>
  tokens.find((t) => t.name === `--color-${name}`)!.value;

describe("colour tokens", () => {
  it("defines exactly the semantic colour set", () => {
    expect(tokensIn(tokens, "--color-").map((t) => t.name)).toEqual([
      "--color-surface",
      "--color-surface-raised",
      "--color-surface-muted",
      "--color-text",
      "--color-text-muted",
      "--color-text-subtle",
      "--color-border",
      "--color-border-strong",
      "--color-accent",
      "--color-accent-hover",
    ]);
  });

  const pairs = TEXT_TOKENS.flatMap((fg) =>
    SURFACE_TOKENS.map((bg) => [fg, bg] as const),
  );

  it.each(pairs)("%s on %s clears WCAG AA (4.5:1)", (fg, bg) => {
    expect(contrastRatio(colour(fg), colour(bg))).toBeGreaterThanOrEqual(
      AA_NORMAL_TEXT,
    );
  });
});

describe("scale tokens", () => {
  it("has exactly the agreed spacing steps", () => {
    expect(tokensIn(tokens, "--spacing-").map((t) => t.name)).toEqual(
      [0, 1, 2, 3, 4, 6, 8, 10, 12, 16, 20, 24, 32].map(
        (n) => `--spacing-${n}`,
      ),
    );
    for (const { name, value } of tokensIn(tokens, "--spacing-")) {
      const step = Number(name.replace("--spacing-", ""));
      expect(value).toBe(`${step * 0.25}rem`);
    }
  });

  it("exposes only weights 400 and 600", () => {
    expect(tokensIn(tokens, "--font-weight-").map((t) => t.value)).toEqual([
      "400",
      "600",
    ]);
  });

  it("has no radius above 4px", () => {
    expect(tokensIn(tokens, "--radius-")).toEqual([
      { name: "--radius-sm", value: "2px" },
      { name: "--radius-md", value: "4px" },
    ]);
  });

  it("gives every type step a line height", () => {
    const steps = tokensIn(tokens, "--text-").map((t) => t.name);
    expect(steps).toEqual(
      ["caption", "meta", "body", "lead", "h3", "h2", "h1", "display"].map(
        (s) => `--text-${s}`,
      ),
    );
    for (const step of steps) {
      expect(tokens.some((t) => t.name === `${step}--line-height`)).toBe(true);
    }
  });
});

// Raw values belong in globals.css only. Exempt: the contrast tests' reference values and this checker's own examples.
const ALLOWED = new Set([
  "src/app/globals.css",
  "src/app/globals.test.ts",
  "src/lib/design-tokens.test.ts",
]);
const RAW_COLOUR =
  /(^|[^\w&])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i;
const BANNED_WEIGHT =
  /\bfont-(?:thin|extralight|light|medium|bold|extrabold|black)\b|font-weight:\s*(?!400\b|600\b|var\()\S|fontWeight:\s*["']?(?!400\b|600\b)\d/;

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(tsx?|css|mdx?)$/.test(entry.name) ? [path] : [];
  });
}

describe("source files", () => {
  const files = sourceFiles(join(root, "src")).map((f) => relative(root, f));

  it("scans the source tree", () => {
    expect(files.length).toBeGreaterThan(10);
  });

  it.each(files.filter((f) => !ALLOWED.has(f)))(
    "%s has no raw colour values",
    (file) => {
      const lines = readFileSync(join(root, file), "utf8").split("\n");
      const hits = lines
        .map((line, i) => [i + 1, line] as const)
        .filter(([, line]) => RAW_COLOUR.test(line));
      expect(hits).toEqual([]);
    },
  );

  it.each(files.filter((f) => !ALLOWED.has(f)))(
    "%s uses only weights 400 and 600",
    (file) => {
      expect(readFileSync(join(root, file), "utf8")).not.toMatch(BANNED_WEIGHT);
    },
  );

  it("the weight check catches banned weights", () => {
    for (const bad of [
      'className="font-bold"',
      "font-medium",
      "font-weight: 700;",
      "fontWeight: 500",
    ]) {
      expect(bad).toMatch(BANNED_WEIGHT);
    }
    for (const ok of [
      "font-semibold",
      "font-weight: 600;",
      "font-weight: var(--font-weight-normal);",
    ]) {
      expect(ok).not.toMatch(BANNED_WEIGHT);
    }
  });

  it("the raw-colour check catches each format", () => {
    for (const bad of [
      'className="bg-[#383838]"',
      "color: #fff;",
      "fill: rgb(0 0 0)",
      "oklch(0.5 0.1 200)",
    ]) {
      expect(bad).toMatch(RAW_COLOUR);
    }
    for (const ok of ['href="#main"', "#add-section", "&#123;"]) {
      expect(ok).not.toMatch(RAW_COLOUR);
    }
  });
});
