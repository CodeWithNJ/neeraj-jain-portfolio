import Link from "next/link";
import { Container } from "@/components/layout/Container";
import type { CaseStudy } from "@/content/schema";
import { work } from "@/content/work";

const HEADING_ID = "selected-work-heading";

/**
 * One teaser per case study. The heading is the only link, so there is nothing to nest
 * inside it and no whole-card click target. Scope facts (catalog size, duration, what I
 * owned) belong to the case-study page's ScopeRow, so they are deliberately absent here.
 */
function WorkCard({ record }: { record: CaseStudy }) {
  return (
    <li className="border-b border-border py-8">
      <h3 className="max-w-reading font-serif text-h3 font-semibold">
        <Link href={`/work/${record.slug}`} className="underline">
          {record.problemHeadline}
        </Link>
      </h3>
      <p className="mt-3 prose-measure text-text-muted">{record.summary}</p>
      <ul className="mt-4 flex flex-col gap-1 text-meta text-text-subtle sm:flex-row sm:flex-wrap sm:gap-x-6">
        <li>{record.employer}</li>
        <li>{record.role}</li>
        <li>{record.stack.join(", ")}</li>
      </ul>
    </li>
  );
}

/**
 * The home page's work section, and the target of the header's /#selected-work link.
 * Records render in work.ts file order, which is deliberate: the two Repill records lead
 * and MyOperator follows. Never sort, filter or slice them here.
 */
export function SelectedWork() {
  return (
    <Container width="wide" className="py-20">
      <section
        id="selected-work"
        aria-labelledby={HEADING_ID}
        className="scroll-mt-8"
      >
        <h2 id={HEADING_ID} className="font-serif text-h2 font-semibold">
          Selected work
        </h2>
        <ul className="mt-10 border-t border-border">
          {work.map((record) => (
            <WorkCard key={record.slug} record={record} />
          ))}
        </ul>
      </section>
    </Container>
  );
}
