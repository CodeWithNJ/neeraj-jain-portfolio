import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import {
  AA_NORMAL_TEXT,
  SURFACE_TOKENS,
  TEXT_TOKENS,
  contrastRatio,
  parseThemeTokens,
  tokenValue,
  tokensIn,
} from "@/lib/design-tokens";

const root = process.cwd();
const css = readFileSync(join(root, "src/app/globals.css"), "utf8");
const tokens = parseThemeTokens(css);
const colour = (name: string) => tokenValue(tokens, `--color-${name}`);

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

  it("has exactly the two layout widths", () => {
    expect(tokensIn(tokens, "--container-")).toEqual([
      { name: "--container-reading", value: "45rem" },
      { name: "--container-wide", value: "68.75rem" },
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

// Raw values belong in globals.css only. This file and the contrast tests hold reference examples, so they are exempt.
const CHECKER_FILES = new Set([
  "src/app/globals.test.ts",
  "src/lib/design-tokens.test.ts",
]);
const TOKENS_FILE = "src/app/globals.css";

const RAW_COLOUR = new RegExp(
  [
    // #rgb, #rgba, #rrggbb, #rrggbbaa (not an in-page anchor such as href="#main")
    String.raw`(?:^|[^\w&])(?<!href=["'])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])`,
    String.raw`\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(`,
    // Arbitrary colour classes, e.g. bg-[red] or text-[#333]; sizes and var() are fine.
    String.raw`\b(?:bg|text|border|fill|stroke|outline|ring|decoration|from|via|to|caret|accent|divide|placeholder)-\[(?![\d.]|var\()`,
    // Named colours in style objects or SVG attributes.
    String.raw`\b(?:fill|stroke|color|background|backgroundColor|borderColor|stopColor|stop-color)\s*[:=]\s*\{?\s*["'](?!var\(|none\b|currentColor\b|transparent\b|inherit\b)[a-z]+["']`,
  ].join("|"),
  "i",
);

const BANNED_WEIGHT =
  /\bfont-(?:thin|extralight|light|medium|bold|extrabold|black)\b|\bfont-\[\d+\]|font-weight\s*[:=]\s*["']?(?!400\b|600\b|var\(|inherit\b|normal\b)\w|fontWeight\s*[:=]\s*\{?\s*["']?(?!400\b|600\b|var\()\w/;

// Shadows, gradients and blur are not part of this system.
const BANNED_EFFECT =
  /\bshadow-(?!none\b)[\w[]|\bbg-(?:linear|radial|conic|gradient)-|(?:box|text)-shadow\s*:|(?:boxShadow|textShadow)\s*:|(?:linear|radial|conic)-gradient\(|\bbackdrop-|\bblur-|filter\s*:\s*blur/;

// Spacing utilities must use a defined step; Tailwind silently emits nothing for others.
const SPACING_STEPS = new Set([0, 1, 2, 3, 4, 6, 8, 10, 12, 16, 20, 24, 32]);
const SPACING_CLASS =
  /(?<![\w-])-?(?:p[xytrblse]?|m[xytrblse]?|gap(?:-[xy])?|space-[xy]|w|h|min-[wh]|max-[wh]|size|inset(?:-[xy])?|top|right|bottom|left|translate-[xy]|scroll-[mp][xytrblse]?|indent|basis)-(\d+(?:\.\d+)?)(?![\w./-])/g;

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(tsx?|css|mdx?)$/.test(entry.name) ? [path] : [];
  });
}

function hits(file: string, pattern: RegExp): string[] {
  return (
    readFileSync(join(root, file), "utf8")
      .split("\n")
      // Token resets such as `--shadow-*: initial;` are allowed: they remove features.
      .flatMap((line, i) =>
        /^\s*--[\w-]+\*?\s*:\s*initial;/.test(line)
          ? []
          : pattern.test(line)
            ? [`${i + 1}: ${line.trim()}`]
            : [],
      )
  );
}

describe("source files", () => {
  const files = sourceFiles(join(root, "src"))
    .map((f) => relative(root, f))
    .filter((f) => !CHECKER_FILES.has(f));

  it("scans the source tree", () => {
    expect(files.length).toBeGreaterThan(10);
  });

  it.each(files.filter((f) => f !== TOKENS_FILE))(
    "%s has no raw colour values",
    (file) => {
      expect(hits(file, RAW_COLOUR)).toEqual([]);
    },
  );

  it.each(files)("%s uses only weights 400 and 600", (file) => {
    expect(hits(file, BANNED_WEIGHT)).toEqual([]);
  });

  it.each(files)("%s uses no shadows, gradients or blur", (file) => {
    expect(hits(file, BANNED_EFFECT)).toEqual([]);
  });

  it.each(files.filter((f) => f.endsWith(".tsx")))(
    "%s uses only defined spacing steps",
    (file) => {
      const text = readFileSync(join(root, file), "utf8");
      const bad = [...text.matchAll(SPACING_CLASS)].filter(
        ([, step]) => !SPACING_STEPS.has(Number(step)),
      );
      expect(bad.map(([cls]) => cls)).toEqual([]);
    },
  );
});

describe("the checks themselves", () => {
  it.each([
    ['className="bg-[#383838]"', true],
    ["color: #fff;", true],
    ["fill: rgb(0 0 0)", true],
    ["oklch(0.5 0.1 200)", true],
    ['className="text-[red]"', true],
    ['fill="white"', true],
    ['style={{ color: "black" }}', true],
    ['href="#main"', false],
    ['href="#add"', false],
    ["#add-section", false],
    ["&#123;", false],
    ['fill: "none"', false],
    ["text-[0.9em]", false],
    ['fill: "var(--color-text)"', false],
  ] as const)("raw colour: %s → %s", (sample, flagged) => {
    expect(RAW_COLOUR.test(sample)).toBe(flagged);
  });

  it.each([
    ['className="font-bold"', true],
    ["font-medium", true],
    ["font-[700]", true],
    ["font-weight: 700;", true],
    ['font-weight="700"', true],
    ["fontWeight: 500", true],
    ["fontWeight={700}", true],
    ['fontWeight: "bold"', true],
    ["font-semibold", false],
    ["font-weight: 600;", false],
    ["font-weight: inherit;", false],
    ["font-weight: var(--font-weight-normal);", false],
    ["--font-weight-normal: 400;", false],
  ] as const)("weight: %s → %s", (sample, flagged) => {
    expect(BANNED_WEIGHT.test(sample)).toBe(flagged);
  });

  it.each([
    ["shadow-md", true],
    ["shadow-[0_1px_2px]", true],
    ["bg-linear-to-r", true],
    ["box-shadow: 0 1px 0", true],
    ["boxShadow: x", true],
    ["linear-gradient(", true],
    ["backdrop-blur-sm", true],
    ["shadow-none", false],
    ["border-border", false],
  ] as const)("effect: %s → %s", (sample, flagged) => {
    expect(BANNED_EFFECT.test(sample)).toBe(flagged);
  });

  it("finds spacing classes with undefined steps", () => {
    const found = (s: string) =>
      [...s.matchAll(SPACING_CLASS)].map(([, step]) => Number(step));
    expect(found('className="h-5 px-6 -mt-7 gap-x-3"')).toEqual([5, 6, 7, 3]);
    expect(found('className="max-w-5xl w-1/2 grid-cols-2 h-[14px]"')).toEqual(
      [],
    );
  });
});
