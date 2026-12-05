import { describe, expect, it } from "vitest";
import { capabilities } from "./capabilities";
import { experience } from "./experience";
import { profile } from "./profile";
import {
  capabilitiesSchema,
  experienceSchema,
  profileSchema,
  workSchema,
} from "./schema";
import { work } from "./work";

// Rule 2 in docs/content.md: metrics live in experience.ts only.
const METRIC = /\b(90|75)\s*(%|percent)/i;
const ANY_METRIC = /%|\bpercent\b|\d+\s*ms\b|\d+(\.\d+)?\s*s\b/i;
const PHONE = /\+?\d[\d\s().-]{8,}\d/;

describe("content modules", () => {
  it.each([
    ["profile", profileSchema, profile],
    ["capabilities", capabilitiesSchema, capabilities],
    ["work", workSchema, work],
    ["experience", experienceSchema, experience],
  ] as const)("%s parses against its schema", (_name, schema, data) => {
    expect(schema.safeParse(data).success).toBe(true);
  });

  it("rejects a work record with a malformed slug", () => {
    const [first] = work;
    expect(
      workSchema.safeParse([{ ...first, slug: "Not A Slug" }]).success,
    ).toBe(false);
  });
});

describe("work.ts", () => {
  it("has exactly three records with unique slugs", () => {
    expect(work).toHaveLength(3);
    expect(new Set(work.map((w) => w.slug)).size).toBe(3);
  });

  it.each(work.map((w) => [w.slug, w] as const))(
    "%s contains no 90% or 75% figure",
    (_slug, record) => {
      expect(JSON.stringify(record)).not.toMatch(METRIC);
    },
  );

  it.each(work.map((w) => [w.slug, w] as const))(
    "%s contains no percentages or latency figures",
    (_slug, record) => {
      expect(JSON.stringify(record)).not.toMatch(ANY_METRIC);
    },
  );

  it("does not identify the client's industry in the MyOperator case study", () => {
    const record = work.find((w) => w.employer === "MyOperator");
    expect(JSON.stringify(record)).not.toMatch(
      /health|medic|pharma|patient|hospital|clinic/i,
    );
  });
});

describe("profile.ts", () => {
  it("contains no performance metrics", () => {
    expect(JSON.stringify(profile)).not.toMatch(ANY_METRIC);
  });
});

describe("capabilities.ts", () => {
  it("keeps backend first and AI last as supporting range", () => {
    expect(capabilities.map((g) => g.id)).toEqual([
      "backend",
      "databases",
      "languages",
      "tools-practices",
      "ai-llm",
    ]);
    expect(capabilities.at(-1)?.emphasis).toBe("supporting");
  });
});

describe("experience.ts", () => {
  it("lists roles newest first", () => {
    const starts = experience.roles.map((r) => r.titles.at(-1)!.period.start);
    expect(starts).toEqual([...starts].sort().reverse());
  });

  it("gives Repill the most bullets", () => {
    const counts = experience.roles.map((r) => r.bullets.length);
    const repill = experience.roles.find((r) => r.company === "Repill")!;
    expect(repill.bullets.length).toBe(Math.max(...counts));
  });
});

describe("all content", () => {
  it("contains no phone number", () => {
    const all = JSON.stringify({ profile, capabilities, work, experience });
    expect(all).not.toMatch(PHONE);
  });
});
