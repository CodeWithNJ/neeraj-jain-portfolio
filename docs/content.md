# Content — rules for `src/content/`

All site copy lives in `src/content/` as typed data. Each module checks its data against the Zod schemas in `schema.ts` when it loads, so bad content fails the build. `src/content/content.test.ts` enforces the rules below.

## Positioning

The site presents Neeraj as a backend engineer for full-time backend roles in India. The main readers are recruiters and non-technical screeners. The Repill pharmacy work is the centrepiece. AI work appears only as supporting range, after the backend skills and never ahead of them.

## Rule 1: never name clients

- Employers are named freely: MyOperator, Repill, Tata Consultancy Services, Birlasoft.
- Their customers are never named, and the industry of a MyOperator client is never identified.
- Use generic phrases: "enterprise clients", "a pharmacy-ordering platform" (Repill's own product).

## Rule 2: metrics only on /resume

- Performance metrics appear only in `experience.ts`, which feeds `/resume`.
- They never appear in `work.ts`, case-study copy, card headlines, the profile or OG images. This covers "~90% reduction in manual CRM updates" and "~75% latency cut (2s to under 500ms)".
- Verifiable facts are allowed anywhere: catalog scale (20,000+ medicines, 800+ OTC products), the 35-test suite, and the number of enterprise deployments.
- Describe results in `work.ts` qualitatively ("fast", "tolerant of misspellings").

## Other rules

- No phone number anywhere in the repo. Tests check `src/content/`; the resume PDFs in `public/resume/` must be checked by hand before committing.
- The order of `capabilities.ts` is deliberate: backend first, AI last, marked `supporting`.
- Copy is Neeraj's. Agents edit for clarity only and never invent achievements, metrics, employers or dates.
