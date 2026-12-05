import type { MDXComponents } from "mdx/types";
import { Edge, Node } from "@/components/diagram";
import { Callout } from "./Callout";
import { Diagram } from "./Diagram";
import { elements } from "./elements";
import { Figure } from "./Figure";
import { UnboundScopeRow } from "./ScopeRow";

/** Everything a case-study body can use. Returned by src/mdx-components.tsx and passed explicitly by pages. */
export const mdxComponents = {
  ...elements,
  Callout,
  Figure,
  // The page swaps in a ScopeRow bound to its record (see app/work/[slug]).
  ScopeRow: UnboundScopeRow,
  Diagram,
  Node,
  Edge,
} satisfies MDXComponents;
