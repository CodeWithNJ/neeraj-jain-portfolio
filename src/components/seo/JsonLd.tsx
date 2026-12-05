import { jsonLdHtml } from "@/lib/seo";

/** Structured data for search engines. jsonLdHtml escapes `<`, so the inner HTML is safe. */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLdHtml(data) }}
    />
  );
}
