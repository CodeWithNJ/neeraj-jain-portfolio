import type { MDXContent } from "mdx/types";
import type { CaseStudy } from "./schema";

/**
 * Loads src/content/work/<slug>.mdx for a work.ts record. It takes the record, not a string, so a
 * raw route param can never reach the import path. The .mdx file is the body; it has no frontmatter.
 */
export async function loadCaseStudyBody({
  slug,
}: CaseStudy): Promise<MDXContent> {
  const body = await import(`./work/${slug}.mdx`);
  return body.default;
}
