import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageMetadata, personJsonLd, staticPages } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(staticPages.home);

// The root layout owns <main>; the hero owns the page's one h1. Sections below it are later tickets.
export default function Home() {
  return (
    <>
      <JsonLd data={personJsonLd()} />
      <Hero />
    </>
  );
}
