import { IBM_Plex_Mono, Inter, Source_Serif_4 } from "next/font/google";

// Self-hosted at build time by next/font: no request to Google at runtime.
// adjustFontFallback (on by default) sizes the local fallback to match, so swapping fonts causes no layout shift.

/** Display headings and lead paragraphs. Variable, with optical sizing. */
export const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  display: "swap",
  axes: ["opsz"],
  variable: "--font-source-serif",
});

/** UI, body text, navigation. Variable. */
export const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

/** Metadata labels, stack chips, dates, eyebrows. Not variable: load the two system weights. */
export const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "600"],
  variable: "--font-plex-mono",
});

export const fontVariables = [
  sourceSerif.variable,
  inter.variable,
  plexMono.variable,
].join(" ");
