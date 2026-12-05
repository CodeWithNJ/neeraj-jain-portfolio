# Architecture — neerajjain.dev

Loaded on demand. Keep it current; delete what stops being true.

## Goals

- Fast (Lighthouse ≥ 95 on all categories), accessible (WCAG 2.2 AA), zero runtime errors in Sentry.
- Content-driven: adding a project or role means editing `src/content/`, not components.
- The repo itself is a showcase: clean PRs, CI, Linear-linked history.

## Rendering

- Static by default (SSG). Server Components unless interactivity is needed.
- No database. No auth. No server state.
- No route handlers yet, only static metadata routes (`robots.ts`, `sitemap.ts`). A new handler (e.g. a contact form) must document its input validation and rate limiting here.
- Dev-only routes are named `page.dev.tsx` (e.g. `/dev/tokens`). `pageExtensions` in `next.config.ts` includes `dev.tsx` only under `next dev`, so `next build` never ships them. Keep them out of the sitemap.
- `src/proxy.ts` matches only `/work/:slug` and rewrites unknown slugs to the not-found page with a real 404. Under `cacheComponents` the page's own `notFound()` runs after the shell is sent, so the status would be 200.
- `/monitoring` is not ours: it's the Sentry `tunnelRoute` rewrite that forwards browser events past ad-blockers. Keep middleware from matching it.

## Layout

- `src/app/` — routes: `layout.tsx`, `page.tsx` (+ `page.test.tsx`), `global-error.tsx` (Sentry error boundary), `robots.ts`, `sitemap.ts`, `dev/tokens/page.dev.tsx` (dev only); `globals.css` (design tokens) and `fonts.ts` (next/font).
- `src/components/` — presentational components; `layout/` holds the site shell (`SiteShell`, `SiteHeader`, `NavLinks`, `SiteFooter`, `Container`); `diagram/` holds the SVG architecture-diagram primitives; `mdx/` holds the case-study MDX components (`Callout`, `Figure`, `ScopeRow`, `Diagram` wrapper, base-element map) and the `mdxComponents` registry. `NavLinks` is the shell's only client component.
- `src/content/` — site copy as Zod-validated data (`schema.ts`, `profile`, `capabilities`, `work`, `experience`); rules in `content.md`. Case-study bodies are `work/<slug>.mdx`, loaded by `case-study-body.ts`.
- `src/mdx-components.tsx` — required by `@next/mdx`; returns the `mdxComponents` registry.
- `src/app/work/[slug]/` — case-study route, statically generated from `work.ts`.
- `src/lib/` — pure utilities: `sentry.ts` (shared Sentry init options), `design-tokens.ts` (token parsing, WCAG contrast), `site.ts` (site URL); each with tests.
- `src/instrumentation.ts`, `src/instrumentation-client.ts` — Sentry hooks for server/edge and browser.
- `public/` — static assets served from `/`.
- `docs/` — architecture, observability, content and design-system notes.
- `.claude/`, `.github/` — agent kit (settings, hooks, skills, reviewer) and CI + PR template.
- Root config — `next.config.ts`, `sentry.{server,edge}.config.ts`, `vitest.config.mts`, `eslint.config.mjs`, `.prettierrc.json`, `.nvmrc`.

## Decisions (ADR-lite)

| #   | Date       | Decision                                                                   | Why                                                                            | Alternatives rejected                                                              |
| --- | ---------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| 1   | 2026-12-05 | Next.js App Router on Vercel                                               | Recruiter-recognisable stack, first-class Vercel + Sentry support              | Astro (faster, less signal), Vite SPA (worse SEO)                                  |
| 2   | 2026-12-05 | Gitflow + Linear + Sentry on every change                                  | Demonstrates a production workflow publicly                                    | Trunk-based (simpler, less visible process)                                        |
| 3   | 2026-12-05 | Case-study bodies as MDX via `@next/mdx`, imported by slug, no frontmatter | Metadata stays in `work.ts` (one source of truth); bodies get React components | Frontmatter (duplicates `work.ts`), `next-mdx-remote` (runtime compile, extra dep) |
