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
 * 3–4 labelled scope facts from a work.ts record. In MDX, write `<ScopeRow />`: the case-study
 * page binds it to the current record. It never takes free-form values, only the record.
 */
export function ScopeRow({ work }: { work: CaseStudy }) {
  const rows = facts(work);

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
