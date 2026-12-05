import type { MDXComponents } from "mdx/types";
import { mdxComponents } from "@/components/mdx";

// Required by @next/mdx with the App Router. Pages also pass these explicitly (see app/work/[slug]).
export function useMDXComponents(): MDXComponents {
  return mdxComponents;
}
