import type { init } from "@sentry/nextjs";

type SentryInitOptions = NonNullable<Parameters<typeof init>[0]>;

export type SentryEnvironment = "development" | "preview" | "production";

const SENTRY_ENVIRONMENTS: readonly SentryEnvironment[] = [
  "development",
  "preview",
  "production",
];

/** Sampling per environment, from docs/observability.md. */
const TRACES_SAMPLE_RATE: Record<SentryEnvironment, number> = {
  development: 0,
  preview: 1,
  production: 0.2,
};

/**
 * SDK v11 removed `sendDefaultPii` and collects everything by default.
 * This is Sentry's documented baseline for keeping the old
 * `sendDefaultPii: false` behaviour (v10 -> v11 migration guide).
 */
const PII_SAFE_DATA_COLLECTION = {
  userInfo: false,
  cookies: false,
  httpHeaders: {
    request: { deny: ["forwarded", "-ip", "remote-", "via", "-user"] },
    response: { deny: ["forwarded", "-ip", "remote-", "via", "-user"] },
  },
  httpBodies: [],
  urlQueryParams: { deny: ["forwarded", "-ip", "remote-", "via", "-user"] },
  genAI: { inputs: false, outputs: false },
  databaseQueryData: false,
  graphQL: { document: false, variables: false },
} satisfies SentryInitOptions["dataCollection"];

/**
 * Maps Vercel's target environment (available at build time) to the
 * environments in docs/observability.md. Unset means a local build.
 */
export function resolveSentryEnvironment(
  vercelTargetEnv: string | undefined,
): SentryEnvironment {
  // `vercel dev` / `vercel env pull` set "development": still a local build.
  if (!vercelTargetEnv || vercelTargetEnv === "development") {
    return "development";
  }
  return vercelTargetEnv === "production" ? "production" : "preview";
}

function isSentryEnvironment(value: unknown): value is SentryEnvironment {
  return SENTRY_ENVIRONMENTS.includes(value as SentryEnvironment);
}

/**
 * Shared `Sentry.init` options for the client, server and edge runtimes.
 * `release` is left unset on purpose: the Sentry build plugin injects it.
 */
export function getSentryOptions(
  dsn: string | undefined,
  environment: string | undefined,
) {
  const env = isSentryEnvironment(environment) ? environment : "development";

  return {
    dsn,
    environment: env,
    // Local events are dropped (docs/observability.md); no DSN means no Sentry.
    enabled: env !== "development" && Boolean(dsn),
    tracesSampleRate: TRACES_SAMPLE_RATE[env],
    dataCollection: PII_SAFE_DATA_COLLECTION,
  } satisfies SentryInitOptions;
}
