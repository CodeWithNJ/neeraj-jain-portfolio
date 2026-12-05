import type { ComponentProps } from "react";
import { Diagram as DiagramFrame } from "@/components/diagram";

/** The PORT-5 diagram frame, spaced for a case-study body. Nodes and edges are the PORT-5 primitives. */
export function Diagram(props: ComponentProps<typeof DiagramFrame>) {
  return (
    <div className="my-8">
      <DiagramFrame {...props} />
    </div>
  );
}
