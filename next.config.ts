import { withSentryConfig } from "@sentry/nextjs/config";
import type { NextConfig } from "next";
import { resolveSentryEnvironment } from "./src/lib/sentry";

// Files named *.dev.tsx (e.g. src/app/dev/tokens/page.dev.tsx) are routes only under
// `next dev`. `next build` doesn't treat them as pages, so /dev/* never ships.
const isDev = process.env.NODE_ENV === "development";
const pageExtensions = ["tsx", "ts", "jsx", "js"];

const nextConfig: NextConfig = {
  pageExtensions: isDev ? ["dev.tsx", ...pageExtensions] : pageExtensions,
  env: {
    // Inlined at build time so client, server and edge agree (docs/observability.md).
    NEXT_PUBLIC_SENTRY_ENVIRONMENT: resolveSentryEnvironment(
      process.env.VERCEL_TARGET_ENV ?? process.env.VERCEL_ENV,
    ),
  },
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withSentryConfig(nextConfig, {
  // For all available options, see:
  // https://docs.sentry.io/platforms/javascript/guides/nextjs/sourcemaps/uploading/bundler-plugin-options/

  // Set in Vercel env vars (see .env.example); never hardcoded here.
  org: process.env.SENTRY_ORG,

  project: process.env.SENTRY_PROJECT,

  // Only print logs for uploading source maps in CI
  silent: !process.env.CI,

  // For all available options, see:
  // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

  // Upload a larger set of source maps for prettier stack traces (increases build time)
  widenClientFileUpload: true,

  // Route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
  // This can increase your server load as well as your hosting bill.
  // Note: Check that the configured route will not match with your Next.js middleware, otherwise reporting of client-
  // side errors will fail.
  tunnelRoute: "/monitoring",

  webpack: {
    // Tree-shaking options for reducing bundle size
    treeshake: {
      // Automatically tree-shake Sentry logger statements to reduce bundle size
      removeDebugLogging: true,
    },
  },
});
