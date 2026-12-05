import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/SiteShell";
import { profile } from "@/content/profile";
import { parseBuildYear } from "@/lib/build-year";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: profile.name,
  description: profile.positioning,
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
