import { readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { work } from "./work";

const dir = join(process.cwd(), "src/content/work");
const files = readdirSync(dir);
const slugs = work.map((w) => w.slug);

describe("case-study bodies (src/content/work/)", () => {
  it("contains only .mdx files", () => {
    expect(files.filter((f) => !f.endsWith(".mdx"))).toEqual([]);
  });

  it("has a body for every work.ts record", () => {
    const missing = slugs.filter((s) => !files.includes(`${s}.mdx`));
    expect(missing).toEqual([]);
  });

  it("has no body without a work.ts record", () => {
    const orphans = files
      .map((f) => f.replace(/\.mdx$/, ""))
      .filter((s) => !slugs.includes(s));
    expect(orphans).toEqual([]);
  });
});
