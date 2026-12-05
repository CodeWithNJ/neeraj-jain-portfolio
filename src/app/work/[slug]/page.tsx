import { notFound } from "next/navigation";
import { Container } from "@/components/layout/Container";
import { mdxComponents } from "@/components/mdx";
import { ScopeRow } from "@/components/mdx/ScopeRow";
import { loadCaseStudyBody } from "@/content/case-study-body";
import type { CaseStudy } from "@/content/schema";
import { work } from "@/content/work";

export function generateStaticParams() {
  return work.map(({ slug }) => ({ slug }));
}

/** `<ScopeRow />` in a body renders this page's record, so bodies never repeat the slug. */
function componentsFor(record: CaseStudy) {
  return {
    ...mdxComponents,
    ScopeRow: () => <ScopeRow work={record} />,
  };
}

// Minimal on purpose: headline and body only. The template's design is PORT-13.
export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const record = work.find((w) => w.slug === slug);
  if (!record) notFound();

  const Body = await loadCaseStudyBody(record.slug);
  return (
    <Container className="py-16">
      <h1 className="font-serif text-h1 font-semibold">
        {record.problemHeadline}
      </h1>
      <div className="mt-8 prose-measure">
        <Body components={componentsFor(record)} />
      </div>
    </Container>
  );
}
