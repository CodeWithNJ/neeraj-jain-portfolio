import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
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
// METRIC is the explicit check for the two known figures; ANY_METRIC catches the general case.
const METRIC = /\b(90|75)\s*(%|percent)/i;
const ANY_METRIC =
  /%|\bpercent\b|\d+\s*ms\b|\bmilli ?seconds?\b|\d+(\.\d+)?\s*s\b|\bseconds?\b|\d+(\.\d+)?\s*x\b|\bsub-second\b|\bhalved\b/i;

// Rule 1: a broad industry list, so no single client's industry stands out.
const INDUSTRY =
  /health|medic|pharma|patient|hospital|clinic|bank|fintech|insur|retail|e-?commerce|edtech|education|real estate|automotive|logistic|hospitality|travel|government/i;

// Indian mobile numbers, with or without +91, and long digit runs in general.
const PHONE = /(\+91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b|\+\d{1,3}[\s-]?\d{6,}/;

const json = (value: unknown) => JSON.stringify(value);

// Case-study bodies (src/content/work/<slug>.mdx). `prose` drops ESM import/export lines, so
// code such as box coordinates isn't mistaken for copy. JSX props still count as copy.
const BODIES = join(process.cwd(), "src/content/work");
const bodyFiles = readdirSync(BODIES).filter((f) => f.endsWith(".mdx"));
const prose = (file: string) =>
  readFileSync(join(BODIES, file), "utf8")
    .split("\n")
    .filter((line) => !/^(import|export)\s/.test(line))
    .join("\n");

describe("content modules", () => {
  it.each([
    ["profile", profileSchema, profile],
    ["capabilities", capabilitiesSchema, capabilities],
    ["work", workSchema, work],
    ["experience", experienceSchema, experience],
  ] as const)("%s parses against its schema", (_name, schema, data) => {
    expect(schema.safeParse(data).success).toBe(true);
  });
});

describe("schemas reject bad content", () => {
  const [first, second] = work;

  it("rejects a malformed slug", () => {
    expect(
      workSchema.safeParse([{ ...first, slug: "Not A Slug" }]).success,
    ).toBe(false);
  });

  it("rejects duplicate slugs", () => {
    expect(
      workSchema.safeParse([first, { ...second, slug: first.slug }]).success,
    ).toBe(false);
  });

  it("rejects a period that ends before it starts", () => {
    const period = { start: "2025-06", end: "2024-03" };
    expect(workSchema.safeParse([{ ...first, period }]).success).toBe(false);
  });

  it("rejects unknown keys", () => {
    expect(workSchema.safeParse([{ ...first, metric: "x" }]).success).toBe(
      false,
    );
    expect(profileSchema.safeParse({ ...profile, phone: "x" }).success).toBe(
      false,
    );
  });

  it("rejects a non-https profile link and a malformed email", () => {
    expect(
      profileSchema.safeParse({
        ...profile,
        github: "http://github.com/CodeWithNJ",
      }).success,
    ).toBe(false);
    expect(
      profileSchema.safeParse({ ...profile, email: "not-an-email" }).success,
    ).toBe(false);
  });

  it("rejects a supporting capability group before a primary one", () => {
    expect(
      capabilitiesSchema.safeParse([...capabilities].reverse()).success,
    ).toBe(false);
  });

  it("rejects a blank bullet and education that ends before it starts", () => {
    const [role] = experience.roles;
    const blank = { text: "   ", track: "backend" };
    expect(
      experienceSchema.safeParse({
        ...experience,
        roles: [{ ...role, bullets: [blank] }],
      }).success,
    ).toBe(false);
    const [edu] = experience.education;
    expect(
      experienceSchema.safeParse({
        ...experience,
        education: [{ ...edu, startYear: 2020, endYear: 2019 }],
      }).success,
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
      expect(json(record)).not.toMatch(METRIC);
    },
  );
});

describe("rule 2: no metrics outside experience.ts", () => {
  it.each([
    ["profile", profile],
    ["capabilities", capabilities],
    ...work.map((w) => [w.slug, w] as const),
  ] as const)("%s contains no performance metric", (_name, data) => {
    expect(json(data)).not.toMatch(ANY_METRIC);
  });
  // Case-study bodies: the "~90%" and "~75% / 2s / 500ms" figures are resume-only.
  it.each(bodyFiles)("work/%s contains no performance metric", (file) => {
    expect(prose(file)).not.toMatch(METRIC);
    expect(prose(file)).not.toMatch(ANY_METRIC);
  });

  it("the body check catches the resume-only figures", () => {
    for (const claim of ["~90% fewer", "~75% faster", "from 2s", "500ms"]) {
      expect(claim).toMatch(ANY_METRIC);
    }
  });
});

describe("rule 1: MyOperator copy names no client industry", () => {
  const myOperator = [
    work.filter((w) => w.employer === "MyOperator"),
    experience.roles.filter((r) => r.company === "MyOperator"),
    profile.bioShort
      .split(/(?<=\.)\s+/)
      .filter((s) => s.includes("MyOperator")),
    work
      .filter((w) => w.employer === "MyOperator")
      .map((w) => prose(`${w.slug}.mdx`)),
  ];

  it("has MyOperator copy to check", () => {
    for (const items of myOperator) expect(items.length).toBeGreaterThan(0);
  });

  it("contains no industry terms", () => {
    expect(json(myOperator)).not.toMatch(INDUSTRY);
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

describe("profile.ts site links", () => {
  it("rejects external and protocol-relative nav links", () => {
    for (const href of ["https://example.com", "//evil"]) {
      const nav = [{ label: "X", href }];
      expect(profileSchema.safeParse({ ...profile, nav }).success).toBe(false);
    }
  });
});

describe("all content", () => {
  it("contains no phone number", () => {
    expect(json({ profile, capabilities, work, experience })).not.toMatch(
      PHONE,
    );
  });

  it.each(bodyFiles)("work/%s contains no phone number", (file) => {
    expect(prose(file)).not.toMatch(PHONE);
  });

  it("the phone check catches an Indian mobile number", () => {
    expect("+91 98765 43210").toMatch(PHONE);
    expect("9876543210").toMatch(PHONE);
  });
});
