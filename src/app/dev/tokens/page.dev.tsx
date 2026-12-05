import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Diagram, Edge, Node, anchor, box } from "@/components/diagram";
import {
  AA_NORMAL_TEXT,
  contrastRatio,
  parseThemeTokens,
  tokensIn,
} from "@/lib/design-tokens";

// Dev-only review page (see pageExtensions in next.config.ts). Not built for production.
// Values are read from globals.css so this page can never drift from the real tokens.

export const metadata: Metadata = {
  title: "Design tokens",
  robots: { index: false, follow: false },
};

const FAMILIES = [
  { name: "Serif — Source Serif 4", variable: "--font-serif" },
  { name: "Sans — Inter", variable: "--font-sans" },
  { name: "Mono — IBM Plex Mono", variable: "--font-mono" },
] as const;

const SAMPLE = "Designing the schema for a 20,000+ product catalog";

const PROSE = [
  "This page is the reference for every token in the system. If a colour, size or space is not shown here, it does not exist, and the build will tell you so: a test scans the source tree for raw colour values and fails if it finds one outside the stylesheet that defines the tokens.",
  "The direction is quiet and editorial. Type carries the hierarchy, whitespace carries the structure, and a single hairline rule is the strongest separator the system allows. There are no shadows, no gradients and no rounded cards. When a layout feels flat, the fix is more space or a clearer heading, not an effect.",
  "Three families divide the work. Source Serif 4 sets display headings and lead paragraphs, where its optical sizing keeps large type crisp without feeling heavy. Inter sets body text and interface labels, at seventeen pixels rather than sixteen, because long-form reading benefits from a slightly larger size. IBM Plex Mono is reserved for metadata: dates, stack names, and the small uppercase eyebrows that label each section.",
  "Only two weights exist, regular and semibold. Limiting the weights forces hierarchy to come from size, family and space, which is where an editorial layout gets its calm. A bold that is only slightly heavier than its neighbour rarely helps a reader; a change of size or a step of whitespace almost always does.",
  "Colour is nearly monochrome. A warm paper white sits behind near-black text, with two quieter greys for secondary and tertiary information. Every text colour clears the WCAG AA contrast ratio of 4.5:1 against every surface it may appear on, and the ratios on this page are computed from the live token values rather than copied by hand. The single accent, a deep ink blue, is used for links and focus rings only. Spending it anywhere else would make it harder to see where you can act.",
  "Spacing follows a four-pixel base with a fixed set of steps. Odd sizes such as twenty or twenty-eight pixels simply do not exist, so two components built months apart still share one rhythm. Large steps separate sections; small steps group related lines.",
  "Line length is capped at sixty-eight characters through the prose-measure utility, which every long-form block on the site uses. This paragraph is set with it. Read it at full width on a large screen and the line should still end before your eye has to search for the start of the next one.",
];

export default function TokensPage() {
  const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");
  const tokens = parseThemeTokens(css);
  const value = (name: string) => tokens.find((t) => t.name === name)!.value;
  const surface = value("--color-surface");
  const text = value("--color-text");

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-24 px-6 py-24">
      <header className="flex flex-col gap-4">
        <p className="eyebrow">Dev · PORT-5</p>
        <h1 className="font-serif text-display font-semibold">Design tokens</h1>
        <p className="prose-measure text-lead text-text-muted">
          Every token in <code className="font-mono">globals.css</code>, read
          live from the stylesheet.
        </p>
      </header>

      <Section label="Colour" title="Colour and contrast">
        <ul className="grid gap-6 sm:grid-cols-2">
          {tokensIn(tokens, "--color-").map(({ name, value: hex }) => {
            const vsSurface = contrastRatio(hex, surface);
            const vsText = contrastRatio(hex, text);
            return (
              <li key={name} className="flex items-start gap-4">
                <span
                  className="h-16 w-16 shrink-0 rounded-sm border border-border"
                  style={{ backgroundColor: `var(${name})` }}
                />
                <span className="flex flex-col gap-1">
                  <code className="font-mono text-meta">{name}</code>
                  <span className="font-mono text-caption text-text-muted">
                    {hex.toUpperCase()}
                  </span>
                  <span className="font-mono text-caption text-text-muted">
                    vs surface {format(vsSurface)}
                    {vsSurface >= AA_NORMAL_TEXT ? " · AA" : ""} · vs text{" "}
                    {format(vsText)}
                    {vsText >= AA_NORMAL_TEXT ? " · AA" : ""}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section label="Type" title="Type scale">
        <div className="flex flex-col gap-16">
          {FAMILIES.map((family) => (
            <div key={family.variable} className="flex flex-col gap-6">
              <p className="eyebrow">{family.name}</p>
              {tokensIn(tokens, "--text-")
                .slice()
                .reverse()
                .map(({ name, value: size }) => (
                  <div
                    key={name}
                    className="flex flex-col gap-1 border-t border-border pt-3"
                  >
                    <span className="font-mono text-caption text-text-subtle">
                      {name} · {size} · line-height{" "}
                      {value(`${name}--line-height`)}
                    </span>
                    <span
                      style={{
                        fontFamily: `var(${family.variable})`,
                        fontSize: `var(${name})`,
                        lineHeight: `var(${name}--line-height)`,
                      }}
                    >
                      {SAMPLE}
                    </span>
                  </div>
                ))}
            </div>
          ))}
        </div>
      </Section>

      <Section label="Weight" title="Two weights">
        <div className="grid gap-6 sm:grid-cols-3">
          {FAMILIES.map((family) => (
            <div key={family.variable} className="flex flex-col gap-2">
              <p className="eyebrow">{family.name}</p>
              {tokensIn(tokens, "--font-weight-").map(({ name, value: w }) => (
                <span
                  key={name}
                  className="text-lead"
                  style={{
                    fontFamily: `var(${family.variable})`,
                    fontWeight: `var(${name})`,
                  }}
                >
                  {w} — {name.replace("--font-weight-", "")}
                </span>
              ))}
            </div>
          ))}
        </div>
      </Section>

      <Section label="Space" title="Spacing (4px base)">
        <ul className="flex flex-col gap-3">
          {tokensIn(tokens, "--spacing-").map(({ name, value: size }) => (
            <li key={name} className="flex items-center gap-4">
              <code className="w-32 shrink-0 font-mono text-caption text-text-muted">
                {name} · {size}
              </code>
              <span
                className="h-2 bg-text-subtle"
                style={{ width: `var(${name})` }}
              />
            </li>
          ))}
        </ul>
      </Section>

      <Section label="Radius" title="Radii">
        <div className="flex gap-8">
          {tokensIn(tokens, "--radius-").map(({ name, value: r }) => (
            <div key={name} className="flex flex-col gap-2">
              <span
                className="h-16 w-24 border border-border-strong bg-surface-muted"
                style={{ borderRadius: `var(${name})` }}
              />
              <code className="font-mono text-caption text-text-muted">
                {name} · {r}
              </code>
            </div>
          ))}
        </div>
      </Section>

      <Section label="Utilities" title="Eyebrow, links and focus">
        <div className="flex flex-col gap-4">
          <p className="eyebrow">Selected work</p>
          <p>
            A <a href="#prose">link in body text</a> uses the accent. Press Tab
            to see the focus ring on it and on this{" "}
            <button
              type="button"
              className="rounded-sm border border-border-strong px-2"
            >
              button
            </button>
            .
          </p>
        </div>
      </Section>

      <Section label="Prose" title="Prose measure (68ch)" id="prose">
        <div className="prose-measure flex flex-col gap-6">
          {PROSE.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </div>
      </Section>

      <Section label="Diagram" title="Diagram primitives">
        <SampleDiagram />
      </Section>
    </main>
  );
}

function Section({
  label,
  title,
  id,
  children,
}: {
  label: string;
  title: string;
  id?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="flex flex-col gap-8 border-t border-border pt-8"
    >
      <div className="flex flex-col gap-2">
        <p className="eyebrow">{label}</p>
        <h2 className="font-serif text-h2 font-semibold">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function SampleDiagram() {
  const client = box(0, 6, 14);
  const api = box(24, 6, 16);
  const cache = box(52, 0, 16);
  const db = box(52, 12, 16);

  return (
    <Diagram
      title="Sample: API with a cache in front of the database"
      description="A client calls an API. The API reads from a cache first and falls back to the database."
      width={544}
      height={144}
    >
      <Node {...client} label="Client" />
      <Node {...api} label="API" sublabel="NestJS" emphasis />
      <Node {...cache} label="Cache" sublabel="Redis" />
      <Node {...db} label="Database" sublabel="PostgreSQL" />
      <Edge
        from={anchor(client, "right")}
        to={anchor(api, "left")}
        label="REST"
      />
      <Edge
        from={anchor(api, "right")}
        to={anchor(cache, "left")}
        kind="elbow"
        emphasis
      />
      <Edge from={anchor(api, "right")} to={anchor(db, "left")} kind="elbow" />
    </Diagram>
  );
}

const format = (ratio: number) => `${ratio.toFixed(2)}:1`;
