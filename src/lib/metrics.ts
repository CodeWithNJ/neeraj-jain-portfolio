// Rule 2 in docs/content.md: performance metrics live in experience.ts (/resume) only.
// Shared by the content tests and the SEO tests (titles, descriptions, OG image text).

/** The two known resume figures. */
export const METRIC = /\b(90|75)\s*(%|percent)/i;

/** Any percentage, duration or multiplier claim. Catalog scale ("20,000+") is allowed. */
export const ANY_METRIC =
  /%|\bpercent\b|\d+\s*ms\b|\bmilli ?seconds?\b|\d+(\.\d+)?\s*s\b|\bseconds?\b|\d+(\.\d+)?\s*x\b|\bsub-second\b|\bhalved\b/i;
