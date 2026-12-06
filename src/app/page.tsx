import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { SelectedWork } from "@/components/home/SelectedWork";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageMetadata, personJsonLd, staticPages } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(staticPages.home);

// The root layout owns <main>; the hero owns the page's one h1. Capabilities and the
// about teaser follow selected work in later tickets.
export default function Home() {
  return (
    <>
      <JsonLd data={personJsonLd()} />
      <Hero />
      <SelectedWork />
    </>
  );
}
