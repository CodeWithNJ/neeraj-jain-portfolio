import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/SiteShell";
import { parseBuildYear } from "@/lib/build-year";
import { staticPages } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { fontVariables } from "./fonts";
import "./globals.css";

// Defaults only; every page sets its own title, canonical and OG via pageMetadata (src/lib/seo.ts).
// metadataBase resolves the relative /og image URLs.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: staticPages.home.title,
  description: staticPages.home.description,
};

// Inlined by next.config.ts `env` at build time, so the year never changes on the client.
const BUILD_YEAR = parseBuildYear(process.env.BUILD_YEAR);

export default function RootLayout({ children }: LayoutProps<"/">) {
  // Font variables sit on <html> because --font-sans etc. resolve at :root (globals.css).
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-surface font-sans text-text">
        <SiteShell year={BUILD_YEAR}>{children}</SiteShell>
      </body>
    </html>
  );
}
