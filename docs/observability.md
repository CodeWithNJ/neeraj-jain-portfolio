# Observability — Sentry

## Setup

- SDK: `@sentry/nextjs`, installed via `npx @sentry/wizard@latest -i nextjs`. The wizard owns `instrumentation*.ts`, `sentry.*.config.ts` and the `next.config.*` wrapper. Edit those; never add a second init.
- Enabled: errors, tracing, logs. Session Replay: off by default (enable only with masking on).
- PII off. SDK v11 replaced `sendDefaultPii` with `dataCollection` and collects everything unless told otherwise, so `src/lib/sentry.ts` sets Sentry's documented "v10 defaults" baseline (no user info, cookies or bodies). All three inits share these options. Scrub emails/phones from events in `beforeSend` if a contact form is added.

## Environments & releases

| Where                           | `environment` | `release`                             |
| ------------------------------- | ------------- | ------------------------------------- |
| Local                           | `development` | none (events dropped or sampled to 0) |
| Vercel preview (PRs, `develop`) | `preview`     | git SHA                               |
| Vercel production (`main`)      | `production`  | `vX.Y.Z` tag / SHA                    |

## Secrets

- DSN: `NEXT_PUBLIC_SENTRY_DSN` in Vercel env vars (public by design, still not hardcoded).
- `SENTRY_AUTH_TOKEN` (source-map upload): Vercel env var only, Production + Preview. Never committed, never in `.mcp.json`, never readable by the agent.

## Sampling

- Production traces: start at 0.2; revisit after first month. Preview: 1.0.

## Triage loop

Sentry issue → `/triage-sentry` → Linear PORT ticket → failing test → fix via `/start-ticket` or `/hotfix` → release resolves the issue in Sentry.
