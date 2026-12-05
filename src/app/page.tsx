import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { JsonLd } from "@/components/seo/JsonLd";
import { profile } from "@/content/profile";
import { pageMetadata, personJsonLd, staticPages } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(staticPages.home);

// Placeholder until the home page ticket. The root layout owns <main>; this owns the page's one h1.
export default function Home() {
  return (
    <Container className="py-16">
      <JsonLd data={personJsonLd()} />
      <h1 className="font-serif text-h1 font-semibold">{profile.name}</h1>
    </Container>
  );
}
