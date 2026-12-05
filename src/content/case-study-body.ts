import type { MDXContent } from "mdx/types";

/**
 * Loads src/content/work/<slug>.mdx. Only pass a slug from work.ts: it becomes part of an import
 * path. work.ts stays the single source of truth; the .mdx file is the body and has no frontmatter.
 */
export async function loadCaseStudyBody(slug: string): Promise<MDXContent> {
  const body = await import(`./work/${slug}.mdx`);
  return body.default;
}
