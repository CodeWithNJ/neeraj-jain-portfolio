import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { parseThemeTokens, tokenValue } from "@/lib/design-tokens";
import { allSeoEntries } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

/*
 * Open Graph images: GET /og?title=…&eyebrow=…, 1200×630 PNG.
 * Only title/eyebrow pairs from the SEO table (src/lib/seo.ts) render, so the image can never show
 * arbitrary text or a metric (docs/content.md, rule 2). Anything else is a 400.
 * Satori reads neither next/font nor CSS variables: fonts are OFL TTFs in src/assets/fonts, and
 * colours are read from the tokens in globals.css.
 */

const root = process.cwd();
const [serif, mono, css] = await Promise.all([
  readFile(join(root, "src/assets/fonts/SourceSerif4Display-Semibold.ttf")),
  readFile(join(root, "src/assets/fonts/IBMPlexMono-Regular.ttf")),
  readFile(join(root, "src/app/globals.css"), "utf8"),
]);

const tokens = parseThemeTokens(css);
const colour = (name: string) => tokenValue(tokens, `--color-${name}`);
const SERIF = "Source Serif 4";
const MONO = "IBM Plex Mono";
const HOST = new URL(SITE_URL).host;

const key = (title: string, eyebrow: string) =>
  JSON.stringify([title, eyebrow]);
const allowed = new Set(
  allSeoEntries().map(({ og }) => key(og.title, og.eyebrow ?? "")),
);

export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const title = params.get("title") ?? "";
  const eyebrow = params.get("eyebrow") ?? "";
  if (!allowed.has(key(title, eyebrow))) {
    return new Response("Unknown OG image", { status: 400 });
  }

  const label = {
    fontFamily: MONO,
    fontSize: 24,
    letterSpacing: "0.08em",
    color: colour("text-muted"),
  };

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        backgroundColor: colour("surface"),
        color: colour("text"),
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        {eyebrow && (
          <div style={{ ...label, textTransform: "uppercase" }}>{eyebrow}</div>
        )}
        <div
          style={{
            fontFamily: SERIF,
            fontWeight: 600,
            fontSize: title.length > 60 ? 64 : 88,
            lineHeight: 1.12,
            letterSpacing: "-0.01em",
            textWrap: "balance",
          }}
        >
          {title}
        </div>
      </div>
      <div style={label}>{HOST}</div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: SERIF, data: serif, weight: 600, style: "normal" },
        { name: MONO, data: mono, weight: 400, style: "normal" },
      ],
    },
  );
}
