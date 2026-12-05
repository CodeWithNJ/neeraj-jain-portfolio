# Architecture — neerajjain.dev

Loaded on demand. Keep it current; delete what stops being true.

## Goals

- Fast (Lighthouse ≥ 95 on all categories), accessible (WCAG 2.2 AA), zero runtime errors in Sentry.
- Content-driven: adding a project or role means editing `src/content/`, not components.
- The repo itself is a showcase: clean PRs, CI, Linear-linked history.

## Rendering

- Static by default (SSG). Server Components unless interactivity is needed.
- No database. No auth. No server state.
- No route handlers yet. A new one (e.g. a contact form) must document its input validation and rate limiting here.
- `/monitoring` is not ours: it's the Sentry `tunnelRoute` rewrite that forwards browser events past ad-blockers. Keep middleware from matching it.

## Layout

- `src/app/` — routes: `layout.tsx`, `page.tsx` (+ `page.test.tsx`), `global-error.tsx` (Sentry error boundary), `globals.css`.
- `src/content/` — site copy as Zod-validated data (`schema.ts`, `profile`, `capabilities`, `work`, `experience`); rules in `content.md`.
- `src/lib/` — pure utilities; `sentry.ts` holds the shared Sentry init options (+ tests).
- `src/instrumentation.ts`, `src/instrumentation-client.ts` — Sentry hooks for server/edge and browser.
- `public/` — static assets served from `/`; `public/resume/` holds the resume PDFs.
- `docs/` — architecture and observability notes.
- `.claude/`, `.github/` — agent kit (settings, hooks, skills, reviewer) and CI + PR template.
- Root config — `next.config.ts`, `sentry.{server,edge}.config.ts`, `vitest.config.mts`, `eslint.config.mjs`, `.prettierrc.json`, `.nvmrc`.

## Decisions (ADR-lite)

| #   | Date       | Decision                                  | Why                                                               | Alternatives rejected                             |
| --- | ---------- | ----------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------- |
| 1   | 2026-12-05 | Next.js App Router on Vercel              | Recruiter-recognisable stack, first-class Vercel + Sentry support | Astro (faster, less signal), Vite SPA (worse SEO) |
| 2   | 2026-12-05 | Gitflow + Linear + Sentry on every change | Demonstrates a production workflow publicly                       | Trunk-based (simpler, less visible process)       |
