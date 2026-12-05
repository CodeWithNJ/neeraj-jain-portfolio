// Reads design tokens from the CSS @theme blocks and computes WCAG contrast.
// globals.css stays the single source of truth; nothing here repeats a value.

export type Token = { name: string; value: string };

const THEME_BLOCK = /@theme(?:\s+\w+)*\s*\{([\s\S]*?)\n\}/g;
const DECLARATION = /^\s*(--[\w-]+)\s*:\s*([^;]+);/gm;

/** Every custom property declared in an @theme block, in source order. Resets (`initial`) are skipped. */
export function parseThemeTokens(css: string): Token[] {
  const tokens: Token[] = [];
  for (const [, block] of css.matchAll(THEME_BLOCK)) {
    for (const [, name, value] of block.matchAll(DECLARATION)) {
      if (name.includes("*") || value.trim() === "initial") continue;
      tokens.push({ name, value: value.trim() });
    }
  }
  return tokens;
}

/** Tokens in one namespace, e.g. "--color-", minus modifiers such as "--text-h1--line-height". */
export function tokensIn(tokens: Token[], prefix: string): Token[] {
  return tokens.filter(
    (t) => t.name.startsWith(prefix) && !t.name.slice(2).includes("--"),
  );
}

/** Value of one token; throws if it is missing so a renamed token fails loudly. */
export function tokenValue(tokens: Token[], name: string): string {
  const token = tokens.find((t) => t.name === name);
  if (!token) throw new Error(`token ${name} missing from globals.css`);
  return token.value;
}

function hexToRgb(hex: string): [number, number, number] {
  const match = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) throw new Error(`expected #rrggbb, got "${hex}"`);
  const n = Number.parseInt(match[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** WCAG 2.x relative luminance. */
export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.x contrast ratio, 1 to 21. */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [relativeLuminance(a), relativeLuminance(b)].sort(
    (x, y) => y - x,
  );
  return (hi + 0.05) / (lo + 0.05);
}

/** Text colours and the surfaces they may sit on. Every pair must clear AA (4.5:1). */
export const TEXT_TOKENS = [
  "text",
  "text-muted",
  "text-subtle",
  "accent",
  "accent-hover",
] as const;
export const SURFACE_TOKENS = [
  "surface",
  "surface-raised",
  "surface-muted",
] as const;
export const AA_NORMAL_TEXT = 4.5;
