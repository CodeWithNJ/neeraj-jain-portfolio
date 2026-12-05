// This file configures the initialization of Sentry on the client.
// The added config here will be used whenever a users loads a page in their browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";
import { getSentryOptions } from "@/lib/sentry";

// Options shared by client, server and edge live in src/lib/sentry.ts.
Sentry.init(
  getSentryOptions(
    process.env.NEXT_PUBLIC_SENTRY_DSN,
    process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT,
  ),
);

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
