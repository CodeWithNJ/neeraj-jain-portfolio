import type { CaseStudy } from "@/content/schema";

/** Performance claims are resume-only (docs/content.md, rule 2). This row sits where a metrics row usually would. */
const PERFORMANCE_CLAIM = /\d+\s*%|\bms\b|\bp9[59]\b/;

type Fact = { label: string; value: string | string[] };

function facts({ scope, stack }: CaseStudy): Fact[] {
  return [
    ...(scope.catalogSize
      ? [{ label: "Catalog size", value: scope.catalogSize }]
      : []),
    { label: "Duration", value: scope.duration },
    { label: "Stack", value: stack.join(", ") },
    { label: "What I owned", value: scope.whatIOwned },
  ];
}

/**
 * Registered in place of ScopeRow so a body rendered without the page's binding fails with a
 * clear message instead of "cannot read properties of undefined".
 */
export function UnboundScopeRow(): never {
  throw new Error(
    "<ScopeRow /> must be bound by the case-study page (componentsFor in app/work/[slug]).",
  );
}

/**
 * 3–4 labelled scope facts from a work.ts record. In MDX, write `<ScopeRow />`: the case-study
 * page binds it to the current record. It never takes free-form values, only the record.
 */
export function ScopeRow({ work }: { work: CaseStudy }) {
  const rows = facts(work);

  // Runs in `next dev` and Vitest, not in `next build` (NODE_ENV is production there). The page
  // test renders every work.ts record, so that test is what enforces this; keep it.
  if (process.env.NODE_ENV !== "production") {
    const claim = rows
      .flatMap((f) => f.value)
      .find((v) => PERFORMANCE_CLAIM.test(v));
    if (claim) {
      throw new Error(
        `ScopeRow for "${work.slug}" contains a performance claim ("${claim}"). Metrics belong on /resume only.`,
      );
    }
  }

  return (
    <div role="group" aria-label="Scope" className="my-8">
      <dl className="grid gap-4 sm:grid-cols-2">
        {rows.map(({ label, value }) => (
          <div key={label}>
            <dt className="eyebrow">{label}</dt>
            <dd className="mt-1 text-meta">
              {Array.isArray(value) ? (
                <ul className="list-disc pl-4">
                  {value.map((v) => (
                    <li key={v}>{v}</li>
                  ))}
                </ul>
              ) : (
                value
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
