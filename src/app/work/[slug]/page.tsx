import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/Container";
import { mdxComponents } from "@/components/mdx";
import { ScopeRow } from "@/components/mdx/ScopeRow";
import { JsonLd } from "@/components/seo/JsonLd";
import { loadCaseStudyBody } from "@/content/case-study-body";
import type { CaseStudy } from "@/content/schema";
import { work } from "@/content/work";
import { articleJsonLd, caseStudySeo, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return work.map(({ slug }) => ({ slug }));
}

const recordFor = (slug: string) => work.find((w) => w.slug === slug);

/** Each case study gets its own title (WCAG 2.4.2), canonical and OG image. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const record = recordFor((await params).slug);
  return record ? pageMetadata(caseStudySeo(record)) : {};
}

/** `<ScopeRow />` in a body renders this page's record, so bodies never repeat the slug. */
function componentsFor(record: CaseStudy) {
  return {
    ...mdxComponents,
    ScopeRow: () => <ScopeRow work={record} />,
  };
}

// Minimal on purpose: headline and body only. The template's design is PORT-13.
export default async function CaseStudyPage({ params }: Props) {
  const record = recordFor((await params).slug);
  if (!record) notFound();

  const Body = await loadCaseStudyBody(record);
  return (
    <Container className="py-16">
      <JsonLd data={articleJsonLd(record)} />
      <h1 className="font-serif text-h1 font-semibold">
        {record.problemHeadline}
      </h1>
      <div className="mt-8 prose-measure">
        <Body components={componentsFor(record)} />
      </div>
    </Container>
  );
}
