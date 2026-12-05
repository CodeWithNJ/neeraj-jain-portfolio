# Architecture — neerajjain.dev

Loaded on demand. Keep it current; delete what stops being true.

## Goals

- Fast (Lighthouse ≥ 95 on all categories), accessible (WCAG 2.2 AA), zero runtime errors in Sentry.
- Content-driven: adding a project or role means editing `src/content/`, not components.
- The repo itself is a showcase: clean PRs, CI, Linear-linked history.

## Rendering

- Static by default (SSG). Server Components unless interactivity is needed.
- No database. No auth. No server state.

<!-- TODO(claude-code): note any route handler (e.g. contact form) and its validation + rate limiting -->

## Layout

<!-- TODO(claude-code): fill after scaffold with the real tree, 1 line per folder -->

## Decisions (ADR-lite)

| #   | Date       | Decision                                  | Why                                                               | Alternatives rejected                             |
| --- | ---------- | ----------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------- |
| 1   | 2026-12-05 | Next.js App Router on Vercel              | Recruiter-recognisable stack, first-class Vercel + Sentry support | Astro (faster, less signal), Vite SPA (worse SEO) |
| 2   | 2026-12-05 | Gitflow + Linear + Sentry on every change | Demonstrates a production workflow publicly                       | Trunk-based (simpler, less visible process)       |
