import { z } from "zod";

// Content rules live in docs/content.md. Read them before editing any module here.

const text = z.string().trim().min(1);

/** Calendar month, e.g. "2024-03". */
const yearMonth = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "expected YYYY-MM");

/** A date range; `end: null` means "present". Months compare correctly as strings. */
const period = z
  .strictObject({ start: yearMonth, end: yearMonth.nullable() })
  .refine((p) => p.end === null || p.end >= p.start, {
    message: "end must not be before start",
  });

/** Header navigation: site-relative paths only (fragments allowed, e.g. "/#selected-work"). */
export const navItemSchema = z.strictObject({
  label: text,
  href: z.string().regex(/^\/(?!\/)[a-z0-9\-/]*(#[a-z0-9-]+)?$/, "site path"),
});

/** A resume PDF in public/resume/. The first entry is the primary track. */
export const resumeLinkSchema = z.strictObject({
  track: z.enum(["backend", "ai"]),
  label: text,
  href: z.string().regex(/^\/resume\/[a-z0-9-]+\.pdf$/, "/resume/*.pdf"),
});

export const profileSchema = z.strictObject({
  name: text,
  positioning: text,
  location: text,
  availability: text,
  email: z.email(),
  github: z.url({ protocol: /^https$/ }),
  linkedin: z.url({ protocol: /^https$/ }),
  bioShort: text,
  nav: z.array(navItemSchema).min(1),
  resumes: z
    .array(resumeLinkSchema)
    .min(1)
    .refine((r) => new Set(r.map((x) => x.track)).size === r.length, {
      message: "one resume per track",
    }),
});

export const capabilityGroupSchema = z.strictObject({
  id: z.string().regex(/^[a-z]+(-[a-z]+)*$/),
  label: text,
  /** "supporting" = additional range, not a primary skill set. */
  emphasis: z.enum(["primary", "supporting"]),
  items: z.array(text).min(1),
});

export const capabilitiesSchema = z
  .array(capabilityGroupSchema)
  .min(1)
  .refine(
    (groups) => {
      const firstSupporting = groups.findIndex(
        (g) => g.emphasis === "supporting",
      );
      return (
        groups[0].emphasis === "primary" &&
        (firstSupporting === -1 ||
          groups
            .slice(firstSupporting)
            .every((g) => g.emphasis === "supporting"))
      );
    },
    { message: "a primary group comes first; supporting groups come last" },
  );

export const caseStudySchema = z.strictObject({
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "kebab-case slug"),
  employer: text,
  /** The problem and its scope. Never an outcome or a metric. */
  problemHeadline: text,
  /** One sentence. */
  summary: text,
  role: text,
  stack: z.array(text).min(1),
  period,
  scope: z.strictObject({
    catalogSize: text.optional(),
    duration: text,
    whatIOwned: z.array(text).min(1),
    /** null until Neeraj supplies it; pages should omit the field. */
    teamContext: text.nullable(),
  }),
  /** Long-form case study. null until written. */
  body: text.nullable(),
});

export const workSchema = z
  .array(caseStudySchema)
  .min(1)
  .refine((items) => new Set(items.map((i) => i.slug)).size === items.length, {
    message: "slugs must be unique",
  });

export const resumeTracks = ["backend", "ai", "both"] as const;
export const resumeTrackSchema = z.enum(resumeTracks);

export const experienceBulletSchema = z.strictObject({
  text,
  track: resumeTrackSchema,
});

export const roleSchema = z.strictObject({
  company: text,
  location: text,
  /** Newest title first; one entry unless promoted within the company. */
  titles: z.array(z.strictObject({ title: text, period })).min(1),
  bullets: z.array(experienceBulletSchema),
});

export const educationSchema = z
  .strictObject({
    qualification: text,
    institution: text,
    startYear: z.int().min(1900),
    endYear: z.int().min(1900),
  })
  .refine((e) => e.endYear >= e.startYear, {
    message: "endYear must not be before startYear",
  });

export const experienceSchema = z.strictObject({
  roles: z.array(roleSchema).min(1),
  education: z.array(educationSchema).min(1),
});

export type Profile = z.infer<typeof profileSchema>;
export type CapabilityGroup = z.infer<typeof capabilityGroupSchema>;
export type CaseStudy = z.infer<typeof caseStudySchema>;
export type ResumeTrack = z.infer<typeof resumeTrackSchema>;
export type ExperienceBullet = z.infer<typeof experienceBulletSchema>;
export type Role = z.infer<typeof roleSchema>;
export type Education = z.infer<typeof educationSchema>;
export type Experience = z.infer<typeof experienceSchema>;
